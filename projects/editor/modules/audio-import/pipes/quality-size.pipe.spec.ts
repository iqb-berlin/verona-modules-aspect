import { EncodedAudio } from 'editor/modules/audio-import/models/audio-import';
import { QualitySizePipe } from './quality-size.pipe';

describe('QualitySizePipe', () => {
  const pipe = new QualitySizePipe();
  const encoded: EncodedAudio = {
    content: 'A'.repeat(64000),
    channelCount: 1,
    quality: 'standard',
    bitrates: {
      source: null, standard: 64000, high: 96000, max: 112000
    },
    bitrate: 64000,
    bitrateAtMinimum: false
  };

  it('should give the size of the result at the bitrate it was encoded with', () => {
    expect(pipe.transform(encoded, 64000)).toBe(64000);
  });

  it('should scale the size of the result by the ratio of the bitrates', () => {
    expect(pipe.transform(encoded, 96000)).toBe(96000);
    expect(pipe.transform(encoded, 52000)).toBe(52000);
  });

  it('should round to whole characters', () => {
    expect(pipe.transform({ ...encoded, content: 'A'.repeat(1000) }, 100000)).toBe(1563);
  });
});
