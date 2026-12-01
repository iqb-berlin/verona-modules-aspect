import { MathKeyboardLettersTwicePipe } from './math-keyboard-letters-twice.pipe';

describe('MathKeyboardLettersTwicePipe (#1691)', () => {
  const pipe = new MathKeyboardLettersTwicePipe();

  it('should warn when the Latin and the German letters are both selected', () => {
    expect(pipe.transform(['math', 'latin', 'german'])).toBe(true);
  });

  it('should not warn for one layout of letters, or none', () => {
    expect(pipe.transform(['math', 'latin', 'greek'])).toBe(false);
    expect(pipe.transform(['math', 'german', 'greek'])).toBe(false);
    expect(pipe.transform(['math'])).toBe(false);
  });

  it('should not warn for a selection that disagrees', () => {
    expect(pipe.transform(null)).toBe(false);
  });
});
