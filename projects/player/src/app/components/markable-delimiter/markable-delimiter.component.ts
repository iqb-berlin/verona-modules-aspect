import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'aspect-markable-delimiter',
  standalone: false,
  templateUrl: './markable-delimiter.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './markable-delimiter.component.scss'
})
export class MarkableDelimiterComponent {
  @Input() color!: string | null;
  @Input() text!: string;
  @Input() neighbourColor!: string | null;
}
