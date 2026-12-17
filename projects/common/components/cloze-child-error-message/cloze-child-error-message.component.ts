import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { InputElement } from 'common/models/elements/element';
import { UntypedFormControl } from '@angular/forms';

@Component({
  selector: 'aspect-cloze-child-error-message',
  templateUrl: './cloze-child-error-message.component.html',
  styleUrls: ['./cloze-child-error-message.component.scss'],
  host: {
    '[style.top.px]': 'elementModel.dimensions ? elementModel.dimensions.height + 5 : undefined',
    '[style.bottom.px]': 'elementModel.dimensions ? undefined : -20'
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class ClozeChildErrorMessageComponent {
  @Input() elementModel!: InputElement;
  @Input() elementFormControl!: UntypedFormControl;
}
