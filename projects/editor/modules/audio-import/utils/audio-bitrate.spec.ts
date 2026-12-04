import { AudioQuality } from 'editor/modules/audio-import/models/audio-import';
import { AudioBitrate, AudioBitrateChoice, AudioSourceBitrate } from './audio-bitrate';

describe('AudioBitrate', () => {
  it('should work out the average bitrate of a file from its size and duration', () => {
    expect(AudioBitrate.ofFile(240000, 60)).toBe(32000);
  });

  describe('source', () => {
    it('should aim below the bitrate of the source', () => {
      expect(AudioBitrate.source(40000, 24000, 0.8)).toEqual({ bitrate: 32000, atMinimum: false });
    });

    it('should not go below the minimum, and say that the minimum decided', () => {
      expect(AudioBitrate.source(16000, 24000, 0.8)).toEqual({ bitrate: 24000, atMinimum: true });
    });

    /* The encoder rejects a bitrate that is not an integer, and an estimate rarely is one. */
    it('should round to whole bits per second', () => {
      expect(AudioBitrate.source(39595.48, 24000, 0.8).bitrate).toBe(31676);
    });
  });

  describe('choose', () => {
    const tiers = { standard: 64000, high: 96000 };
    const maximum = 256000;
    const at = (bitrate: number): AudioSourceBitrate => ({ bitrate, atMinimum: false });
    const choose = (requested: AudioQuality, source: AudioSourceBitrate | null): AudioBitrateChoice => AudioBitrate
      .choose(requested, tiers, maximum, source);

    /* Mono: what a source allowing 52, 64, 80, 96, 112 and 300 kbit/s, and none at all, offers. */
    ([
      ['only the source below the lower tier', at(52000), {
        source: 52000, standard: null, high: null, max: null
      }],
      ['the lower tier lying exactly on the source', at(64000), {
        source: null, standard: 64000, high: null, max: null
      }],
      ['only the lower tier between the tiers', at(80000), {
        source: null, standard: 64000, high: null, max: null
      }],
      ['both tiers but no maximum on the higher tier', at(96000), {
        source: null, standard: 64000, high: 96000, max: null
      }],
      ['the maximum at the source above the higher tier', at(112000), {
        source: null, standard: 64000, high: 96000, max: 112000
      }],
      ['the maximum at the ceiling above it', at(300000), {
        source: null, standard: 64000, high: 96000, max: 256000
      }],
      ['every tier and the ceiling without a source', null, {
        source: null, standard: 64000, high: 96000, max: 256000
      }]
    ] as const).forEach(([title, source, bitrates]) => {
      it(`should offer ${title}`, () => {
        expect(choose('standard', source).bitrates).toEqual(bitrates);
      });
    });

    it('should encode an open quality as requested', () => {
      expect(choose('high', at(112000))).toEqual(expect.objectContaining({ quality: 'high', bitrate: 96000 }));
      expect(choose('max', at(112000))).toEqual(expect.objectContaining({ quality: 'max', bitrate: 112000 }));
    });

    it('should let a quality that is not open give way to the highest open one below it', () => {
      expect(choose('high', at(80000))).toEqual(expect.objectContaining({ quality: 'standard', bitrate: 64000 }));
      expect(choose('max', at(80000))).toEqual(expect.objectContaining({ quality: 'standard', bitrate: 64000 }));
      expect(choose('standard', at(52000))).toEqual(expect.objectContaining({ quality: 'source', bitrate: 52000 }));
    });

    /* Mono after stereo, say: the source allows the lower tier again, and is offered no more. */
    it('should let the source give way to the lowest open quality where it is not offered', () => {
      expect(choose('source', at(80000))).toEqual(expect.objectContaining({ quality: 'standard', bitrate: 64000 }));
    });

    it('should carry the minimum through only when the source is encoded', () => {
      const minimum = { bitrate: 24000, atMinimum: true };

      expect(choose('standard', minimum).atMinimum).toBe(true);
      expect(AudioBitrate.choose('standard', { standard: 16000, high: 20000 }, maximum, minimum).atMinimum)
        .toBe(false);
    });
  });
});
