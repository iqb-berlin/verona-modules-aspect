import { AudioQuality, EncodedAudio } from 'editor/modules/audio-import/models/audio-import';
import { QualityStopsPipe } from './quality-stops.pipe';

describe('QualityStopsPipe', () => {
  const pipe = new QualityStopsPipe();
  const encoded = (bitrates: Record<AudioQuality, number | null>): EncodedAudio => ({
    content: 'data:audio/webm;base64,AAAA',
    channelCount: 1,
    quality: 'standard',
    bitrates,
    bitrate: 64000,
    bitrateAtMinimum: false
  });

  it('should open every tier and leave the source out before the first result', () => {
    expect(pipe.transform(null)).toEqual({
      qualities: ['standard', 'high', 'max'], open: 3, min: 1, max: 3
    });
  });

  it('should put the source first where it is offered, as the only open stop', () => {
    expect(pipe.transform(encoded({
      source: 52000, standard: null, high: null, max: null
    }))).toEqual({
      qualities: ['source', 'standard', 'high', 'max'], open: 1, min: 0, max: 0
    });
  });

  it('should end the open stops at the first one above the source', () => {
    expect(pipe.transform(encoded({
      source: null, standard: 64000, high: null, max: null
    }))).toEqual({
      qualities: ['standard', 'high', 'max'], open: 1, min: 1, max: 1
    });
    expect(pipe.transform(encoded({
      source: null, standard: 64000, high: 96000, max: null
    }))).toEqual({
      qualities: ['standard', 'high', 'max'], open: 2, min: 1, max: 2
    });
  });

  it('should open every tier where the source allows the maximum', () => {
    expect(pipe.transform(encoded({
      source: null, standard: 64000, high: 96000, max: 112000
    }))).toEqual({
      qualities: ['standard', 'high', 'max'], open: 3, min: 1, max: 3
    });
  });
});
