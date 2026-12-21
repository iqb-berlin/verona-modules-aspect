import {
  Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { UIElementValue } from 'common/models/ui-element-interfaces';
import { WidgetMoleculeEditorProperties } from 'common/models/elements/widget-molecule-editor';
import { Merged } from 'editor/src/app/modules/properties-panel/models/merged-properties';

@Component({
  selector: 'aspect-widget-molecule-editor-properties',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './widget-molecule-editor-properties.component.html'
})
export class WidgetMoleculeEditorPropertiesComponent {
  @Input() combinedProperties!: Merged<WidgetMoleculeEditorProperties>;
  @Output() updateModel =
    new EventEmitter<{
      property: keyof WidgetMoleculeEditorProperties;
      value: UIElementValue,
      isInputValid?: boolean | null
    }>();
}
