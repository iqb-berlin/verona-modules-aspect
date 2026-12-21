import {
  Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { TextFieldElement } from 'common/models/elements/text-field';
import { TextInputComponent } from 'common/directives/text-input-component.directive';

@Component({
  selector: 'aspect-text-field',
  templateUrl: './text-field.component.html',
  styleUrls: ['./text-field.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class TextFieldComponent extends TextInputComponent {
  @Input() elementModel!: TextFieldElement;
  @Output() onPaste = new EventEmitter<ClipboardEvent>();
  @Output() onDrop = new EventEmitter<DragEvent>();
  @Input() tableMode: boolean = false;

  static override startsWithText(): boolean {
    return true;
  }
}
