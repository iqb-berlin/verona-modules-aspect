import { AudioQuality, AudioTier } from 'editor/modules/audio-import/models/audio-import';

/** The bitrate of the quality `original` for one source, see `AudioBitrate.original`. */
export interface AudioOriginalBitrate {
  bitrate: number;
  /** Whether the source was so tight that the minimum of the format was taken instead. */
  atMinimum: boolean;
}

/** Which quality an imported audio is encoded with, at which bitrate, and which qualities were open to choose. */
export interface AudioBitrateChoice {
  quality: AudioQuality;
  bitrate: number;
  atMinimum: boolean;
  available: Record<AudioQuality, boolean>;
}

/**
 * Which bitrate an imported audio is encoded with.
 *
 * Encoding a file that is already compressed more tightly than a tier at that tier's bitrate makes it
 * larger without making it sound better: what the first encoder threw away does not come back. So
 * besides the two tiers there is a quality that follows the file itself, and a tier above it is not
 * offered.
 */
export abstract class AudioBitrate {
  /**
   * The average bitrate of a file in bits per second. Metadata and an embedded cover count as audio
   * here, so the estimate errs on the high side -- towards a file that is a little larger, not worse.
   */
  static ofFile(size: number, duration: number): number {
    return (size * 8) / duration;
  }

  /**
   * The bitrate of the quality `original`: the source's bitrate times `sourceFactor`, but no less than
   * `minimum`; `null` above `maximum`, where the source is wider than the import takes over.
   *
   * The factor is below one because the import adds to the audio -- the lead-in, the noise floor in
   * every pause -- and the encoder overshoots its average a little: aiming at the source's own bitrate
   * would still leave the result larger than the file it came from. For a clip of a few seconds the
   * lead-in alone outweighs what the factor saves. The minimum is where the noise floor keeps its level
   * through the codec.
   *
   * Rounded to whole bits per second: the estimate from size and duration rarely is one, and the
   * encoder rejects a bitrate that is not an integer.
   */
  static original(source: number, minimum: number, maximum: number,
                  sourceFactor: number): AudioOriginalBitrate | null {
    const wanted = Math.round(source * sourceFactor);
    if (wanted > maximum) return null;
    return wanted < minimum ? { bitrate: minimum, atMinimum: true } : { bitrate: wanted, atMinimum: false };
  }

  /**
   * The quality to encode with for the `requested` one.
   *
   * A tier is open while the quality `original` is not, or lies above it: a tier at or above the source
   * would only make the file larger. `original` is open where there is one. A requested quality that is
   * not open gives way to the nearest one that is -- a tier to `original`, which is then below it, and
   * `original` to the higher tier.
   */
  static choose(requested: AudioQuality, tiers: Record<AudioTier, number>,
                original: AudioOriginalBitrate | null): AudioBitrateChoice {
    const available = {
      standard: original === null || tiers.standard < original.bitrate,
      high: original === null || tiers.high < original.bitrate,
      original: original !== null
    };
    if (original !== null && (requested === 'original' || !available[requested])) {
      return {
        quality: 'original', bitrate: original.bitrate, atMinimum: original.atMinimum, available
      };
    }
    const tier = requested === 'original' ? 'high' : requested;
    return {
      quality: tier, bitrate: tiers[tier], atMinimum: false, available
    };
  }
}
