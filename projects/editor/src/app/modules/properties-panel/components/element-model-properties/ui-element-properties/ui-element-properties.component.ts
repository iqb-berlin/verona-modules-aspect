import {
  Component, EventEmitter, Input, OnChanges, Output, SimpleChanges,
  ChangeDetectionStrategy
} from '@angular/core';
import { UIElement } from 'common/models/elements/element';
import { MathFieldElement } from 'common/models/elements/math-field';
import { UIElementProperties, UIElementValue } from 'common/models/ui-element-interfaces';
import {
  DivergingProperties, Merged
} from 'editor/src/app/modules/properties-panel/models/merged-properties';
import {
  PanelSection, panelSectionsOf
} from 'editor/src/app/modules/properties-panel/models/panel-sections';
import { ElementService } from 'editor/src/app/services/element.service';
import { UnitService } from 'editor/src/app/services/unit.service';
import {
  BUTTON_ACTIONS, PanelActionProperties, TRIGGER_ACTIONS
} from '../action-properties/action-properties.component';

/**
 * What is left of the panel's grab bag, as a type.
 *
 * This component corresponds to no model level and never will: it holds the properties every
 * element has, plus the ones that belong to a single element type and are not worth a component of
 * their own. Composing it with `Pick` from each owning interface is what makes it typeable anyway —
 * no interface is invented, and each line records which element type a property belongs to. Rename
 * a field in the model and the line here stops compiling.
 *
 * `action` is read only, to decide whether the action component is offered at all.
 */
export type PanelUIElementProperties =
  Pick<UIElementProperties, 'type' | 'alias' | 'isRelevantForPresentationComplete' | 'player'> &
  Pick<PanelActionProperties, 'action'>;

@Component({
  selector: 'aspect-ui-element-properties',
  templateUrl: './ui-element-properties.component.html',
  styleUrls: ['./ui-element-properties.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class UIElementPropertiesComponent implements OnChanges {
  @Input() combinedProperties!: Merged<PanelUIElementProperties>;
  @Input() divergingProperties: DivergingProperties | undefined;
  @Input() selectedElements: UIElement[] = [];
  /**
   * Deliberately `string`, unlike the leaf components: this channel also carries the events of the
   * fourteen child components, which emit the property names of *their* interfaces. Narrowing it
   * would mean listing every child's keys here and coupling the grab bag to all of them.
   *
   * The grab bag's own writes go through `emitOwn()` instead, which is checked. In the template
   * that also makes the difference visible: `emitOwn(...)` is a property of this component,
   * `updateModel.emit($event)` is a child's event passing through.
   */
  @Output() updateModel = new EventEmitter<{
    property: string;
    value: UIElementValue
    isInputValid?: boolean | null
  }>();

  /**
   * Which sections the current selection has, from `PANEL_SECTIONS`. Kept as a field and
   * recomputed on change rather than derived in the template (rules.md §1).
   */
  show: Record<PanelSection, boolean> = panelSectionsOf([]);

  /**
   * Whether the rows and height of a multi-line text are offered: as `show.multiLineText`, but not while a
   * selected math field is single-line, whose one line is its height (#1703). Asked again with every new
   * `combinedProperties`, so that it follows "Mehrzeilig" as it is switched. Asked of the elements rather
   * than of the merge: a text area has no `multiline`, so a selection of one with a single-line math field
   * merges the property away.
   */
  showMultiLineText = false;

  /**
   * What was last typed into the ID field, for the field to say why the element did not take it (#1523). The element
   * keeps its alias when it refuses one, while the field keeps the typed text; `null` until something is typed for
   * the current selection.
   */
  typedAlias: string | null = null;

  BUTTON_ACTIONS = BUTTON_ACTIONS;
  TRIGGER_ACTIONS = TRIGGER_ACTIONS;

  constructor(public unitService: UnitService,
              public elementService: ElementService) { }

  ngOnChanges(changes: SimpleChanges): void {
    // Only when the selection itself changed. `combinedProperties` is rebuilt on every keystroke in
    // any panel field, and recomputing here would hand the two children that read `show` a new
    // object identity each time, for a value that cannot have changed.
    if (changes.selectedElements) {
      this.show = panelSectionsOf(this.selectedElements);
      // What was typed for another element says nothing about this one.
      this.typedAlias = null;
    }
    // A stored alias that changed has replaced the typed text in the field, whether the field wrote it or the
    // element was renamed elsewhere, through "ID ändern" in the element overview, say.
    if (changes.combinedProperties &&
      changes.combinedProperties.previousValue?.alias !== changes.combinedProperties.currentValue?.alias) {
      this.typedAlias = null;
    }
    if (changes.selectedElements || changes.combinedProperties) {
      this.showMultiLineText = this.show.multiLineText && this.selectedElements
        .every(element => element.type !== 'math-field' || (element as MathFieldElement).multiline);
    }
  }

  /** Emit one of this component's own properties, with the name checked against the model. */
  emitOwn(property: keyof PanelUIElementProperties, value: UIElementValue): void {
    this.updateModel.emit({ property, value });
  }

  /** Hands a typed name on to the element and keeps it for the field's hint. */
  emitAlias(value: string): void {
    this.typedAlias = value;
    this.emitOwn('alias', value);
  }
}
