import { KbpsPipe } from './kbps.pipe';

describe('KbpsPipe', () => {
  const pipe = new KbpsPipe();

  it('should show the bitrate in whole kilobits per second', () => {
    expect(pipe.transform(64000)).toBe('64 kbit/s');
  });

  /* The bitrate of a source is an estimate from its size and duration, so it rarely is a round number. */
  it('should round to the nearest kilobit', () => {
    expect(pipe.transform(31667)).toBe('32 kbit/s');
    expect(pipe.transform(31400)).toBe('31 kbit/s');
  });
});
