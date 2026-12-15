import { MathFieldRowsHeightPipe } from './math-field-rows-height.pipe';

describe('MathFieldRowsHeightPipe', () => {
  const pipe = new MathFieldRowsHeightPipe();

  it('should give each row one and a half times the font size, on top of the frame (#1703)', () => {
    expect(pipe.transform(true, 20, 3)).toBe(32 + 3 * 30);
  });

  it('should grow with the font size', () => {
    expect(pipe.transform(true, 16, 3)).toBe(32 + 3 * 24);
  });

  it('should take the dynamic rows once they are counted, and the row count until then', () => {
    expect(pipe.transform(true, 20, 3, 7)).toBe(32 + 7 * 30);
    expect(pipe.transform(true, 20, 3, 0)).toBe(32 + 3 * 30);
    expect(pipe.transform(true, 20, 3, false)).toBe(32 + 3 * 30);
  });

  it('should give no height where none is to be shown', () => {
    expect(pipe.transform(false, 20, 3, 7)).toBeNull();
  });
});
