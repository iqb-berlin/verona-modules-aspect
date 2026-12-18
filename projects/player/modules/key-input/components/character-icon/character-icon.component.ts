import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'character-icon',
  templateUrl: './character-icon.component.html',
  styleUrls: ['./character-icon.component.scss'],
  host: {
    '[style.font-size.px]': 'size',
    '[style.line-height.px]': 'size',
    '[style.width.px]': 'size',
    '[style.height.px]': 'size'
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class CharacterIconComponent {
  @Input() size: number = 24;
}
