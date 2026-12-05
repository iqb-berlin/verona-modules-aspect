import { AUDIO_QUALITIES, AudioQuality, AudioTier } from 'editor/modules/audio-import/models/audio-import';

/** What a source allows, see `AudioBitrate.source`. */
export interface AudioSourceBitrate {
  bitrate: number;
  /** Whether the source was so tight that the minimum of the format was taken instead. */
  atMinimum: boolean;
}

/** Which quality an imported audio is encoded with, at which bitrate, and the bitrate of every quality. */
export interface AudioBitrateChoice {
  quality: AudioQuality;
  bitrate: number;
  atMinimum: boolean;
  /** The bitrate of every quality, `null` for one that is not open. */
  bitrates: Record<AudioQuality, number | null>;
}

/**
 * Which bitrate an imported audio is encoded with.
 *
 * Encoding a file that is already compressed more tightly than a tier at that tier's bitrate makes it
 * larger without making it sound better: what the first encoder threw away does not come back. So a
 * tier above the source is not open, and below the lower tier there is a quality that follows the file
 * itself, `source`. Above the higher tier, `max` follows the file up to the ceiling of the format --
 * open, but no longer audibly better.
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
   * The bitrate the source allows: its own times `sourceFactor`, but no less than `minimum`.
   *
   * The factor is below one because the import can add to the audio -- the lead-in, the noise floor in
   * every pause -- and the encoder overshoots its average a little: aiming at the source's own bitrate
   * would still leave the result larger than the file it came from. For a clip of a few seconds the
   * lead-in alone outweighs what the factor saves. The minimum is where the noise floor keeps its level
   * through the codec.
   *
   * Rounded to whole bits per second: the estimate from size and duration rarely is one, and the
   * encoder rejects a bitrate that is not an integer.
   */
  static source(source: number, minimum: number, sourceFactor: number): AudioSourceBitrate {
    const wanted = Math.round(source * sourceFactor);
    return wanted < minimum ? { bitrate: minimum, atMinimum: true } : { bitrate: wanted, atMinimum: false };
  }

  /**
   * The quality to encode with for the `requested` one.
   *
   * A tier is open up to the bitrate the source allows, the bound included. `max` takes that bitrate
   * up to `maximum`, and is open where this lies above the higher tier. `source` is offered only below
   * the lower tier: between the tiers the lower one is enough, and above it is the source's own. Without
   * a source every tier is open and `max` is `maximum`.
   *
   * A requested quality that is not open gives way to the highest open one below it, and where there is
   * none to the lowest open one. One is always open: where the lower tier is not, `source` is offered.
   */
  static choose(requested: AudioQuality, tiers: Record<AudioTier, number>, maximum: number,
                source: AudioSourceBitrate | null): AudioBitrateChoice {
    const allowed = source?.bitrate ?? Infinity;
    const tier = (bitrate: number): number | null => (bitrate <= allowed ? bitrate : null);
    const max = Math.min(allowed, maximum);
    const bitrates: Record<AudioQuality, number | null> = {
      source: source !== null && source.bitrate < tiers.standard ? source.bitrate : null,
      standard: tier(tiers.standard),
      high: tier(tiers.high),
      max: max > tiers.high ? max : null
    };
    const open = AUDIO_QUALITIES.filter(quality => bitrates[quality] !== null);
    const below = open.filter(candidate => AUDIO_QUALITIES.indexOf(candidate) < AUDIO_QUALITIES.indexOf(requested));
    const quality = bitrates[requested] !== null ? requested : below.pop() ?? open[0];
    return {
      quality,
      bitrate: bitrates[quality] as number,
      atMinimum: quality === 'source' && source !== null && source.atMinimum,
      bitrates
    };
  }
}
