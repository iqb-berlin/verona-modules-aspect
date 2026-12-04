import { DataUrl } from './data-url';

describe('DataUrl', () => {
  it('should give the bytes of the payload, the high ones included', () => {
    const bytes = new Uint8Array(DataUrl.bytes(`data:audio/webm;base64,${btoa('\x00\x01\x7f\x80\xff')}`));

    expect(Array.from(bytes)).toEqual([0x00, 0x01, 0x7f, 0x80, 0xff]);
  });

  it('should read a data URL without a media type', () => {
    expect(Array.from(new Uint8Array(DataUrl.bytes('data:;base64,AAE=')))).toEqual([0, 1]);
  });

  it('should refuse what is not a base64 data URL', () => {
    expect(() => DataUrl.bytes('data:text/plain,abc')).toThrow();
    expect(() => DataUrl.bytes('AAE=')).toThrow();
    expect(() => DataUrl.bytes('data:audio/webm;base64,%%%')).toThrow();
  });
});
