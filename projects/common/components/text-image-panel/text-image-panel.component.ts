import {
  Component, Input,
  ChangeDetectionStrategy
} from '@angular/core';
import { DragNDropValueObject, TextImageLabel } from 'common/models/label-interfaces';
import { AudioPlayerService } from 'common/services/audio-player.service';

@Component({
  selector: 'aspect-text-image-panel',
  templateUrl: './text-image-panel.component.html',
  styleUrls: ['./text-image-panel.component.scss'],
  host: {
    '[class.is-playing]': 'audioPlayerService.playingPanel() === this'
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class TextImagePanelComponent {
  @Input() label!: TextImageLabel | DragNDropValueObject;
  @Input() hideContent: boolean = false;

  constructor(public audioPlayerService: AudioPlayerService) {}
}
