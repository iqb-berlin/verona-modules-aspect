import {
  Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { VideoElement } from 'common/models/elements/video';
import { MediaPlayerElementComponent } from 'common/directives/media-player-element-component.directive';

@Component({
  selector: 'aspect-video',
  templateUrl: './video.component.html',
  styleUrls: ['./video.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class VideoComponent extends MediaPlayerElementComponent {
  @Input() elementModel!: VideoElement;
  @Input() hintDelay!: number;
  @Output() hintDelayInitialized = new EventEmitter<string>();
  @Output() videoClicked = new EventEmitter<MouseEvent>();
}
