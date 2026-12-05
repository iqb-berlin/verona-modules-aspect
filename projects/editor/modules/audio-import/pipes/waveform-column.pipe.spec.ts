import { WaveformColumnPipe } from './waveform-column.pipe';

describe('WaveformColumnPipe', () => {
  const pipe = new WaveformColumnPipe();

  it('should scale the seconds to the columns the duration is spread over', () => {
    expect(pipe.transform(1, 5, 10)).toBe(2);
    expect(pipe.transform(5, 5, 10)).toBe(10);
  });

  it('should cover no columns for an audio without a duration', () => {
    expect(pipe.transform(1, 0, 10)).toBe(0);
  });
});
