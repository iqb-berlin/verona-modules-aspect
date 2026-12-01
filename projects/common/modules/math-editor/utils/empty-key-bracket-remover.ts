import { MathfieldElement } from 'mathlive';
import { KeyBrackets } from './key-brackets';
import { MathliveModel, Model, ModelAtom } from './mathlive-model';

/**
 * Deletes an empty bracket of the formula keyboard -- |x|, the bracket of exp() and of log with a base -- on
 * a deletion inside it, so that no single bar or bracket is left that cannot be deleted (#1715).
 *
 * MathLive takes a `\left…\right` bracket one side per deletion. Inside an empty bracket, Backspace takes the
 * left side and leaves the right one (`\left.\right\vert`); every further Backspace takes the left side
 * again, which is gone already, and changes nothing. Delete does the same with the right side. A bracket
 * emptied by deleting its content gets its box back (`EmptyBoxRestorer`), but one whose left side went first
 * does not: |x| key, a character, ←, Backspace leaves the character with the right bar, and deleting the
 * character leaves the bar. So does an empty |x| saved before #1715. From outside, MathLive deletes a
 * bracket that lost a side as a whole; this lets it do so: the caret goes to the side the deletion has taken,
 * and the deletion is repeated there. MathLive then puts the caret where the bracket was.
 *
 * Only a bracket that was empty before the deletion: the deletion that empties it leaves the side standing,
 * one visible thing per deletion. Only the brackets of keys, told by the side that is left (`KeyBrackets`):
 * brackets and bars typed on a physical keyboard stay as MathLive leaves them, as before #1715.
 */
export class EmptyKeyBracketRemover {
  /**
   * The empty key bracket the caret is in, if any; noted before a deletion, it is what `remove` deletes after
   * it. Opaque to the caller: an atom of MathLive's model.
   */
  static emptyKeyBracketAt(field: MathfieldElement): object | undefined {
    const model = MathliveModel.of(field);
    return model && EmptyKeyBracketRemover.emptyKeyBracketAtCaret(field, model);
  }

  /**
   * Deletes `bracket`, noted by `emptyKeyBracketAt` before a deletion in this direction, from the side that
   * deletion has taken -- if the caret is still in it. MathLive deletes a bracket that had lost the other
   * side as a whole itself, and the caret then is in the bracket around it, which is not to be touched.
   */
  static remove(field: MathfieldElement, bracket: object, forward: boolean): void {
    const model = MathliveModel.of(field);
    const current = model && EmptyKeyBracketRemover.emptyKeyBracketAtCaret(field, model);
    if (!model || current !== bracket || !current.leftSibling) return;
    if (forward) {
      field.position = model.offsetOf(current.leftSibling);
      field.executeCommand('deleteForward');
    } else {
      field.position = model.offsetOf(current);
      field.executeCommand('deleteBackward');
    }
  }

  private static emptyKeyBracketAtCaret(field: MathfieldElement, model: Model): ModelAtom | undefined {
    if (!field.selectionIsCollapsed) return undefined;
    // The atom before the caret; in an empty part, that is the part's invisible first atom
    const atom = model.at(model.position);
    const bracket = atom?.parent;
    if (atom?.type !== 'first' || bracket?.type !== 'leftright' || !bracket.hasEmptyBranch('body')) return undefined;
    const isKeys = KeyBrackets.isKeyDelimiter(bracket, bracket.leftDelim) ||
      KeyBrackets.isKeyDelimiter(bracket, bracket.rightDelim);
    return isKeys ? bracket : undefined;
  }
}
