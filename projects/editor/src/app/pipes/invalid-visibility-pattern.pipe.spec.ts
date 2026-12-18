import { InvalidVisibilityPatternPipe } from './invalid-visibility-pattern.pipe';

describe('InvalidVisibilityPatternPipe', () => {
  const pipe = new InvalidVisibilityPatternPipe();

  it('should find a pattern the player cannot build a regular expression from (#1927)', () => {
    expect(pipe.transform('[', 'pattern')).toBe(true);
    expect(pipe.transform('(ja|nein', 'pattern')).toBe(true);
  });

  it('should accept a pattern that is a regular expression, the empty one too', () => {
    expect(pipe.transform('(ja|nein)', 'pattern')).toBe(false);
    expect(pipe.transform('', 'pattern')).toBe(false);
  });

  /* The player adds `^` and `$`: `a\` alone is no regular expression, `^a\$` is one, matching "a$". */
  it('should check the pattern the way the player builds it', () => {
    expect(pipe.transform('a\\', 'pattern')).toBe(false);
  });

  it('should leave the value of another operator alone', () => {
    expect(pipe.transform('[', 'contains')).toBe(false);
  });
});
