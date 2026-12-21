import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { FormElementComponent } from 'common/directives/form-element-component.directive';
import { LikertRowElement } from 'common/models/elements/likert-row';

@Component({
  selector: 'aspect-likert-radio-button-group',
  templateUrl: './likert-radio-button-group.component.html',
  styleUrls: ['./likert-radio-button-group.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class LikertRadioButtonGroupComponent extends FormElementComponent {
  @Input() elementModel!: LikertRowElement;
  @Input() firstColumnSizeRatio!: number;
}
