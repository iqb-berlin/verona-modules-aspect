import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'mediaPlayerTimeFormat',
  standalone: false
})
export class MediaPlayerTimeFormatPipe implements PipeTransform {
  /**
   * A playing time in **seconds** as `mm:ss`, so `90` reads as `01:30`. Both parts are padded to two
   * digits, and a time beyond an hour keeps counting the minutes up rather than starting an hour field.
   * Counted as a fraction of minutes, a whole-second length lost a second to rounding: 61 s read as
   * `01:00` (#1834).
   */
  transform(value: number = 0): string {
    const minutes: number = Math.floor(value / 60);
    const seconds: number = Math.floor(value - minutes * 60);
    return `${minutes.toString(10).padStart(2, '0')}:${seconds.toString(10).padStart(2, '0')}`;
  }
}
