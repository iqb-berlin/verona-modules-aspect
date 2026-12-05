import { AudioTrim } from './audio-trim';

describe('AudioTrim', () => {
  describe('samples', () => {
    it('should give the samples from the start up to the end', () => {
      expect(AudioTrim.samples(10, 10, 0.2, 0.5)).toEqual({ from: 2, to: 5 });
    });

    it('should round the times to the nearest sample', () => {
      expect(AudioTrim.samples(10, 10, 0.16, 0.54)).toEqual({ from: 2, to: 5 });
    });

    it('should keep the times within the signal', () => {
      expect(AudioTrim.samples(5, 10, -1, 9)).toEqual({ from: 0, to: 5 });
    });

    it('should give an empty range for an end before the start', () => {
      expect(AudioTrim.samples(10, 10, 0.5, 0.2)).toEqual({ from: 5, to: 5 });
    });

    /* What the dialog starts with: the decoded duration, which is the length over the sample rate. */
    it('should cover the whole signal for its own duration', () => {
      expect(AudioTrim.samples(169161, 48000, 0, 169161 / 48000)).toEqual({ from: 0, to: 169161 });
    });
  });

  describe('withEndSnapped', () => {
    it('should put an end less than one step before the end of the audio on it', () => {
      expect(AudioTrim.withEndSnapped({ start: 1, end: 3.52 }, 3.52417, 0.01)).toEqual({ start: 1, end: 3.52417 });
    });

    it('should leave an end one step or more before the end of the audio where it is', () => {
      expect(AudioTrim.withEndSnapped({ start: 1, end: 3.5 }, 3.52417, 0.01)).toEqual({ start: 1, end: 3.5 });
    });
  });

  describe('withMinimumLength', () => {
    const keep = (start: number, end: number, moved: 'start' | 'end', duration: number = 10) => AudioTrim
      .withMinimumLength({ start, end }, moved, duration, 0.1);

    it('should leave a range that is long enough as it is', () => {
      expect(keep(2, 7, 'start')).toEqual({ start: 2, end: 7 });
    });

    it('should pull a start that came too close back from the end', () => {
      const range = keep(4.95, 5, 'start');

      expect(range.start).toBeCloseTo(4.9);
      expect(range.end).toBe(5);
    });

    it('should push an end that came too close away from the start', () => {
      const range = keep(5, 5.05, 'end');

      expect(range.start).toBe(5);
      expect(range.end).toBeCloseTo(5.1);
    });

    it('should move the end instead when the start cannot give way', () => {
      expect(keep(0, 0.05, 'start')).toEqual({ start: 0, end: 0.1 });
    });

    it('should move the start instead when the end cannot give way', () => {
      const range = keep(9.95, 10, 'end');

      expect(range.start).toBeCloseTo(9.9);
      expect(range.end).toBe(10);
    });

    it('should keep the whole of an audio shorter than the minimum', () => {
      expect(keep(0.02, 0.02, 'end', 0.05)).toEqual({ start: 0, end: 0.05 });
    });
  });
});
