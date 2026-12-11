import { Pipe, PipeTransform } from '@angular/core';
import { AudioAdjustability } from 'editor/modules/audio-import/models/audio-import';
import { AudioTranscoder } from 'editor/modules/audio-import/utils/audio-transcoder';

@Pipe({
  name: 'audioAdjustability',
  standalone: false
})
export class AudioAdjustabilityPipe implements PipeTransform {
  /** Whether the "adjust audio" buttons are enabled for an audio in the unit, and if not, why not. */
  transform(dataUrl: string | null | undefined): AudioAdjustability {
    return AudioTranscoder.adjustability(dataUrl);
  }
}
