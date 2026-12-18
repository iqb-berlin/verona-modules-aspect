import {
  Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { PositionProperties } from 'common/models/elements/property-group-interfaces';
import { SelectionService } from 'editor/src/app/services/selection.service';
import { UIElementValue } from 'common/models/ui-element-interfaces';
import { Merged } from 'editor/src/app/modules/properties-panel/models/merged-properties';

@Component({
  selector: 'aspect-position-field-set',
  templateUrl: './position-field-set.component.html',
  styleUrls: ['./position-field-set.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class PositionFieldSetComponent {
  @Input() positionProperties!: Merged<PositionProperties>;
  @Input() isZIndexDisabled: boolean = false;
  @Output() updateModel =
    new EventEmitter<{
      property: keyof PositionProperties;
      value: UIElementValue,
      isInputValid?: boolean | null
    }>();

  constructor(public selectionService: SelectionService) {}
}
