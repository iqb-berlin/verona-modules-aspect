import {
  Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { WidgetPeriodicTableProperties } from 'common/models/elements/widget-periodic-table';
import { Merged } from 'editor/src/app/modules/properties-panel/models/merged-properties';

@Component({
  selector: 'aspect-widget-periodic-table-properties',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './widget-periodic-table-properties.component.html'
})
export class WidgetPeriodicTablePropertiesComponent {
  @Input() combinedProperties!: Merged<WidgetPeriodicTableProperties>;
  @Output() updateModel =
    new EventEmitter<{
      property: keyof WidgetPeriodicTableProperties;
      value: string | number | boolean | null;
      isInputValid?: boolean | null
    }>();
}
