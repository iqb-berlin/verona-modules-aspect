import { Pipe, PipeTransform } from '@angular/core';

/**
 * A point in an audio as `m:ss,s`, to the tenth of a second. Finer than `mediaPlayerTimeFormat`, which
 * shows whole seconds: a cut that is a few tenths off is what the author is setting it to avoid.
 */
@Pipe({
  name: 'trimTime',
  standalone: false
})
export class TrimTimePipe implements PipeTransform {
  transform(seconds: number): string {
    /* Rounded once, in tenths, so that 59.96 becomes 1:00,0 and not 0:60,0. */
    const tenths = Math.round(Math.max(0, seconds) * 10);
    const minutes = Math.floor(tenths / 600);
    const wholeSeconds = Math.floor((tenths % 600) / 10);
    return `${minutes}:${wholeSeconds.toString().padStart(2, '0')},${tenths % 10}`;
  }
}
