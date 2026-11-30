import { AudioWaveform } from './audio-waveform';

describe('AudioWaveform', () => {
  it('should take the loudest sample of each stretch, scaled to the loudest column', () => {
    const signal = Float32Array.from([0.1, 0.2, 0.4, 0.1, 0, 0.2]);

    expect(AudioWaveform.peaks([signal], 3)).toEqual([0.5, 1, 0.5]);
  });

  it('should count a negative sample by its size', () => {
    const signal = Float32Array.from([0.1, -0.4, 0.2, 0.2]);

    expect(AudioWaveform.peaks([signal], 2)).toEqual([1, 0.5]);
  });

  it('should take the louder channel', () => {
    const left = Float32Array.from([0.4, 0, 0, 0]);
    const right = Float32Array.from([0, 0, 0, 0.2]);

    expect(AudioWaveform.peaks([left, right], 2)).toEqual([1, 0.5]);
  });

  it('should give the samples left over to the last columns', () => {
    const signal = Float32Array.from([0, 0, 0, 0, 1]);

    expect(AudioWaveform.peaks([signal], 2)).toEqual([0, 1]);
  });

  it('should leave a silent signal at zero', () => {
    expect(AudioWaveform.peaks([new Float32Array(100)], 4)).toEqual([0, 0, 0, 0]);
  });

  it('should stretch the samples of a signal shorter than the columns over all of them', () => {
    const signal = Float32Array.from([0.5, 1]);

    expect(AudioWaveform.peaks([signal], 4)).toEqual([0.5, 0.5, 1, 1]);
  });

  it('should answer an empty signal with zeros', () => {
    expect(AudioWaveform.peaks([new Float32Array(0)], 3)).toEqual([0, 0, 0]);
    expect(AudioWaveform.peaks([], 3)).toEqual([0, 0, 0]);
  });
});
