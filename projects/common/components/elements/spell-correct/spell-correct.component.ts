import {
  Component, EventEmitter, Input, Output, ViewChild,
  ChangeDetectionStrategy
} from '@angular/core';
import { MatInput } from '@angular/material/input';
import { SpellCorrectElement } from 'common/models/elements/spell-correct';
import { TextInputComponent } from 'common/directives/text-input-component.directive';

@Component({
  selector: 'aspect-spell-correct',
  templateUrl: './spell-correct.component.html',
  styleUrls: ['./spell-correct.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class SpellCorrectComponent extends TextInputComponent {
  @Input() elementModel!: SpellCorrectElement;
  @Output() onDrop = new EventEmitter<DragEvent>();
  @ViewChild(MatInput) inputElement!: MatInput;

  static override startsWithText(): boolean {
    return true;
  }
}
