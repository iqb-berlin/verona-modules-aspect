import { Pipe, PipeTransform } from '@angular/core';
import { EncodedAudio } from 'editor/modules/audio-import/models/audio-import';

/**
 * The size an audio would take in the unit at `bitrate`, in characters of its data URL: the encoded
 * size scaled by the ratio of the bitrates, which is the exact size at the bitrate it was encoded with.
 *
 * Scaled from the result rather than worked out from bitrate and duration: the encoder spends far
 * less than its average on pauses and silence, and the result has already measured how much less for
 * this very audio. Only one quality is encoded, since each encoding is a full pass over the audio.
 */
@Pipe({
  name: 'qualitySize',
  standalone: false
})
export class QualitySizePipe implements PipeTransform {
  transform(encoded: EncodedAudio, bitrate: number): number {
    return Math.round((encoded.content.length * bitrate) / encoded.bitrate);
  }
}
