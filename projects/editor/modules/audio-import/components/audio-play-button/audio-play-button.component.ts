import {
  Component, ElementRef, Input, OnChanges, SimpleChanges, ViewChild,
  ChangeDetectionStrategy
} from '@angular/core';

/**
 * A play button for an audio and the time it has reached, without the rest of a player: the import
 * dialog shows it beside the trim it previews, where a full player would take a line of its own.
 *
 * Whether it plays is read from the audio's own events rather than kept from the clicks, so that the
 * button follows the audio when it ends or the browser stops it.
 */
@Component({
  selector: 'aspect-audio-play-button',
  templateUrl: './audio-play-button.component.html',
  styleUrls: ['./audio-play-button.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class AudioPlayButtonComponent implements OnChanges {
  /** The audio as a URL; `null` while there is none yet, which disables the button. */
  @Input() src: string | null = null;

  @ViewChild('audio', { static: true }) audio!: ElementRef<HTMLAudioElement>;

  playing: boolean = false;
  /** Where playback stands, in seconds. */
  currentTime: number = 0;
  /** The length of the audio in seconds, known once its metadata has loaded. */
  duration: number = 0;

  /**
   * A new audio starts from the beginning and stopped. Stopped by hand: a source that is taken away
   * rather than replaced leaves the element playing what it had, and a source that is replaced stops
   * it without the `pause` event the button would otherwise learn it from.
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes.src) {
      if (!changes.src.firstChange) this.audio.nativeElement.pause();
      this.playing = false;
      this.currentTime = 0;
    }
  }

  toggle(): void {
    const audio = this.audio.nativeElement;
    if (audio.paused) {
      /* Rejected when a new audio arrives before playback has begun; the reset above covers that. */
      audio.play().catch(() => undefined);
    } else {
      audio.pause();
    }
  }
}
