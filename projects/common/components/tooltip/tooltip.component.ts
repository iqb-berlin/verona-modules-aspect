import {
  Component, ElementRef, ViewChild, ChangeDetectionStrategy
} from '@angular/core';
import { TooltipPosition } from 'common/models/ui-element-interfaces';

@Component({
  selector: 'aspect-tooltip',
  templateUrl: './tooltip.component.html',
  styleUrls: ['./tooltip.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class TooltipComponent {
  tooltipText: string = '';
  tooltipPosition: TooltipPosition = 'below';
  left: number = 0;
  top: number = 0;
  maxWidth: string = '30%';

  @ViewChild('tooltip') tooltip!: ElementRef;
  @ViewChild('tooltip') tooltipInner!: ElementRef;
}
