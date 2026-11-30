import { TrimTimePipe } from './trim-time.pipe';

describe('TrimTimePipe', () => {
  const pipe = new TrimTimePipe();

  it('should show minutes, padded seconds and tenths', () => {
    expect(pipe.transform(0)).toBe('0:00,0');
    expect(pipe.transform(65.3)).toBe('1:05,3');
  });

  it('should round to the nearest tenth', () => {
    expect(pipe.transform(2.04)).toBe('0:02,0');
    expect(pipe.transform(2.06)).toBe('0:02,1');
  });

  it('should carry a rounding at the end of a minute into the minutes', () => {
    expect(pipe.transform(59.96)).toBe('1:00,0');
  });
});
