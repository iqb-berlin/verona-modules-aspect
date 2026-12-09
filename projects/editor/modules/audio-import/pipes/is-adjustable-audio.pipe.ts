import { Pipe, PipeTransform } from '@angular/core';
import { AudioTranscoder } from 'editor/modules/audio-import/utils/audio-transcoder';

@Pipe({
  name: 'isAdjustableAudio',
  standalone: false
})
export class IsAdjustableAudioPipe implements PipeTransform {
  /** Whether the "adjust audio" buttons are enabled for an audio in the unit, see `AudioTranscoder.isAdjustable`. */
  transform(dataUrl: string | null | undefined): boolean {
    return AudioTranscoder.isAdjustable(dataUrl);
  }
}
