import {
  Component, EventEmitter, Input, OnInit, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { ARROW_KEYS, KeyInputLayout, KeyLayout } from 'player/modules/key-input/configs/key-layout';
import { InputAssistanceCustomStyle, InputAssistancePreset } from 'common/models/input-element-interfaces';

@Component({
  selector: 'aspect-keypad',
  templateUrl: './keypad.component.html',
  styleUrls: ['./keypad.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class KeypadComponent implements OnInit {
  @Input() preset!: InputAssistancePreset;
  @Input() customStyle!: InputAssistanceCustomStyle;
  @Input() customKeys!: string;
  @Input() position!: 'floating' | 'right';
  @Input() hasArrowKeys!: boolean;
  @Input() hasReturnKey!: boolean;
  @Input() hasBackspaceKey!: boolean;
  @Input() keyStyle!: 'round' | 'square';

  @Output() backSpaceClicked = new EventEmitter();
  @Output() keyClicked = new EventEmitter<string>();
  @Output() select = new EventEmitter<string>();

  arrows: string[] = ARROW_KEYS;
  layout: KeyInputLayout = { default: [], shift: [], additional: [] };

  ngOnInit(): void {
    this.layout = KeyLayout.get(this.preset, this.customKeys, this.hasBackspaceKey);
  }

  evaluateClickedKeyValue(key: string): void {
    if (this.arrows.includes(key)) {
      this.select.emit(key);
    } else if (key === 'Backspace') {
      this.backSpaceClicked.emit();
    } else {
      this.keyClicked.emit(key);
    }
  }
}
