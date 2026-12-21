import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { FrameElement } from 'common/models/elements/frame';
import { ElementComponent } from 'common/directives/element-component.directive';

@Component({
  selector: 'aspect-frame',
  templateUrl: './frame.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class FrameComponent extends ElementComponent {
  @Input() elementModel!: FrameElement;
}
