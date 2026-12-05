import { Pipe, PipeTransform } from '@angular/core';

/** A bitrate in bits per second as whole kilobits, the way encoders are set: `32 kbit/s`. */
@Pipe({
  name: 'kbps',
  standalone: false
})
export class KbpsPipe implements PipeTransform {
  transform(bitsPerSecond: number): string {
    return `${Math.round(bitsPerSecond / 1000)} kbit/s`;
  }
}
