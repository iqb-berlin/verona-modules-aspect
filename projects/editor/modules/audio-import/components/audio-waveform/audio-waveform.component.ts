import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

/**
 * A picture of an audio's waveform, with what lies outside the kept part dimmed: one bar per column
 * of `peaks`, as high as the loudest sample in it. It only shows; the controls that set `start` and
 * `end` belong to whoever uses it.
 *
 * Drawn as an SVG whose width is the number of columns, stretched to the width it is given.
 */
@Component({
  selector: 'aspect-audio-waveform',
  templateUrl: './audio-waveform.component.html',
  styleUrls: ['./audio-waveform.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class AudioWaveformComponent {
  /** One value per column, 0 to 1, see `AudioWaveform.peaks`. */
  @Input() peaks: number[] = [];
  /** Where the kept part begins, in seconds. */
  @Input() start: number = 0;
  /** Where the kept part ends, in seconds. */
  @Input() end: number = 0;
  /** The length of the whole audio in seconds, which `peaks` spread over. */
  @Input() duration: number = 0;
}
