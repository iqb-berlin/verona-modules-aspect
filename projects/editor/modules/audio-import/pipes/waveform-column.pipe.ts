import { Pipe, PipeTransform } from '@angular/core';

/**
 * A length of time in an audio as the number of waveform columns it covers, for drawing over the
 * waveform in its own units. An audio without a duration has no columns to cover.
 */
@Pipe({
  name: 'waveformColumn',
  standalone: false
})
export class WaveformColumnPipe implements PipeTransform {
  transform(seconds: number, duration: number, columns: number): number {
    return duration > 0 ? (columns * seconds) / duration : 0;
  }
}
