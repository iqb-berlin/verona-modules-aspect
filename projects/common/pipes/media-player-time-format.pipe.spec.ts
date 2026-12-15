import { MediaPlayerTimeFormatPipe } from './media-player-time-format.pipe';

describe('MediaPlayerTimeFormatPipe', () => {
  let pipe: MediaPlayerTimeFormatPipe;

  beforeEach(() => {
    pipe = new MediaPlayerTimeFormatPipe();
  });

  it('should format zero as 00:00', () => {
    expect(pipe.transform(0)).toBe('00:00');
  });

  it('should default to 00:00 when no value is given', () => {
    expect(pipe.transform()).toBe('00:00');
  });

  it('should format seconds as minutes and seconds', () => {
    expect(pipe.transform(90)).toBe('01:30');
    expect(pipe.transform(15)).toBe('00:15');
  });

  it('should pad minutes and seconds with leading zeros', () => {
    expect(pipe.transform(543)).toBe('09:03');
  });

  it('should drop the fraction of a second', () => {
    expect(pipe.transform(779.94)).toBe('12:59');
  });

  it('should show whole-second lengths over a minute in full (#1834)', () => {
    expect(pipe.transform(61)).toBe('01:01');
    expect(pipe.transform(121)).toBe('02:01');
    expect(pipe.transform(3599)).toBe('59:59');
  });
});
