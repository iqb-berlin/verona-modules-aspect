import { Pipe, PipeTransform } from '@angular/core';
import { AUDIO_QUALITIES, AudioQuality, EncodedAudio } from 'editor/modules/audio-import/models/audio-import';

/** The stops of the quality slider, and which of them it reaches. */
export interface QualityStops {
  /** The qualities shown as stops, from the lowest bitrate to the highest. */
  qualities: AudioQuality[];
  /**
   * How many of them, counted from the first, can be chosen. The rest lie above the source and are
   * drawn beside the slider rather than on it, so that no thumb and no arrow key can reach them.
   */
  open: number;
  /**
   * The slider's range, as indices into `AUDIO_QUALITIES`: a quality keeps its value whichever stops
   * are shown, so the text read out for a value never has to follow a change of the stops.
   */
  min: number;
  max: number;
}

/**
 * Lays the qualities of a result out as the stops of a slider. `source` is a stop only where the result
 * offers it. The open ones always come first -- a quality is closed because it lies above the source,
 * and so is every one above it -- which is what lets the closed ones be one stretch at the end.
 * Before the first result every tier is open.
 */
@Pipe({
  name: 'qualityStops',
  standalone: false
})
export class QualityStopsPipe implements PipeTransform {
  transform(encoded: EncodedAudio | null): QualityStops {
    const qualities = AUDIO_QUALITIES.filter(quality => quality !== 'source' || !!encoded?.bitrates.source);
    const closed = encoded ? qualities.findIndex(quality => encoded.bitrates[quality] === null) : -1;
    const open = closed === -1 ? qualities.length : closed;
    const min = AUDIO_QUALITIES.indexOf(qualities[0]);
    return {
      qualities, open, min, max: min + open - 1
    };
  }
}
