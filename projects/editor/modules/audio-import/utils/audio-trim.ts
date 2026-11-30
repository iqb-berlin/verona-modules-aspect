import { AudioTrimRange } from 'editor/modules/audio-import/models/audio-import';

/** Where an audio signal is cut, and which ranges the import dialog lets an author set. */
export abstract class AudioTrim {
  /**
   * The samples from `start` to `end`, both in seconds, as a half-open index range into a signal of
   * `length` samples. The times are rounded to the nearest sample and kept within the signal, and an
   * `end` before `start` gives an empty range.
   *
   * Indices rather than the samples themselves, so the caller can tell a range that keeps everything
   * and cut without a copy of its own.
   */
  static samples(length: number, sampleRate: number, start: number, end: number): { from: number; to: number } {
    const from = AudioTrim.clamp(Math.round(start * sampleRate), 0, length);
    const to = AudioTrim.clamp(Math.round(end * sampleRate), from, length);
    return { from, to };
  }

  /**
   * The range with its end on the very end of the audio if it is less than one `step` away. A slider
   * only takes values on its step grid, and the duration of an audio rarely lies on it: once its end
   * thumb has moved, dragging it all the way back would otherwise cut off the last few milliseconds.
   */
  static withEndSnapped(range: AudioTrimRange, duration: number, step: number): AudioTrimRange {
    return duration - range.end < step ? { start: range.start, end: duration } : { ...range };
  }

  /**
   * The range with at least `minLength` seconds between start and end, or the whole audio if it is
   * shorter than that. The end that was `moved` gives way, so the other one stays where the author
   * left it -- unless the moved one would leave the audio, then the other one moves instead.
   */
  static withMinimumLength(range: AudioTrimRange, moved: 'start' | 'end', duration: number,
                           minLength: number): AudioTrimRange {
    const length = Math.min(minLength, duration);
    if (range.end - range.start >= length) return { ...range };
    if (moved === 'start') {
      const start = range.end - length;
      return start > 0 ? { start, end: range.end } : { start: 0, end: length };
    }
    const end = range.start + length;
    return end < duration ? { start: range.start, end } : { start: duration - length, end: duration };
  }

  private static clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
  }
}
