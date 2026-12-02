import { AudioBitrate, AudioOriginalBitrate } from './audio-bitrate';

describe('AudioBitrate', () => {
  it('should work out the average bitrate of a file from its size and duration', () => {
    expect(AudioBitrate.ofFile(240000, 60)).toBe(32000);
  });

  describe('original', () => {
    const original = (source: number) => AudioBitrate.original(source, 24000, 128000, 0.8);

    it('should aim below the bitrate of the source', () => {
      expect(original(40000)).toEqual({ bitrate: 32000, atMinimum: false });
    });

    it('should not go below the minimum, and say that the minimum decided', () => {
      expect(original(16000)).toEqual({ bitrate: 24000, atMinimum: true });
    });

    it('should take a source up to the maximum, and none above it', () => {
      expect(original(160000)).toEqual({ bitrate: 128000, atMinimum: false });
      expect(original(160001)).toBeNull();
    });

    /* The encoder rejects a bitrate that is not an integer, and an estimate rarely is one. */
    it('should round to whole bits per second', () => {
      expect(original(39595.48)?.bitrate).toBe(31676);
    });
  });

  describe('choose', () => {
    const tiers = { standard: 64000, high: 96000 };
    const at = (bitrate: number): AudioOriginalBitrate => ({ bitrate, atMinimum: false });

    /* The table of the import dialog, mono: which qualities a source of 65, 100, 140, 320 kbit/s opens. */
    ([
      ['only the original below the lower tier', at(52000), { standard: false, high: false, original: true }],
      ['the lower tier and the original between the tiers', at(80000),
        { standard: true, high: false, original: true }],
      ['all three above the higher tier', at(112000), { standard: true, high: true, original: true }],
      ['only the tiers without an original', null, { standard: true, high: true, original: false }]
    ] as const).forEach(([title, original, available]) => {
      it(`should open ${title}`, () => {
        expect(AudioBitrate.choose('standard', tiers, original).available).toEqual(available);
      });
    });

    it('should encode an open quality as requested', () => {
      expect(AudioBitrate.choose('high', tiers, at(112000))).toEqual(expect.objectContaining({
        quality: 'high', bitrate: 96000
      }));
      expect(AudioBitrate.choose('original', tiers, at(112000))).toEqual(expect.objectContaining({
        quality: 'original', bitrate: 112000
      }));
    });

    it('should not open a tier that lies exactly on the original', () => {
      expect(AudioBitrate.choose('standard', tiers, at(64000)).available.standard).toBe(false);
    });

    it('should let a tier above the original give way to the original', () => {
      expect(AudioBitrate.choose('standard', tiers, at(52000))).toEqual(expect.objectContaining({
        quality: 'original', bitrate: 52000
      }));
      expect(AudioBitrate.choose('high', tiers, at(80000))).toEqual(expect.objectContaining({
        quality: 'original', bitrate: 80000
      }));
    });

    it('should let a requested original give way to the higher tier where there is none', () => {
      expect(AudioBitrate.choose('original', tiers, null)).toEqual(expect.objectContaining({
        quality: 'high', bitrate: 96000
      }));
    });

    it('should carry the minimum through only when the original is encoded', () => {
      const minimum = { bitrate: 24000, atMinimum: true };

      expect(AudioBitrate.choose('standard', tiers, minimum).atMinimum).toBe(true);
      expect(AudioBitrate.choose('standard', { standard: 16000, high: 20000 }, minimum).atMinimum).toBe(false);
    });
  });
});
