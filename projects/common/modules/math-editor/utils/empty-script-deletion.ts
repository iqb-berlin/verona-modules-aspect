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
 * Only an empty script: a box in it is deleted as MathLive deletes the box of any part, which for the box of
 * a freshly inserted log is the whole log (#1715). Not so the box of a base whose log has an exponent with
 * content (#1800): the log is no longer freshly inserted, and the box goes as the box of a numerator goes
 * where the denominator has content. Backspace behind the box, Delete before it, and Backspace or Delete with
 * the box alone selected, take the base out of the log as an empty base is taken out (`removeBoxedBase`), and
 * the caret goes before the log; so do Alt+Backspace and Alt+Delete whose word is the box
 * (`SelectedScriptDeletion`), and a cut of the box alone, once MathLive has cut (`removeBaseLeftByCut`). Only
 * a function or an integral: the exponent of anything else, such as x², is an atom
 * of its own in MathLive's model, which its Backspace takes out with the caret where it belongs.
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
    EmptyScriptDeletion.takeOut(field, model, fn, atom.parentBranch, () => field.executeCommand('deleteForward'));
    return true;
  }

  /**
   * Takes the base out of the log if it is nothing but its box and the log has an exponent with content: with
   * the caret of `field` behind the box, for the Backspace MathLive is announcing (`backward`), before the box,
   * for a Delete, or with the box alone selected, for either. MathLive would take the whole log, or leave the
   * base empty, without its box, with the caret in it. Whether it did: then the caller cancels the deletion.
   * The box goes as typing over it removes it, which MathLive does without its rule for log, and the emptied
   * base as in `removeEmptyScript`.
   */
  static removeBoxedBase(field: MathfieldElement, backward: boolean): boolean {
    const model = MathliveModel.of(field);
    const box = model && EmptyScriptDeletion.boxOfBase(field, model, backward);
    const log = box?.parent;
    if (!model || !box || !log) return false;
    EmptyScriptDeletion.takeOut(field, model, log, box.parentBranch, () => {
      field.selection = { ranges: [[model.offsetOf(box) - 1, model.offsetOf(box)]] };
      // In formula mode: in text mode MathLive announces an insertion even when told to be silent
      field.insert('', { mode: 'math', selectionMode: 'after', silenceNotifications: true });
      field.executeCommand('deleteForward');
    });
    return true;
  }

  /** Whether the selection of `field` is the box alone of a base that `removeBoxedBase` would take out. */
  static boxOfBaseIsSelected(field: MathfieldElement): boolean {
    const model = MathliveModel.of(field);
    return !field.selectionIsCollapsed && !!model && !!EmptyScriptDeletion.boxOfBase(field, model, false);
  }

  /**
   * Takes the base out of the log once MathLive has cut its box, which `boxOfBaseIsSelected` told before the
   * cut: MathLive leaves the base empty, without its box, with the caret in it. The cut goes ahead rather than
   * being replaced, as cancelling it would cancel its copy as well. MathLive records the step for undo of the
   * cut right after it, holding the empty base; the base is therefore taken out without a step, and the cut's
   * step replaced by one of the field without it, as `SelectedScriptDeletion.removeBoxOfCut` does. The caller
   * asks before anything else reaches the field. If the caret is no longer in an empty base, nothing happens.
   */
  static removeBaseLeftByCut(field: MathfieldElement): void {
    const model = MathliveModel.of(field);
    // In the empty base, the atom before the caret is its invisible first atom, and nothing follows it
    const atom = model?.at(model.position);
    const log = atom?.parent;
    if (!model || !field.selectionIsCollapsed || atom?.type !== 'first' || atom.rightSibling || !log ||
      !EmptyScriptDeletion.isBaseOfLogWithExponent(atom)) return;
    EmptyScriptDeletion.takeOut(field, model, log, atom.parentBranch, () => field.executeCommand('deleteForward'));
    const internals = MathliveModel.internalsOf(field);
    if (internals?.popUndoStack && internals.snapshot) {
      internals.popUndoStack();
      internals.snapshot();
    }
  }

  /**
   * The box of the base of a log that `removeBoxedBase` takes out: the box before the caret of `field` on a
   * Backspace (`backward`), the box after it on a Delete, or the box that alone is selected. Only where the
   * base is nothing but the box and the log has an exponent with content; without that, the whole log goes,
   * as on a freshly inserted one (#1715).
   */
  private static boxOfBase(field: MathfieldElement, model: Model, backward: boolean): ModelAtom | undefined {
    const range = MathliveModel.selectedPart(field);
    if (!range && !field.selectionIsCollapsed) return undefined;
    const atBox = model.at(range ? range[1] : model.position);
    const box = range || backward ? atBox : atBox?.rightSibling;
    if (box?.type !== 'placeholder' || box.leftSibling?.type !== 'first' || box.rightSibling ||
      (range && model.at(range[0]) !== box.leftSibling) || !EmptyScriptDeletion.isBaseOfLogWithExponent(box)) {
      return undefined;
    }
    return box;
  }

  /** Whether `atom` is in the base of a log, which MathLive calls its subscript, whose exponent has something
      in it other than a box. */
  private static isBaseOfLogWithExponent(atom: ModelAtom): boolean {
    const log = atom.parent;
    return log?.command === '\\log' && atom.parentBranch === 'subscript' &&
      !!log.superscript?.some(part => !['first', 'placeholder'].includes(part.type ?? ''));
  }

  /**
   * Empties and takes out `branch` of `fn` by `remove`, without a step for undo of its own, then puts the caret
   * where MathLive's Backspace puts it and sets the mode for it.
   */
  private static takeOut(field: MathfieldElement, model: Model, fn: ModelAtom, branch: unknown,
                         remove: () => void): void {
    const internals = MathliveModel.internalsOf(field);
    internals?.stopRecording();
    try {
      remove();
    } finally {
      internals?.startRecording();
    }
    EmptyScriptDeletion.placeCaretBeforeScriptLeft(field, model, fn, branch);
    internals?.onSelectionDidChange();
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
