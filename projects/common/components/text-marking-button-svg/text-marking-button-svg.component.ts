import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'aspect-text-marking-button-svg',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './text-marking-button-svg.component.html'
})
export class TextMarkingButtonSvgComponent {
  @Input() buttonType!: 'selection' | 'word' | 'range' | 'delete';
}
