import { TextCharacter } from 'common/modules/math-editor/utils/mathlive-model';

/** One token of LaTeX, and whether it stands inside `\text{…}`. */
interface Token {
  token: string;
  inText: boolean;
}

/** A pair of quotation marks MathLive writes alike, see `TextModeLatex`: the single one, written as `mark`, and
    the double one, written as `mark` twice. `doubles` are the other ways a double one is read: from the
    value MathLive has read as it was set (`"` for `”`), or written by hand in the editor's LaTeX view. */
interface QuotePair {
  mark: string;
  single: string;
  double: string;
  doubles: string[];
}

/**
 * Keeps what is typed in text mode as it was typed when MathLive reads the value back: a `!` (#1762) and the
 * double quotation marks `”` and `“` (#1770). That happens whenever the value is set into a field again:
 * on the editor's canvas, as a preset in the player, in an answer resumed, after a move in the page.
 *
 * MathLive writes a character of text as the first entry for it in its table of text symbols, and reads a
 * command or a character of LaTeX back by looking it up again:
 *
 * - `!` is written as `\!`, which MathLive looks up among its LaTeX commands first, where it is the negative
 *   thin space: the `!` was gone. So `\!` inside `\text{…}` is read as `!` (`forReading`).
 * - `”` is written as `''`, and `“` as two backticks; reading, MathLive takes the two apart into `’’` and
 *   `‘‘`. So `''` in text is read as `”` and two backticks as `“`. The single marks `’` and `‘`, as an
 *   apostrophe, are written as one `'` and one backtick -- two of them in a row as the same `''` -- so where
 *   one stands directly before another of its kind, it is written as the character itself, which MathLive
 *   reads as it is (`forWriting`). Which of the two the field holds, the LaTeX MathLive writes no longer
 *   tells: `forWriting` takes the characters of the field's text from its model.
 *
 * A value MathLive has read, it writes as it read it, until something in the field changes; undo brings that
 * back. What goes out of the field writes each `!` in text as `\!`, each `”` as `''` and each `“` as two
 * backticks: the form values have always had, and coding schemes know. Only two single marks in a row are
 * written differently from before. A value stored before with `''` in text is read as `”` -- which is what
 * a typed `"` gave, and two apostrophes in a row gave the same.
 *
 * Only inside `\text{…}`, which is how MathLive writes text: a `\!` in a formula is the space it stands for,
 * as in the integral of the formula keyboard, a `!` there the factorial, and `''` two primes. Text in another
 * command, such as `\textbf{…}` or `\mbox{…}`, is left as it is: the field offers no styles, so such a command
 * reaches a value only written by hand in the editor's LaTeX view, where a `\!` is the space its author wrote.
 */
export class TextModeLatex {
  /** A command with its backslash -- a word, or one character such as `\!` or `\\` --, or one character. */
  private static readonly TOKEN = /\\(?:[a-zA-Z]+|[\s\S])|[\s\S]/g;

  private static readonly QUOTES: QuotePair[] = [
    {
      mark: "'", single: '’', double: '”', doubles: ['"', '”']
    },
    {
      mark: '`', single: '‘', double: '“', doubles: ['“']
    }
  ];

  /** The LaTeX for MathLive to read: in text, `\!` becomes `!`, `''` becomes `"` and two backticks `“`. */
  static forReading(latex: string): string {
    if (!/\\!|''|``/.test(latex)) return latex;
    const tokens = TextModeLatex.tokenize(latex);
    const read: string[] = [];
    for (let i = 0; i < tokens.length; i += 1) {
      const { token, inText } = tokens[i];
      const pair = TextModeLatex.QUOTES.find(quote => quote.mark === token);
      if (inText && pair && TextModeLatex.isTextToken(tokens[i + 1], pair.mark)) {
        read.push(pair.doubles[0]);
        i += 1;
      } else {
        read.push(inText && token === '\\!' ? '!' : token);
      }
    }
    return read.join('');
  }

  /**
   * The LaTeX as it goes out: in text, `!` becomes `\!`, `”` is written as `''`, `“` as two backticks, and
   * a single mark directly before another of its kind as the character itself.
   *
   * `textCharacters` are the characters of the field's text, from its model. Without them, or if they do not
   * match the LaTeX, the single marks stay as MathLive wrote them.
   */
  static forWriting(latex: string, textCharacters?: TextCharacter[]): string {
    const tokens = TextModeLatex.tokenize(latex);
    const quoted = (textCharacters && TextModeLatex.writeQuotes(tokens, textCharacters)) ??
      TextModeLatex.writeDoubleQuotes(tokens);
    return quoted.map(({ token, inText }) => (inText && token === '!' ? '\\!' : token)).join('');
  }

  /**
   * Whether two values differ in nothing but how they write quotation marks in text: as MathLive writes them,
   * as `forWriting` does, or as MathLive has read them.
   */
  static sameApartFromQuotes(latex: string, other: string): boolean {
    return TextModeLatex.writeMarks(latex) === TextModeLatex.writeMarks(other);
  }

  /**
   * The quotation marks of the text written after the field's characters, or `undefined` if the two do not
   * match. Each mark of the LaTeX is matched with the next quotation mark of the characters: a `”` takes a
   * `''`, a `"` or a `”`, a `’` takes a `'` or a `’`; the backtick and its marks alike. Also `undefined` if a
   * quotation mark stands where the model's order need not be the LaTeX's (`TextCharacter.inOrder`).
   */
  private static writeQuotes(tokens: Token[], textCharacters: TextCharacter[]): Token[] | undefined {
    const quoteCharacters = textCharacters.filter(({ character }) => TextModeLatex.QUOTES.some(pair => (
      character === pair.single || character === pair.double)));
    if (quoteCharacters.some(({ inOrder }) => !inOrder)) return undefined;
    const quotes = quoteCharacters.map(({ character }) => character);
    let next = 0;
    const written: { token: Token; single?: QuotePair }[] = [];
    for (let i = 0; i < tokens.length; i += 1) {
      const { token, inText } = tokens[i];
      const pair = inText ? TextModeLatex.QUOTES.find(quote => (
        token === quote.mark || token === quote.single || quote.doubles.includes(token))) : undefined;
      if (!pair) {
        written.push({ token: tokens[i] });
      } else {
        const quote = quotes[next];
        next += 1;
        if (quote === pair.double) {
          if (token === pair.mark) {
            if (!TextModeLatex.isTextToken(tokens[i + 1], pair.mark)) return undefined;
            i += 1;
          } else if (!pair.doubles.includes(token)) {
            return undefined;
          }
          written.push({ token: { token: pair.mark + pair.mark, inText } });
        } else if (quote === pair.single && (token === pair.mark || token === pair.single)) {
          written.push({ token: { token: pair.mark, inText }, single: pair });
        } else {
          return undefined;
        }
      }
    }
    if (next !== quotes.length) return undefined;
    return written.map(({ token, single }, i) => {
      const following = written[i + 1]?.token;
      const beforeMark = single && following?.inText && following.token.startsWith(single.mark);
      return beforeMark ? { token: single.single, inText: token.inText } : token;
    });
  }

  /** Without the field's characters: a double quotation mark written as `''` or two backticks, as MathLive
      writes it, so that a value read as it was set goes out as MathLive writes it after a change. */
  private static writeDoubleQuotes(tokens: Token[]): Token[] {
    return tokens.map(({ token, inText }) => {
      const pair = inText ? TextModeLatex.QUOTES.find(quote => quote.doubles.includes(token)) : undefined;
      return { token: pair ? pair.mark + pair.mark : token, inText };
    });
  }

  /** Every quotation mark in text written as MathLive writes it: a single one as its mark, a double one as its
      mark twice. */
  private static writeMarks(latex: string): string {
    return TextModeLatex.writeDoubleQuotes(TextModeLatex.tokenize(latex))
      .map(({ token, inText }) => {
        const pair = inText ? TextModeLatex.QUOTES.find(quote => quote.single === token) : undefined;
        return pair ? pair.mark : token;
      })
      .join('');
  }

  private static isTextToken(token: Token | undefined, text: string): boolean {
    return !!token && token.inText && token.token === text;
  }

  /** The tokens of `latex`, each marked whether it stands inside `\text{…}`. */
  private static tokenize(latex: string): Token[] {
    let depth = 0;
    // The depth of the brace that opened the text the reading is in, if any.
    let textDepth: number | undefined;
    let textCommandBefore = false;
    return (latex.match(TextModeLatex.TOKEN) ?? []).map(token => {
      if (token === '{') {
        depth += 1;
        if (textCommandBefore && textDepth === undefined) textDepth = depth;
      } else if (token === '}') {
        if (depth === textDepth) textDepth = undefined;
        depth -= 1;
      }
      // TeX skips the spaces between a command and its argument.
      if (!/^\s$/.test(token)) textCommandBefore = token === '\\text';
      // The braces of the text itself are not part of it.
      const inText = textDepth !== undefined && !(token === '{' && depth === textDepth);
      return { token, inText };
    });
  }
}
