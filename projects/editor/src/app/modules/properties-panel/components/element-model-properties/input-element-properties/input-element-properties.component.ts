import {
  Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { CheckboxProperties } from 'common/models/elements/checkbox';
import { TextFieldProperties } from 'common/models/elements/text-field';
import { InputElementProperties } from 'common/models/input-element-interfaces';
import { Merged } from 'editor/src/app/modules/properties-panel/models/merged-properties';
import { UnitService } from 'editor/src/app/services/unit.service';
import { SelectionService } from 'editor/src/app/services/selection.service';

/**
 * The properties every input element has, plus the checkbox's `imgSrc` and the text field's
 * `minLength` and `pattern`.
 *
 * `imgSrc` is read only, to disable the label field while an image stands in for it. It is the
 * element's own image, not `PlayerProperties.imgSrc`. `minLength` and `pattern` are read only as
 * well: either one makes the player require an empty field, so the required warn message is
 * editable with them (#1893). These extra properties are why no existing interface fitted this
 * component — `Pick` names them without widening InputElementProperties.
 */
export type PanelInputElementProperties =
  InputElementProperties & Pick<CheckboxProperties, 'imgSrc'> & Pick<TextFieldProperties, 'minLength' | 'pattern'>;

@Component({
  selector: 'aspect-input-element-properties',
  templateUrl: './input-element-properties.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class InputElementPropertiesComponent {
  @Input() combinedProperties!: Merged<PanelInputElementProperties>;
  @Output() updateModel =
    new EventEmitter<{
      property: keyof PanelInputElementProperties;
      value: string | number | boolean | string[],
      isInputValid?: boolean | null
    }>();

  constructor(public unitService: UnitService,
              public selectionService: SelectionService) { }
}
