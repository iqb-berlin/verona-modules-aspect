import { AudioBitrate } from './audio-bitrate';

describe('AudioBitrate', () => {
  it('should work out the average bitrate of a file from its size and duration', () => {
    expect(AudioBitrate.ofFile(240000, 60)).toBe(32000);
  });

  describe('target', () => {
    const target = (source: number) => AudioBitrate.target(64000, source, 24000, 0.8);

    it('should keep the tier for a source that is wide enough', () => {
      expect(target(768000)).toEqual({ bitrate: 64000, limit: 'tier' });
      expect(target(80000)).toEqual({ bitrate: 64000, limit: 'tier' });
    });

    it('should aim below the bitrate of a source below the tier', () => {
      expect(target(40000)).toEqual({ bitrate: 32000, limit: 'source' });
    });

    it('should not go below the minimum, and say that the minimum decided', () => {
      expect(target(16000)).toEqual({ bitrate: 24000, limit: 'minimum' });
      expect(target(28000)).toEqual({ bitrate: 24000, limit: 'minimum' });
    });

    /* The encoder rejects a bitrate that is not an integer, and an estimate rarely is one. */
    it('should round to whole bits per second', () => {
      expect(target(39595.48).bitrate).toBe(31676);
    });
  });
});
