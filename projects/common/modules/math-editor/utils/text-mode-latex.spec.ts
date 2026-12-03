import { TextModeLatex } from './text-mode-latex';

describe('TextModeLatex (#1762)', () => {
  describe('forReading', () => {
    it.each([
      ['in text', '\\text{a\\!b}', '\\text{a!b}'],
      ['at the start and the end of text', '\\text{\\!a\\!\\!}', '\\text{!a!!}'],
      ['in text after a formula', 'x^2\\text{ gleich\\!}', 'x^2\\text{ gleich!}'],
      ['in text inside a group of its own', '\\text{a{b\\!}c\\!}', '\\text{a{b!}c!}'],
      ['in text written with a space before its brace', '\\text {a\\!}', '\\text {a!}'],
      [
        'in each line of several',
        '\\displaylines{\\text{a\\!}\\\\ \\text{b\\!}}',
        '\\displaylines{\\text{a!}\\\\ \\text{b!}}'
      ]
    ])('should read \\! as ! %s', (_, latex, expected) => {
      expect(TextModeLatex.forReading(latex)).toBe(expected);
    });

    it.each([
      ['in a formula', '\\int^{b}_{a}\\!f\\,\\mathrm{d}x'],
      ['in a formula after text', '\\text{a}\\!x'],
      ['in the argument of another command', '\\frac{a\\!}{b}'],
      ['nor take a line break followed by ! for it', '\\displaylines{\\text{a}\\\\!}']
    ])('should keep \\! %s', (_, latex) => {
      expect(TextModeLatex.forReading(latex)).toBe(latex);
    });
  });

  describe('forWriting', () => {
    it.each([
      ['in text', '\\text{a!b}', '\\text{a\\!b}'],
      ['in text that holds one already', '\\text{a!b\\!c}', '\\text{a\\!b\\!c}'],
      ['in text inside a group of its own', '\\text{a{b!}}', '\\text{a{b\\!}}']
    ])('should write ! as \\! %s', (_, latex, expected) => {
      expect(TextModeLatex.forWriting(latex)).toBe(expected);
    });

    it.each([
      ['the factorial of a formula', '5!\\text{ a}'],
      ['the line break of \\displaylines before it', '\\displaylines{\\text{a}\\\\!}']
    ])('should keep %s', (_, latex) => {
      expect(TextModeLatex.forWriting(latex)).toBe(latex);
    });

    it('should give back what it read', () => {
      const stored = '\\displaylines{\\text{Toll\\!}\\\\ 3!\\text{ ist 6\\!}}';
      expect(TextModeLatex.forWriting(TextModeLatex.forReading(stored))).toBe(stored);
    });
  });
});
