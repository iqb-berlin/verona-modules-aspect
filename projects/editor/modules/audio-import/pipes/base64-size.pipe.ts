import { Pipe, PipeTransform } from '@angular/core';

/**
 * The size of a file once base64-encoded, the way a unit stores it in a data URL: every three bytes
 * become four characters, the last group padded to four.
 *
 * Without the `data:…;base64,` in front, whose MIME type the caller may not know. It is a few dozen
 * characters, which a size shown in kilobytes does not show.
 */
@Pipe({
  name: 'base64Size',
  standalone: false
})
export class Base64SizePipe implements PipeTransform {
  transform(bytes: number): number {
    return 4 * Math.ceil(bytes / 3);
  }
}
