import {
  Component,
  EventEmitter,
  Input,
  Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { moveItemInArray } from '@angular/cdk/drag-drop';
import { DialogService } from 'editor/src/app/services/dialog.service';
import { ElementService } from 'editor/src/app/services/element.service';
import { IDService } from 'editor/src/app/services/id.service';
import { SelectionService } from 'editor/src/app/services/selection.service';
import { UnitService } from 'editor/src/app/services/unit.service';
import { Label, TextImageLabel } from 'common/models/label-interfaces';
import { OptionElement } from 'common/models/ui-element-interfaces';
import {
  LikertRowElement, LikertRowProperties
} from 'common/models/elements/likert-row';
import { LikertElement, LikertProperties } from 'common/models/elements/likert';
import { UIElement } from 'common/models/elements/element';
import { Merged } from 'editor/src/app/modules/properties-panel/models/merged-properties';

@Component({
  selector: 'aspect-options-field-set',
  templateUrl: './options-field-set.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class OptionsFieldSetComponent {
  /** `idList` holds the ids of the whole selection; the rows are offered for a single likert only. */
  @Input() combinedProperties!: Merged<LikertProperties> & { idList?: string[] };
  @Output() updateModel = new EventEmitter<{
    property: keyof LikertProperties;
    value: string | number | boolean | string[] | Label[] | LikertRowElement[]
  }>();

  constructor(private unitService: UnitService,
              private elementService: ElementService,
              private selectionService: SelectionService,
              public dialogService: DialogService,
              private idService: IDService) { }

  addOption(property: 'options', option: string): void {
    const selectedElements = this.selectionService.getSelectedElements() as OptionElement[];

    selectedElements.forEach(element => {
      const newValue = [
        ...this.combinedProperties[property as 'options'] as Label[],
        element.getNewOptionLabel(option)
      ];
      this.elementService.updateElementsProperty([element], property, newValue);
    });
  }

  addImageOption(): void {
    const selectedElements = this.selectionService.getSelectedElements() as OptionElement[];
    // Left is where the image of a label without a position stands (#1898).
    const newLabel: Label = { text: '', imgSrc: null, imgPosition: 'left' };
    this.dialogService.showLabelEditDialog(newLabel)
      .subscribe((result: Label) => {
        if (result) {
          selectedElements.forEach(element => {
            const newValue = [...this.combinedProperties.options as Label[], result];
            this.elementService.updateElementsProperty([element], 'options', newValue);
          });
        }
      });
  }

  removeOption(property: 'options', optionIndex: number): void {
    (this.combinedProperties[property] as Label[]).splice(optionIndex, 1);
    this.updateModel.emit({
      property,
      value: this.combinedProperties[property] as Label[]
    });
    this.movePresets((this.combinedProperties[property] as Label[]).length + 1, preset => {
      if (preset === optionIndex) return null;
      return preset > optionIndex ? preset - 1 : preset;
    });
  }

  moveOption(property: 'options', indices: { previousIndex: number, currentIndex: number }): void {
    const order = (this.combinedProperties[property] as Label[]).map((_, index) => index);
    moveItemInArray(order, indices.previousIndex, indices.currentIndex);
    moveItemInArray(this.combinedProperties[property] as Label[], indices.previousIndex, indices.currentIndex);
    this.updateModel.emit({ property, value: this.combinedProperties[property] as Label[] });
    this.movePresets(order.length, preset => order.indexOf(preset));
  }

  /**
   * The preset is the index of an option -- in an options table, each row has one -- and stayed where it was when
   * the options changed: a removed option left a preset pointing past the list, which the dropdown could not draw,
   * and after a move another option was preset (#1923). It follows its option now, and goes with it. A preset that
   * already pointed past the list, left behind in a unit from before, belongs to no option: it is cleared rather
   * than moved, which would turn it into -1 or onto an option nobody chose.
   */
  private movePresets(optionCount: number, newIndex: (preset: number) => number | null): void {
    this.selectionService.getSelectedElements().forEach(element => {
      const presetHolders: UIElement[] = element.type === 'likert' ? (element as LikertElement).rows : [element];
      presetHolders.forEach(presetHolder => {
        const preset = presetHolder.value;
        if (typeof preset !== 'number') return;
        const moved = preset >= 0 && preset < optionCount ? newIndex(preset) : null;
        if (moved !== preset) this.elementService.updateElementsProperty([presetHolder], 'value', moved);
      });
    });
  }

  editOption(property: 'options', optionIndex: number): void {
    const selectedOption = (this.combinedProperties[property] as Label[])[optionIndex];
    this.dialogService.showLabelEditDialog(selectedOption)
      .subscribe((result: Label) => {
        if (result) {
          (this.combinedProperties[property] as Label[])[optionIndex] = result;
          this.updateModel.emit({ property, value: this.combinedProperties[property] as Label[] });
        }
      });
  }

  addLikertRow(rowLabelText: string): void {
    const newRow = this.elementService.createLikertRowElement({
      type: 'likert-row',
      ...this.idService.getAndRegisterNewIDs('likert-row'),
      rowLabel: {
        text: rowLabelText,
        imgSrc: null,
        imgPosition: 'above',
        imgFileName: ''
      },
      columnCount: (this.combinedProperties.options as unknown[]).length
    } as LikertRowProperties);
    (this.combinedProperties.rows as LikertRowElement[]).push(newRow);
    this.updateModel.emit({ property: 'rows', value: this.combinedProperties.rows as LikertRowElement[] });
  }

  addLikertRowImage(): void {
    const newRow = this.elementService.createLikertRowElement({
      type: 'likert-row',
      ...this.idService.getAndRegisterNewIDs('likert-row'),
      rowLabel: {
        text: '',
        imgSrc: null,
        imgPosition: 'above'
      },
      columnCount: (this.combinedProperties.options as unknown[]).length
    } as LikertRowProperties);
    const columns = this.combinedProperties.options as TextImageLabel[];

    /* The dialog edits a copy without an id service. The row that goes into the list is the one created here, and
       what the author typed goes in through `setProperty` -- the alias like any other, checked and registered. The
       copy went in before: its alias was neither checked nor registered, the generated one stayed registered, and
       the row could not register or release anything afterwards (#1507). */
    this.dialogService.showLikertRowEditDialog(newRow, columns)
      .subscribe((result: LikertRowElement) => {
        if (!result) {
          newRow.unregisterIDs();
          return;
        }
        try {
          if (result.alias !== newRow.alias) newRow.setProperty('alias', result.alias);
        } catch (error) {
          newRow.unregisterIDs();
          throw error;
        }
        newRow.setProperty('rowLabel', result.rowLabel);
        newRow.setProperty('value', result.value);
        newRow.setProperty('verticalButtonAlignment', result.verticalButtonAlignment);
        newRow.setProperty('readOnly', result.readOnly);
        (this.combinedProperties.rows as LikertRowElement[]).push(newRow);
        this.updateModel.emit({ property: 'rows', value: this.combinedProperties.rows as LikertRowElement[] });
      });
  }

  editLikertRow(rowIndex: number): void {
    const row = (this.combinedProperties.rows as LikertRowElement[])[rowIndex] as LikertRowElement;
    const columns = this.combinedProperties.options as TextImageLabel[];

    this.dialogService.showLikertRowEditDialog(row, columns)
      .subscribe((result: LikertRowElement) => {
        if (result) {
          if (result.alias !== row.alias) {
            this.elementService.updateElementsProperty([row], 'alias', result.alias);
          }
          if (result.rowLabel !== row.rowLabel) {
            this.elementService.updateElementsProperty([row], 'rowLabel', result.rowLabel);
          }
          if (result.value !== row.value) {
            this.elementService.updateElementsProperty([row], 'value', result.value);
          }
          if (result.verticalButtonAlignment !== row.verticalButtonAlignment) {
            this.elementService.updateElementsProperty(
              [row],
              'verticalButtonAlignment',
              result.verticalButtonAlignment
            );
          }
          if (result.readOnly !== row.readOnly) {
            this.elementService.updateElementsProperty([row], 'readOnly', result.readOnly);
          }
        }
      });
  }

  removeLikertRow(index: number): void {
    const valueList = this.combinedProperties.rows as LikertRowElement[];
    valueList[index].unregisterIDs();
    valueList.splice(index, 1);
    this.updateModel.emit({ property: 'rows', value: valueList });
  }

  moveLikertRow(indices: { previousIndex: number, currentIndex: number }): void {
    moveItemInArray(this.combinedProperties.rows as LikertRowElement[], indices.previousIndex, indices.currentIndex);
    this.updateModel.emit({ property: 'rows', value: this.combinedProperties.rows as LikertRowElement[] });
  }
}
