import {
  Component, OnDestroy, Input, Output, EventEmitter, ViewChild, ElementRef,
  ChangeDetectionStrategy
} from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Clipboard } from '@angular/cdk/clipboard';
import { TranslateService } from '@ngx-translate/core';
import { CompoundElement, UIElement } from 'common/models/elements/element';
import { VisibilityRule } from 'common/models/visibility-rule';
import { MessageService } from 'editor/src/app/services/message.service';
import { IDService } from 'editor/src/app/services/id.service';
import { SectionService } from 'editor/src/app/services/section.service';
import { EditorSection } from 'editor/src/app/models/editor-section';
import { UnitService } from 'editor/src/app/services/unit.service';
import { DialogService } from 'editor/src/app/services/dialog.service';
import { SelectionService } from 'editor/src/app/services/selection.service';
import { VisibilityRuleTarget, VisibilityRuleTargets } from 'editor/src/app/utils/visibility-rule-targets';

/**
 * One row of the element list.
 *
 * The children of a compound element -- the rows of a likert table, the cells of a table, the gaps
 * of a cloze -- are listed so the list shows what the section holds, but they are rendered by their
 * parent and have no overlay of their own: hovering or clicking one has nothing to highlight or
 * select. The guard that used to read `element.position` held for a cloze gap alone, because
 * `ClozeElement.createChildElement` deletes that group; a likert row and a table cell keep the one
 * every `UIElement` gets from its base class, went through, and threw in `SectionComponent` (#1078).
 */
export interface SectionElementEntry {
  element: UIElement;
  isCompoundChild: boolean;
}

@Component({
  selector: 'aspect-section-menu',
  standalone: false,
  templateUrl: './section-menu.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./section-menu.component.scss']
})
export class SectionMenuComponent implements OnDestroy {
  @Input() section!: EditorSection;
  @Input() sectionIndex!: number;
  @Input() lastSectionIndex!: number;
  @Input() pageIndex!: number;
  @Output() elementSelected = new EventEmitter<string>();
  @Output() elementHovered = new EventEmitter<string>();
  @Output() elementHoverEnd = new EventEmitter();

  @ViewChild('colorPicker') colorPicker!: ElementRef;
  private ngUnsubscribe = new Subject<void>();

  sectionElements: SectionElementEntry[] = [];

  /** The last valid entry per count box, applied when that field is left. */
  private pendingCount: Partial<Record<'gridColumnSizes' | 'gridRowSizes', number>> = {};

  constructor(public unitService: UnitService,
              private sectionService: SectionService,
              private selectionService: SelectionService,
              private dialogService: DialogService,
              private messageService: MessageService,
              private idService: IDService,
              private translateService: TranslateService,
              private clipboard: Clipboard) { }

  updateModel(
    property: string, value: string | number | boolean | VisibilityRule[] | { value: number; unit: string }[]
  ): void {
    this.sectionService.updateSectionProperty(this.section, property, value);
  }

  updateElementList(): void {
    this.sectionElements = this.section.elements
      .map(element => [
        { element, isCompoundChild: false },
        ...element.getChildElements().map(child => ({ element: child, isCompoundChild: true }))
      ])
      .flat();
  }

  onUnitListElClick(entry: SectionElementEntry): void {
    if (entry.isCompoundChild) return;
    this.elementHoverEnd.emit();
    this.elementSelected.emit(entry.element.id);
  }

  onUnitListElHover(entry: SectionElementEntry): void {
    if (entry.isCompoundChild) return;
    this.elementHovered.emit(entry.element.id);
  }

  onUnitListElLeave(): void {
    this.elementHoverEnd.emit();
  }

  deleteSection(): void {
    this.sectionService.deleteSection(this.selectionService.selectedPageIndex, this.sectionIndex);
  }

  /**
   * What `aspectNumberField` worked out for the section height.
   *
   * The four number boxes in this menu passed `$event.target.value` straight on - a string, into
   * `height`, which is declared `number` - and `|| 0` turned an emptied box into a 0, which
   * collapses the section. Neither `min` nor anything else was enforced anywhere (#1164).
   */
  commitHeight(update: { value: number | null; isInputValid: boolean }): void {
    if (!update.isInputValid || update.value === null) {
      this.messageService.showWarning(this.translateService.instant('inputInvalid'));
      return;
    }
    this.updateModel('height', update.value);
  }

  /**
   * The same for the two grid track counts, where an emptied box did more than write a wrong
   * number: `|| 0` cut the size array to nothing, so a section lost every row or column definition
   * at once. `min="1"` because a grid with no tracks is not a grid.
   *
   * Unlike the table, this has no floor tied to the elements inside it - shrinking the grid past an
   * element leaves that element with a track that no longer exists. That was so before and is left
   * alone here; #1164 is about the boxes.
   */
  commitCount(property: 'gridColumnSizes' | 'gridRowSizes',
              update: { value: number | null; isInputValid: boolean }): void {
    if (!update.isInputValid || update.value === null) {
      this.messageService.showWarning(this.translateService.instant('inputInvalid'));
      delete this.pendingCount[property];
      return;
    }
    this.pendingCount[property] = update.value;
  }

  /**
   * The count is applied on leaving the field or on Enter, not on the keystroke.
   *
   * Every two-digit entry passes through a single digit first, and applying that digit cuts the
   * size array down to it - so typing 12 over a 2 dropped the second row's height and came back
   * with ten default tracks instead. The original handler was on `(change)`, i.e. here; the
   * migration is what moved it to the keystroke (#1164).
   *
   * The directive answers for the entry first on both paths (measured), so a refused entry has
   * already cleared what was pending by the time this asks. It answered for `blur` alone until
   * #1169, and Enter therefore applied a count that had been deleted again.
   */
  applyCount(property: 'gridColumnSizes' | 'gridRowSizes'): void {
    const pending = this.pendingCount[property];
    if (pending === undefined) return;
    delete this.pendingCount[property];
    this.modifySizeArray(property, pending);
  }

  /** Add or remove elements to size array. Default value 1fr. */
  modifySizeArray(property: 'gridColumnSizes' | 'gridRowSizes', newLength: number): void {
    const sizeArray: { value: number; unit: string }[] = property === 'gridColumnSizes' ?
      this.section.gridColumnSizes : this.section.gridRowSizes;

    let newArray = [];
    if (newLength < sizeArray.length) {
      newArray = sizeArray.slice(0, newLength);
    } else {
      newArray.push(
        ...sizeArray,
        ...Array(newLength - sizeArray.length).fill({ value: 1, unit: 'fr' })
      );
    }
    this.updateModel(property, newArray);
  }

  changeGridSize(property: string, index: number, newValue: { value: number; unit: string }): void {
    const sizeArray: { value: number; unit: string }[] = property === 'gridColumnSizes' ?
      this.section.gridColumnSizes : this.section.gridRowSizes;
    sizeArray[index] = newValue;
    this.updateModel(property, [...sizeArray]);
  }

  openColorPicker(): void {
    this.colorPicker.nativeElement.click();
  }

  ngOnDestroy(): void {
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
  }

  copySection() {
    this.copySectionToClipboard();
    this.unitService.savedSectionCode = JSON.stringify(this.section);
  }

  copySectionToClipboard() {
    this.clipboard.copy(JSON.stringify(this.section, (key, value) => {
      if (key === 'idService') {
        return undefined;
      }
      return value;
    }));
    this.messageService.showSuccess('Abschnitt in Zwischenablage kopiert');
  }

  showSectionInsertDialog(): void {
    this.dialogService.showSectionInsertDialog(this.section.isEmpty())
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe((data: { newSection: EditorSection, replaceSection: boolean }) => {
        if (data.newSection) {
          const finalizedSection = new EditorSection(
            JSON.parse(JSON.stringify(data.newSection)),
            this.idService
          );
          if (data.replaceSection) {
            this.sectionService.replaceSection(
              this.selectionService.selectedPageIndex, this.sectionIndex, finalizedSection);
          } else {
            this.sectionService.insertSection(
              this.selectionService.selectedPageIndex, this.sectionIndex, finalizedSection);
          }
        }
      });
  }

  showVisibilityRulesDialog(): void {
    this.dialogService
      .showVisibilityRulesDialog(
        this.section.visibilityRules,
        this.section.logicalConnectiveOfRules,
        this.getControlIds(),
        this.section.visibilityDelay,
        this.section.animatedVisibility,
        this.section.enableReHide
      )
      .subscribe(visibilityConfig => {
        if (visibilityConfig) {
          this.updateModel('visibilityRules', visibilityConfig.visibilityRules);
          this.updateModel('logicalConnectiveOfRules', visibilityConfig.logicalConnectiveOfRules);
          this.updateModel('visibilityDelay', visibilityConfig.visibilityDelay);
          this.updateModel('animatedVisibility', visibilityConfig.animatedVisibility);
          this.updateModel('enableReHide', visibilityConfig.enableReHide);
        }
      });
  }

  /**
   * What a rule of this section can refer to: the elements that report an answer, and the state variables
   * (#1718). An element a rule of the section already refers to stays in the list, so that opening the dialog
   * changes no rule.
   */
  private getControlIds(): VisibilityRuleTarget[] {
    const referenced = this.section.visibilityRules.map(rule => rule.id);
    return this.unitService.unit.getAllElements()
      .filter(element => !(element instanceof CompoundElement))
      .filter(element => VisibilityRuleTargets.isOffered(element) || referenced.includes(element.id))
      .map((element): VisibilityRuleTarget => ({ id: element.id, alias: element.alias, type: element.type }))
      .concat(this.unitService.unit.stateVariables
        .map((element): VisibilityRuleTarget => ({ id: element.id, alias: element.alias, type: 'state-variable' })));
  }

  ignoreNumbering() {
    this.updateModel('ignoreNumbering', !this.section.ignoreNumbering);
  }

  moveSection(direction: 'up' | 'down') {
    if ((direction === 'up' && this.sectionIndex > 0) ||
        (direction === 'down' && this.sectionIndex < this.lastSectionIndex)) {
      this.sectionService.moveSection(this.section, direction);
    } else {
      this.sectionService.transferSection(this.pageIndex, this.sectionIndex, direction);
    }
  }

  duplicateSection() {
    this.sectionService.duplicateSection(this.sectionIndex);
  }
}
