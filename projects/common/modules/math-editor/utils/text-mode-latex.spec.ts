import { TextCharacter } from './mathlive-model';
import { TextModeLatex } from './text-mode-latex';

/** The characters of a field's text, each in the order its LaTeX is written. */
const inOrder = (...characters: string[]): TextCharacter[] => characters.map(character => (
  { character, inOrder: true }));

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

  /* MathLive writes `”` as `''` and `“` as two backticks, and reads them back as two `’` and two `‘`; it
     writes two `’` in a row as `''` too. */
  describe('quotation marks in text (#1770)', () => {
    describe('forReading', () => {
      it.each([
        ["'' as \"", "\\text{a''b}", '\\text{a"b}'],
        ['two backticks as “', '\\text{a``b}', '\\text{a“b}'],
        ["the first two of three '", "\\text{'''}", "\\text{\"'}"],
        ["'' and two backticks in one text", "\\text{``a''}", '\\text{“a"}']
      ])('should read %s', (_, latex, expected) => {
        expect(TextModeLatex.forReading(latex)).toBe(expected);
      });

      it.each([
        ["'' of a formula, two primes", "f''(x)\\text{a}"],
        ["' at the end of text and ' after it", "\\text{a'}'"],
        ["a ’ before a ', two single marks", "\\text{a’'b}"],
        ['a single backtick', '\\text{`a}']
      ])('should keep %s', (_, latex) => {
        expect(TextModeLatex.forReading(latex)).toBe(latex);
      });
    });

    describe('forWriting', () => {
      it.each([
        ["” as ''", "\\text{a''b}", inOrder('a', '”', 'b'), "\\text{a''b}"],
        ['“ as two backticks', '\\text{a``b}', inOrder('a', '“', 'b'), '\\text{a``b}'],
        ['two ’ apart from ”', "\\text{a''b}", inOrder('a', '’', '’', 'b'), "\\text{a’'b}"],
        ['two ‘ apart from “', '\\text{a``b}', inOrder('a', '‘', '‘', 'b'), '\\text{a‘`b}'],
        ['three ’', "\\text{'''}", inOrder('’', '’', '’'), "\\text{’’'}"],
        ['’ before ”', "\\text{'''}", inOrder('’', '”'), "\\text{’''}"],
        ['” before ’', "\\text{'''}", inOrder('”', '’'), "\\text{'''}"],
        ["a single ’ as '", "\\text{don't}", inOrder('d', 'o', 'n', '’', 't'), "\\text{don't}"],
        ['the ” of a value MathLive read as "', '\\text{a"b}', inOrder('a', '”', 'b'), "\\text{a''b}"],
        ['the ’ of a value MathLive read as ’', "\\text{a'’b}", inOrder('a', '’', '’', 'b'), "\\text{a’'b}"],
        ["two primes of a formula as ''", "f''\\text{a''}", inOrder('a', '”'), "f''\\text{a''}"],
        ["each line's text", "\\displaylines{\\text{''}\\\\ \\text{''}}", inOrder('’', '’', '”'),
          "\\displaylines{\\text{’'}\\\\ \\text{''}}"]
      ])('should write %s', (_, latex, characters, expected) => {
        expect(TextModeLatex.forWriting(latex, characters)).toBe(expected);
      });

      it.each([
        ['without them', undefined],
        ['with a quotation mark out of order', [
          { character: 'a', inOrder: true }, { character: '’', inOrder: true },
          { character: '’', inOrder: false }, { character: 'b', inOrder: true }
        ]],
        ['with fewer quotation marks than the LaTeX', inOrder('a', 'b')],
        ['with more quotation marks than the LaTeX', inOrder('a', '’', '’', '’', 'b')],
        ['with other quotation marks than the LaTeX', inOrder('a', '“', 'b')]
      ])("should keep '' as MathLive wrote it given the field's characters %s", (_, characters) => {
        expect(TextModeLatex.forWriting("\\text{a''b}", characters)).toBe("\\text{a''b}");
      });

      // As a value read as it was set goes out before anything changes in the field.
      it("should write a \" in text as '' without the field's characters", () => {
        expect(TextModeLatex.forWriting('\\text{a"b}')).toBe("\\text{a''b}");
      });

      it.each([
        ['”', "\\text{a''b}", inOrder('a', '”', 'b')],
        ['“', '\\text{a``b}', inOrder('a', '“', 'b')],
        ['two ’', "\\text{a’'b}", inOrder('a', '’', '’', 'b')],
        ['two ‘', '\\text{a‘`b}', inOrder('a', '‘', '‘', 'b')]
      ])('should give back the stored value of %s it read', (_, stored, characters) => {
        expect(TextModeLatex.forWriting(TextModeLatex.forReading(stored), characters)).toBe(stored);
      });
    });

    describe('sameApartFromQuotes', () => {
      it.each([
        ["” as '' and as \"", "\\text{a''b}", '\\text{a"b}'],
        ["two ’ as '' and as ’'", "\\text{a''b}", "\\text{a’'b}"],
        ['“ as two backticks and as “', '\\text{a``b}', '\\text{a“b}']
      ])('should take values as the same that write %s', (_, latex, other) => {
        expect(TextModeLatex.sameApartFromQuotes(latex, other)).toBe(true);
      });

      it.each([
        ['in their text', "\\text{a''b}", "\\text{a''c}"],
        ['in the mode of their text', '\\text{ab}', 'ab'],
        ["in a formula's primes", "f''", "f’'"]
      ])('should take values as different that differ %s', (_, latex, other) => {
        expect(TextModeLatex.sameApartFromQuotes(latex, other)).toBe(false);
      });
    });
  });
});
