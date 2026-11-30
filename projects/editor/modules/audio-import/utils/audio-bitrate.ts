import { AudioBitrateLimit } from 'editor/modules/audio-import/models/audio-import';

/**
 * Which bitrate an imported audio is encoded with.
 *
 * Encoding a file that is already compressed more tightly than the target at the target's bitrate
 * makes it larger without making it sound better: what the first encoder threw away does not come
 * back. So the bitrate of the tier is only an upper bound, and the file's own bitrate decides below it.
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
   * The bitrate to encode with, and what decided it.
   *
   * The source's bitrate times `sourceFactor` (`source`), but no more than the `tier` (`tier`) and no
   * less than `minimum` (`minimum`). The factor is below one because the import adds to the audio --
   * the lead-in, the noise floor in every pause -- and the encoder overshoots its average a little:
   * aiming at the source's own bitrate would still leave the result larger than the file it came from.
   * For a clip of a few seconds the lead-in alone outweighs what the factor saves.
   * The minimum is where the noise floor keeps its level through the codec.
   *
   * Rounded to whole bits per second: the estimate from size and duration rarely is one, and the
   * encoder rejects a bitrate that is not an integer.
   */
  static target(tier: number, source: number, minimum: number,
                sourceFactor: number): { bitrate: number; limit: AudioBitrateLimit } {
    const wanted = source * sourceFactor;
    if (wanted >= tier) return { bitrate: tier, limit: 'tier' };
    if (wanted <= minimum) return { bitrate: minimum, limit: 'minimum' };
    return { bitrate: Math.round(wanted), limit: 'source' };
  }
}
