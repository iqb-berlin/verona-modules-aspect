import { AudioChannelCount } from './audio-channel-count';

describe('AudioChannelCount', () => {
  const sine = (length: number, phase: number = 0): Float32Array => Float32Array.from(
    { length }, (_, i) => 0.5 * Math.sin(i / 10 + phase)
  );

  /* The left channel with a difference added on top whose RMS is `levelDb` below the left channel. */
  const withDifference = (left: Float32Array, levelDb: number): Float32Array => {
    const offset = 0.5 * Math.SQRT1_2 * 10 ** (levelDb / 20);
    return left.map((sample, i) => sample + (i % 2 === 0 ? offset : -offset));
  };

  it('should take two identical channels for mono', () => {
    const left = sine(4800);

    expect(AudioChannelCount.resolve([left, left.slice()], 'auto', -40)).toBe(1);
  });

  it('should take channels that differ far below the threshold for mono', () => {
    const left = sine(4800);

    expect(AudioChannelCount.resolve([left, withDifference(left, -70)], 'auto', -40)).toBe(1);
  });

  it('should keep channels that differ above the threshold as stereo', () => {
    const left = sine(4800);

    expect(AudioChannelCount.resolve([left, withDifference(left, -10)], 'auto', -40)).toBe(2);
  });

  /* Stereo would put it on one ear of someone wearing headphones. */
  it('should take a signal on one side only for mono, on either side', () => {
    expect(AudioChannelCount.resolve([sine(4800), new Float32Array(4800)], 'auto', -40)).toBe(1);
    expect(AudioChannelCount.resolve([new Float32Array(4800), sine(4800)], 'auto', -40)).toBe(1);
  });

  it('should keep a quiet second channel with a signal of its own as stereo', () => {
    const quiet = sine(4800, 1).map(sample => sample * 10 ** (-30 / 20));

    expect(AudioChannelCount.resolve([sine(4800), quiet], 'auto', -40)).toBe(2);
  });

  describe('hasSilentSide', () => {
    it('should find a silent side on either side', () => {
      expect(AudioChannelCount.hasSilentSide([sine(4800), new Float32Array(4800)], -40)).toBe(true);
      expect(AudioChannelCount.hasSilentSide([new Float32Array(4800), sine(4800)], -40)).toBe(true);
    });

    it('should count a channel far below the other as silent, and one above the threshold as not', () => {
      const scaled = (levelDb: number): Float32Array => sine(4800, 1).map(sample => sample * 10 ** (levelDb / 20));

      expect(AudioChannelCount.hasSilentSide([sine(4800), scaled(-50)], -40)).toBe(true);
      expect(AudioChannelCount.hasSilentSide([sine(4800), scaled(-30)], -40)).toBe(false);
    });

    it('should find none in silence, and none among more than two channels', () => {
      expect(AudioChannelCount.hasSilentSide([new Float32Array(4800), new Float32Array(4800)], -40)).toBe(false);
      expect(AudioChannelCount.hasSilentSide([sine(4800), new Float32Array(4800), new Float32Array(4800)], -40))
        .toBe(false);
    });
  });

  it('should take silence for mono', () => {
    expect(AudioChannelCount.resolve([new Float32Array(4800), new Float32Array(4800)], 'auto', -40)).toBe(1);
  });

  it('should take empty channels for mono', () => {
    expect(AudioChannelCount.resolve([new Float32Array(0), new Float32Array(0)], 'auto', -40)).toBe(1);
  });

  it('should follow a forced mono even for real stereo', () => {
    expect(AudioChannelCount.resolve([sine(4800), sine(4800, 1)], 'mono', -40)).toBe(1);
  });

  it('should follow a forced stereo even for identical channels', () => {
    const left = sine(4800);

    expect(AudioChannelCount.resolve([left, left.slice()], 'stereo', -40)).toBe(2);
  });

  it('should keep a single channel mono even when stereo is forced', () => {
    expect(AudioChannelCount.resolve([sine(4800)], 'stereo', -40)).toBe(1);
  });
});
