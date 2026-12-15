import { ModelAtom } from './mathlive-model';

/**
 * Tells the `\left…\right` brackets the formula keyboard inserts -- |x|, and the bracket of exp() and of log
 * -- from brackets typed on a physical keyboard, which MathLive makes `\left…\right` brackets too (its smart
 * fences) and which stay as MathLive leaves them (#1715).
 *
 * They are told apart by what the keys insert: the |x| key sets its bars as `\vert`, a typed bar is `|`; the
 * keys for exp() and for log with a base set the bracket right after exp and after log. Every bracket right
 * after log counts as the key's, whatever is left of the log's base and exponent: once both were deleted
 * (#1800), the log with the bracket of its key is `\log\left(8\right)`, as is a plain log with a typed
 * bracket. So a bracket typed right after log counts as the key's, as one typed right after exp always did.
 */
export class KeyBrackets {
  /** Whether `delimiter`, a side of `bracket` (`leftDelim` or `rightDelim`), is one a key set. */
  static isKeyDelimiter(bracket: ModelAtom, delimiter: string | undefined): boolean {
    if (delimiter === '\\vert') return true;
    const before = bracket.leftSibling;
    return (delimiter === '(' || delimiter === ')') &&
      (before?.command === '\\exp' || before?.command === '\\log');
  }
}
