/**
 * Keeps a `!` typed in text mode a `!` when MathLive reads its value back (#1762).
 *
 * MathLive writes a `!` typed in text mode as `\!`: its table of text symbols has that entry for the
 * character, and the first entry for a character is the one it writes. Reading, it looks a command up among
 * its LaTeX commands first, where `\!` is the negative thin space -- the `!` was gone as soon as the value
 * was set into a field again: on the editor's canvas, as a preset in the player, in an answer resumed, after
 * a move in the page. So `\!` inside `\text{…}` is read as `!` (`forReading`).
 *
 * A value MathLive has read, it writes as it read it, with `!`, until something in the field changes; undo
 * brings that back. What goes out of the field writes each `!` in text as `\!` (`forWriting`): the form values
 * have always had, and coding schemes know.
 *
 * Only inside `\text{…}`, which is how MathLive writes text: a `\!` in a formula is the space it stands for,
 * as in the integral of the formula keyboard, and a `!` there the factorial. Text in another command, such as
 * `\textbf{…}` or `\mbox{…}`, is left as it is: the field offers no styles, so such a command reaches a value
 * only written by hand in the editor's LaTeX view, where a `\!` is the space its author wrote.
 */
export class TextModeLatex {
  /** A command with its backslash -- a word, or one character such as `\!` or `\\` --, or one character. */
  private static readonly TOKEN = /\\(?:[a-zA-Z]+|[\s\S])|[\s\S]/g;

  /** The LaTeX for MathLive to read: `\!` in text becomes `!`. */
  static forReading(latex: string): string {
    if (!latex.includes('\\!')) return latex;
    return TextModeLatex.mapText(latex, token => (token === '\\!' ? '!' : token));
  }

  /** The LaTeX as it goes out: `!` in text becomes `\!`. */
  static forWriting(latex: string): string {
    if (!latex.includes('!')) return latex;
    return TextModeLatex.mapText(latex, token => (token === '!' ? '\\!' : token));
  }

  /** Hands every token inside `\text{…}` to `map`; the others stay as they are. */
  private static mapText(latex: string, map: (token: string) => string): string {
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
      return textDepth !== undefined ? map(token) : token;
    }).join('');
  }
}
