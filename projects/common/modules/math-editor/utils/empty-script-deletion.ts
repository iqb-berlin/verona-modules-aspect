import { MathfieldElement } from 'mathlive';
import { MathliveModel, Model, ModelAtom } from './mathlive-model';

/**
 * Takes the empty exponent of a function such as sin, ln or log, or the empty limit of lim, out of the
 * function on a Backspace, and leaves the caret behind the function (#1782); with the other script left,
 * before it, as MathLive does for sin. The same goes for a base of log that is empty without its box, as
 * typed with `_` or stored so: MathLive took the whole log. And for the empty limits of an integral (#1794),
 * and of the other big operators MathLive builds the same way, such as `\sum`, which no key inserts.
 *
 * MathLive's Backspace there goes wrong in two ways. For every function -- an `operator` in its model --
 * and for the integral -- an `extensible-symbol` -- it takes the script out, but then reckons the caret
 * from the first child, which went with the script: the caret lands before the last atom of the field, so
 * that a 5 typed after `\sin^{2}+7` and two Backspaces went in as `\sin+57`. For ln and log a rule of their
 * own comes first, which takes the whole function, as it does after a character of the script
 * (`LogScriptDeletion`). Delete from the same place takes the script out and leaves the caret behind the
 * function, and the rule for ln and log exists for Backspace only. So the script is deleted as Delete
 * would, and the caller cancels the Backspace. Only the caret is then put back where Delete would put it
 * over the other script, if one is left.
 *
 * As in `LogScriptDeletion`, the cancelled Backspace has already taken the step for undo, so the Delete is
 * done without one of its own, and what MathLive does once the selection changed is done here: the mode is
 * set for the caret. Both are reached through MathLive's internals (`MathliveModel.internalsOf`); without
 * them the script still goes, but undo takes two steps.
 *
 * Only an empty script: a box in it is deleted as MathLive deletes the box of any part. Only a function or
 * an integral: the exponent of anything else, such as x², is an atom of its own in MathLive's model, which its
 * Backspace takes out with the caret where it belongs.
 */
export class EmptyScriptDeletion {
  /** The atoms whose caret MathLive reckons from their first child once a script is gone: functions, and
      the integral with the other big operators such as `\sum` (`extensible-symbol`, #1794). Their scripts
      are their only children. */
  private static readonly CARETS_RECKONED_FROM_FIRST_CHILD = ['operator', 'extensible-symbol'];

  /**
   * Takes the script out of the function if the caret of `field` stands in its empty exponent or limit,
   * where the Backspace MathLive is announcing would put the caret elsewhere or take the function. Whether
   * it did: then the caller cancels the Backspace.
   */
  static removeEmptyScript(field: MathfieldElement): boolean {
    if (!field.selectionIsCollapsed) return false;
    const model = MathliveModel.of(field);
    // In an empty part, the atom before the caret is the part's invisible first atom, and nothing follows it
    const atom = model?.at(model.position);
    const fn = atom?.parent;
    if (!model || atom?.type !== 'first' || atom.rightSibling || !fn ||
      !EmptyScriptDeletion.CARETS_RECKONED_FROM_FIRST_CHILD.includes(String(fn.type)) ||
      !['superscript', 'subscript'].includes(String(atom.parentBranch))) return false;
    const branch = atom.parentBranch;
    const internals = MathliveModel.internalsOf(field);
    internals?.stopRecording();
    try {
      field.executeCommand('deleteForward');
    } finally {
      internals?.startRecording();
    }
    EmptyScriptDeletion.placeCaretBeforeScriptLeft(field, model, fn, branch);
    internals?.onSelectionDidChange();
    return true;
  }

  /**
   * Delete leaves the caret behind the function, which is right once no script is left. With the other
   * script left, it would put the caret over that script, forward on a Backspace; there the caret goes where
   * MathLive's Backspace puts it for sin, the atom before the deleted script in MathLive's order: from an
   * exponent to the end of the index or base, from an index or base before the function.
   */
  private static placeCaretBeforeScriptLeft(
    field: MathfieldElement, model: Model, fn: ModelAtom, branch: unknown
  ): void {
    if (branch === 'superscript' && fn.subscript?.length) {
      field.position = model.offsetOf(fn.subscript[fn.subscript.length - 1]);
    } else if (branch === 'subscript' && fn.superscript?.length) {
      field.position = model.offsetOf(fn.superscript[0]) - 1;
    }
  }
}
