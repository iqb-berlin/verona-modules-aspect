import { Base64SizePipe } from './base64-size.pipe';

describe('Base64SizePipe', () => {
  const pipe = new Base64SizePipe();

  it('should take four characters for every three bytes', () => {
    expect(pipe.transform(0)).toBe(0);
    expect(pipe.transform(3)).toBe(4);
    expect(pipe.transform(300000)).toBe(400000);
  });

  it('should pad a group that is not full to four characters', () => {
    expect(pipe.transform(1)).toBe(4);
    expect(pipe.transform(4)).toBe(8);
  });
});
