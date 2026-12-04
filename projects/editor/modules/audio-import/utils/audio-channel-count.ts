import { AudioChannelMode } from 'editor/modules/audio-import/models/audio-import';

/**
 * Decides whether an imported audio is encoded as mono or as stereo. The mixing to that count is done
 * by `AudioTranscoder`.
 *
 * Speech is often recorded in mono and delivered as stereo: with the same signal on both sides, or with
 * a single microphone on one side and nothing on the other. Encoded as stereo, the first costs twice
 * the bitrate for nothing a listener can hear, and the second reaches only one ear of someone wearing
 * headphones. So `auto` looks at the signal rather than at the number of channels the file claims.
 */
export abstract class AudioChannelCount {
  /**
   * The channel count to encode with.
   *
   * In `auto`, two channels count as mono when their difference is at least `thresholdDb` below the
   * louder of them -- a recording that was mono before something encoded it as stereo differs in
   * little more than coding noise -- and when one of exactly two carries the signal alone, see
   * `hasSilentSide`. Silence counts as mono, since there is nothing to keep apart. A source with a single
   * channel stays mono even when stereo is forced: the second channel would be a copy and double the
   * bitrate.
   */
  static resolve(channels: Float32Array[], mode: AudioChannelMode, thresholdDb: number): 1 | 2 {
    if (channels.length < 2 || mode === 'mono') return 1;
    if (mode === 'stereo') return 2;
    const [left, right] = channels;
    const levels = [AudioChannelCount.rms(left), AudioChannelCount.rms(right)] as const;
    const signal = Math.max(...levels);
    if (signal === 0) return 1;
    if (channels.length === 2 && AudioChannelCount.oneSilent(...levels, thresholdDb)) return 1;
    let sideSquares = 0;
    for (let i = 0; i < left.length; i++) {
      sideSquares += ((left[i] - right[i]) / 2) ** 2;
    }
    const side = Math.sqrt(sideSquares / left.length);
    return 20 * Math.log10(side / signal) <= thresholdDb ? 1 : 2;
  }

  /**
   * Whether one of exactly two channels carries the signal alone: the other is at least `thresholdDb`
   * below it, over the whole of the audio. Not where both carry something, nor where both are silent,
   * nor for any other number of channels -- a layout of more is mixed by Web Audio.
   *
   * A mono mix of such a pair adds the two channels rather than averaging them: the average of a signal
   * and silence is the signal at half its level, 6 dB quieter. Added, the signal keeps its level, and
   * what little the quiet channel carries -- a short sound in a long silence counts as silent over the
   * whole -- is kept as well.
   */
  static hasSilentSide(channels: Float32Array[], thresholdDb: number): boolean {
    return channels.length === 2 &&
      AudioChannelCount.oneSilent(AudioChannelCount.rms(channels[0]), AudioChannelCount.rms(channels[1]), thresholdDb);
  }

  private static oneSilent(left: number, right: number, thresholdDb: number): boolean {
    const louder = Math.max(left, right);
    return louder > 0 && 20 * Math.log10(Math.min(left, right) / louder) <= thresholdDb;
  }

  /** Zero for no samples at all, which `resolve` then takes for silence. */
  private static rms(samples: Float32Array): number {
    if (samples.length === 0) return 0;
    return Math.sqrt(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length);
  }
}
