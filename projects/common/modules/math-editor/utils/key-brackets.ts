import { ModelAtom } from './mathlive-model';

/**
 * Tells the `\left…\right` brackets the formula keyboard inserts -- |x|, and the bracket of exp() and of log
 * with a base -- from brackets typed on a physical keyboard, which MathLive makes `\left…\right` brackets too
 * (its smart fences) and which stay as MathLive leaves them (#1715).
 *
 * They are told apart by what the keys insert: the |x| key sets its bars as `\vert`, a typed bar is `|`; the
 * keys for exp() and for log with a base set the bracket right after exp and after a log with a base, while
 * the bracket after a plain log is typed. A bracket typed right after exp or after a log with a base counts
 * as the key's; to get there, the key's own bracket has to be deleted first.
 */
export class KeyBrackets {
  /** Whether `delimiter`, a side of `bracket` (`leftDelim` or `rightDelim`), is one a key set. */
  static isKeyDelimiter(bracket: ModelAtom, delimiter: string | undefined): boolean {
    if (delimiter === '\\vert') return true;
    const before = bracket.leftSibling;
    return (delimiter === '(' || delimiter === ')') &&
      (before?.command === '\\exp' || (before?.command === '\\log' && before.subscript !== undefined));
  }
}
