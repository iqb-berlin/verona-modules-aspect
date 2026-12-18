import {
  Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { TextAreaProperties } from 'common/models/elements/text-area';
import { MultiLineTextProperties } from 'common/models/input-element-interfaces';
import { UIElementProperties } from 'common/models/ui-element-interfaces';
import { Merged } from 'editor/src/app/modules/properties-panel/models/merged-properties';
import { UnitService } from 'editor/src/app/services/unit.service';

/**
 * The panel's view of how tall a multi-line text input is.
 *
 * The four controls are one cluster because they gate each other: dynamic rows and an automatic
 * height are mutually exclusive, and a dynamic row count replaces the row count with an expected
 * number of characters. `rowCount` and `hasAutoHeight` are shared with the math text area
 * (`MultiLineTextProperties`); the text area and the math field have the other two as well (#1703),
 * the math text area does not, which is why they are picked by name rather than assumed to be
 * everywhere. The word count belongs here as well, although it gates nothing: it adds a line of its
 * own below the text. Resizing and the word count are the text area's alone.
 *
 * `type` is read for the math field's hint that lines with fractions are taller than the rows count
 * them (#1703).
 */
export type PanelMultiLineTextProperties =
  MultiLineTextProperties &
  Pick<TextAreaProperties, 'hasDynamicRowCount' | 'expectedCharactersCount' | 'resizeEnabled' | 'showWordCount'> &
  Pick<UIElementProperties, 'type'>;

@Component({
  selector: 'aspect-multi-line-text-properties',
  templateUrl: './multi-line-text-properties.component.html',
  styleUrls: ['./multi-line-text-properties.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class MultiLineTextPropertiesComponent {
  @Input() combinedProperties!: Merged<PanelMultiLineTextProperties>;
  /** A typed number is a string here; see FirstColumnRatioPropertiesComponent for the why. */
  @Output() updateModel =
    new EventEmitter<{
      property: keyof PanelMultiLineTextProperties;
      value: boolean | number | string | null;
      isInputValid?: boolean | null;
    }>();

  constructor(public unitService: UnitService) { }
}
