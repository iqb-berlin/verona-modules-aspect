import {
  Component, OnDestroy, OnInit,
  ChangeDetectorRef, ChangeDetectionStrategy
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Subject } from 'rxjs';
import { distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { NUMBER_FIELD_SUBJECT_CHANGES } from 'editor/modules/editor-shared/directives/number-field.directive';
import { TranslateService } from '@ngx-translate/core';
import { MessageService } from 'editor/src/app/services/message.service';
import { copyPlainData } from 'editor/src/app/utils/copy-plain-data';
import { UIElement } from 'common/models/elements/element';
import { PositionProperties } from 'common/models/elements/property-group-interfaces';
import { ElementOverlay } from 'editor/src/app/directives/element-overlay.directive';
import { ElementService } from 'editor/src/app/services/element.service';
import { SectionService } from 'editor/src/app/services/section.service';
import { UIElementType, UIElementValue } from 'common/models/ui-element-interfaces';
import { SelectionService } from 'editor/src/app/services/selection.service';
import { UnitService } from 'editor/src/app/services/unit.service';

export type CombinedProperties = UIElement & { idList?: string[] };

/**
 * Elements whose only interaction is a button that calls a widget. The widget opens in the player alone - in the
 * preview, in the test - and nothing on the canvas answers the call, so letting them be used there showed no more
 * than the button's tooltip (#1964).
 */
const WITHOUT_CANVAS_INTERACTION: UIElementType[] = ['widget-periodic-table', 'widget-molecule-editor'];

@Component({
  selector: 'aspect-element-properties',
  templateUrl: './element-properties-panel.component.html',
  styleUrls: ['./element-properties-panel.component.scss'],
  standalone: false,
  /* The number fields stay while the selection changes, and a refusal they show belongs to the element it was made
     on (#1523). Only a different selection counts: clicking the selected element again publishes the same one. */
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{
    provide: NUMBER_FIELD_SUBJECT_CHANGES,
    useFactory: (selectionService: SelectionService) => selectionService.selectedElements.pipe(
      distinctUntilChanged((previous: UIElement[], current: UIElement[]) => previous.length === current.length &&
        previous.every((element, index) => element === current[index]))
    ),
    deps: [SelectionService]
  }]
})
export class ElementPropertiesPanelComponent implements OnInit, OnDestroy {
  selectedElements: UIElement[] = [];
  combinedProperties: CombinedProperties | undefined;
  /**
   * Where the selected elements disagree, as dotted paths - see {@link mergeElements}. Passed to the
   * leaf components that show a nullable property, next to the merged values rather than inside
   * them: a `null` in the merge keeps meaning what it always meant, so no existing reader changes.
   */
  divergingProperties: ReadonlySet<string> = new Set<string>();
  private ngUnsubscribe = new Subject<void>();

  interactionEnabled = false;
  interactionIndeterminate = false;
  /** Whether the selection holds more than the widgets "allow element interaction" leaves out (#1964). */
  interactionOffered = true;
  /** Keeps a merge that keeps failing from reporting itself once per unit-wide property update. */
  private mergeFailureReported = false;

  constructor(protected selectionService: SelectionService,
              public unitService: UnitService,
              public sectionService: SectionService,
              public elementService: ElementService,
              private messageService: MessageService,
              public sanitizer: DomSanitizer,
              private translateService: TranslateService,
              private changeDetectorRef: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.unitService.elementPropertyUpdated
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe(
        () => {
          this.refreshCombinedProperties();
          this.changeDetectorRef.markForCheck();
        }
      );
    this.selectionService.selectedElements
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe(
        (selectedElements: UIElement[]) => {
          this.selectedElements = selectedElements;
          this.refreshCombinedProperties();
          this.interactionOffered = selectedElements
            .some(element => !WITHOUT_CANVAS_INTERACTION.includes(element.type));

          const elementOverlays = this.interactiveOverlays();

          this.interactionEnabled = elementOverlays
            .reduce((accumulator: boolean, elementOverlay) => elementOverlay.isInteractionEnabled(), false);

          const states = elementOverlays.map(elementOverlay => elementOverlay.isInteractionEnabled());
          this.interactionIndeterminate = states.includes(true) && states.includes(false);
          this.changeDetectorRef.markForCheck();
        }
      );
  }

  /**
   * The selected elements as one object, the way the panel's components read it.
   *
   * The merge copies flat, so every object and array in it was the one of the first selected
   * element. The panel edits some of them in place -- removing, moving and editing an option all
   * work on `combinedProperties.options` and hand the same array back as the new value -- which
   * changed that element before any write path saw it, and left every selected element holding the
   * same label objects afterwards (#1188). What the panel gets is therefore a view that shares no
   * plain data with the unit; element models in it (the likert rows) stay what they are, because
   * they belong to the unit and a copy would carry their IDs a second time.
   *
   * `idList` is added here rather than inside the merge, because it is about the selection as a
   * whole and not about a single property: it holds the ids of everything selected, so the drop
   * list can leave the selected lists out of its own "connected lists" options. It used to sit on
   * the merge base, where the loop below deleted it again on the first iteration: the loop walks
   * the merge object's keys and drops every key the next element does not have - and no element has
   * an `idList` (#1119).
   */
  static createCombinedProperties(elements: UIElement[],
                                  divergingPaths?: Set<string>): CombinedProperties | undefined {
    if (elements.length === 0) return undefined;
    const combinedProperties =
      copyPlainData(ElementPropertiesPanelComponent.mergeElements(elements, divergingPaths));
    combinedProperties.idList = elements.map(element => element.id);
    return combinedProperties;
  }

  /**
   * Rebuilds the merged view of the current selection.
   *
   * It is a new object every time, and it has to be: the components in the tabs are `OnPush`, so nothing else has them
   * drawn again. That includes what they read from a service, such as the expert mode (#1903).
   *
   * The merge is the one thing between the selection and everything the panel shows, and it used
   * to be called straight from both subscribers. An exception in it therefore left
   * `selectedElements` already switched to the new selection while `combinedProperties` still held
   * the previous one - RxJS swallows the error, so the panel went on rendering the old values and
   * `updateModel` wrote them to the newly selected elements on the next edit (#1155). Failing to
   * `undefined` takes every control away, so there is nothing left to write with; the template
   * turns that into its own message rather than a blank pane.
   *
   * Reported once per failure and not once per call: `elementPropertyUpdated` fires for edits
   * anywhere in the unit, and re-running the same failing merge on an unchanged broken selection
   * would put a snackbar on screen for each of them.
   *
   * The bug that made this reachable is fixed; this keeps the next one from corrupting a unit.
   */
  private refreshCombinedProperties(): void {
    try {
      /* A new set rather than a cleared one: the panel hands it to pure pipes, which re-run on a
         changed reference and would otherwise keep showing the previous selection's answer. */
      const divergingPaths = new Set<string>();
      this.combinedProperties =
        ElementPropertiesPanelComponent.createCombinedProperties(this.selectedElements, divergingPaths);
      this.divergingProperties = divergingPaths;
      this.mergeFailureReported = false;
    } catch (error) {
      this.combinedProperties = undefined;
      this.divergingProperties = new Set<string>();
      if (this.mergeFailureReported) return;
      this.mergeFailureReported = true;
      this.messageService.showError(this.translateService.instant('propertiesPanel.combineFailed'));
      console.error('Merging the selected elements failed', error);
    }
  }

  /**
   * A value the merge can recurse into: a property group, as opposed to a primitive, an array or
   * `null`. Arrays are excluded because the merge deliberately treats a diverging array as one
   * value rather than merging it entry by entry - see {@link Merged}.
   */
  private static isPropertyGroup(value: unknown): value is UIElement {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  /**
   * Merges the elements property by property: equal values are kept, diverging ones become `null`,
   * and a property that not every element has is dropped. Nested property groups recurse through
   * here too, which is why the two selection-wide keys above are not part of it - a position group
   * has no id and no rows.
   *
   * The recursion needs a property group on **both** sides. Testing only the side already in
   * `merged` walked into `hasOwnProperty.call(null, …)` as soon as the other element had `null`
   * there - a trigger with an `actionParam` selected before one without, say (#1155). A group
   * against a non-group is as diverging as any other pair, so it takes the branch below and
   * becomes `null`.
   *
   * `divergingPaths` collects where that happened, keyed by dotted path (`dimensions.maxWidth`).
   * The merged value stays `null` either way - for the properties declared `number` that is already
   * unambiguous, and {@link MergedMarkerComponent} reads it directly. It is the nullable ones that
   * need this set: there `null` is a value of its own ("no limit", "no preset"), so a panel reading
   * only the merge cannot tell "they disagree" from "none of them has one" and ends up claiming the
   * latter (#1167).
   */
  private static mergeElements(elements: UIElement[],
                               divergingPaths?: Set<string>,
                               pathPrefix: string = ''): CombinedProperties {
    const merged = { ...elements[0] } as CombinedProperties;

    for (let elementCounter = 1; elementCounter < elements.length; elementCounter++) {
      const elementToMerge = elements[elementCounter];
      Object.keys(merged).forEach((property: keyof UIElement) => {
        if (Object.prototype.hasOwnProperty.call(elementToMerge, property)) {
          if (ElementPropertiesPanelComponent.isPropertyGroup(merged[property]) &&
            ElementPropertiesPanelComponent.isPropertyGroup(elementToMerge[property])) {
            merged[property] = ElementPropertiesPanelComponent.mergeElements(
              [(merged[property] as UIElement), (elementToMerge[property] as UIElement)],
              divergingPaths,
              `${pathPrefix}${property}.`
            );
          } else if (JSON.stringify(merged[property]) !== JSON.stringify(elementToMerge[property])) {
            // `id` keeps the first element's value; the ids of the whole selection are in `idList`.
            if (property !== 'id') {
              merged[property] = null;
              divergingPaths?.add(`${pathPrefix}${property}`);
            }
          }
        } else {
          delete merged[property];
        }
      });
    }
    return merged;
  }

  updateModel(property: string, value: UIElementValue, isInputValid: boolean | null = true): void {
    if (isInputValid) {
      this.elementService.updateElementsProperty(this.selectedElements, property, value);
    } else {
      this.messageService.showWarning(this.translateService.instant('inputInvalid'));
    }
  }

  /**
   * The same guard for the position tab, which writes into a nested group and therefore cannot go
   * through `updateModel`. It used to call the `ElementService` straight from its own template,
   * which is how the `isInputValid` its field set computes got lost (#1154).
   */
  updatePositionModel(property: keyof PositionProperties,
                      value: UIElementValue,
                      isInputValid: boolean | null = true): void {
    if (isInputValid) {
      this.elementService.updateSelectedElementsPositionProperty(property, value);
    } else {
      this.messageService.showWarning(this.translateService.instant('inputInvalid'));
    }
  }

  setElementInteractionEnabled(isEnabled: boolean): void {
    this.interactiveOverlays().forEach(elementOverlay => elementOverlay.setInteractionEnabled(isEnabled));
  }

  /**
   * The overlays the checkbox reads and switches. A widget's is left out even beside other elements: switched on
   * with them, it kept interaction once selected alone, where the checkbox is not offered to switch it off (#1964).
   */
  private interactiveOverlays(): ElementOverlay[] {
    return this.selectionService.selectedElementComponents
      .filter((component): component is ElementOverlay => component instanceof ElementOverlay &&
        !WITHOUT_CANVAS_INTERACTION.includes(component.element.type));
  }

  deleteElement(): void {
    this.elementService.deleteElements(this.selectedElements);
  }

  duplicateElement(): void {
    this.elementService.duplicateSelectedElements();
  }

  ngOnDestroy(): void {
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
  }
}
