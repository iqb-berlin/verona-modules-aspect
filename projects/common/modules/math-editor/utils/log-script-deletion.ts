import { MathfieldElement } from 'mathlive';
import { MathliveModel, ModelAtom } from './mathlive-model';

/**
 * Keeps a log or ln whose script is being deleted from with Backspace: the base of a log, an exponent of log
 * or ln, or an index of ln. MathLive's rule for ln and log takes the whole function on a Backspace in any of
 * their parts but the argument, and leaves the bracket of a log with a base behind. Two cases are replaced
 * here by what MathLive does in the numerator of a fraction.
 *
 * - A Backspace after a character of the script deletes only that character (#1757, #1782, #1795), see
 *   below.
 * - A Backspace at the start of a filled script deletes nothing, and the caret goes where MathLive puts it
 *   at the start of the exponent of sin: before the function from its base or index (#1768, #1795), and from
 *   an exponent too, unless the function has a base or index, whose end it is then (#1782). MathLive's rule
 *   looks at the atom before the caret, and there that is the script's invisible first atom, however many
 *   characters follow it.
 *
 * Once an exponent or an index is empty, the next Backspace takes it out of the function
 * (`EmptyScriptDeletion`). A selection that is all of a script, and Alt+Backspace or Alt+Delete or a cut
 * over all of it, are another widening of MathLive's, which comes for the scripts of any function
 * (`SelectedScriptDeletion`, #1768, #1795).
 *
 * The box itself stays as MathLive has it: a Backspace on the box of an empty base deletes the whole log, as
 * on a freshly inserted one (#1715) -- unless the log has an exponent with content, where only the base goes
 * (`EmptyScriptDeletion`, #1800). A base that is empty without a box, as typed with `_` or stored so, is
 * taken out of the log like an empty exponent (`EmptyScriptDeletion`).
 *
 * Backspace after a character of the base (#1757), of an exponent (#1782) or of an index (#1795):
 *
 * MathLive deletes the whole `\log` on a Backspace in its base, however many characters are in it:
 * `\log_{23}\left(☐\right)`, Backspace, leaves `\left(☐\right)`. The rule only exists for Backspace; Delete
 * takes a single character there. So the character is deleted as Delete would from before it, and the caller
 * cancels the Backspace: the caret ends up where Backspace would have put it. Delete also takes the exponent
 * that follows a character, as in x² inserted by its key, which Backspace leaves; a character followed by
 * anything is therefore selected and the selection deleted. Not one that stands alone: MathLive takes the
 * whole log with a selection that is all of its base -- which `SelectedScriptDeletion` handles when the
 * user makes it (#1768), but not for a selection made here.
 *
 * The caller asks while MathLive announces the Backspace (`beforeinput`), and the Delete is done right then.
 * Done any later, a key pressed in between would find the caret where it was: a second Backspace would be
 * lost, a character typed would go in behind the one to be deleted. MathLive announces nothing of a change
 * made while it announces another, and does not look at the selection after it either. So the caller takes
 * the steps that follow a deletion itself -- the box of an emptied base, the value going out --, and what
 * MathLive does once the selection changed is done here: the mode is set for the caret, so that after a
 * character typed in text mode is deleted, the next goes into the formula again. The cancelled Backspace has
 * already taken the step for undo that a Backspace takes, so the Delete is done without one of its own; undo
 * then works as after any Backspace. Both, the undo recording and the step after a change of the selection,
 * are reached through MathLive's internals (`MathliveModel.internalsOf`). Without them, after an update of
 * MathLive, the character is still deleted alone -- far less than the whole log -- but a Backspace takes two
 * steps to undo, and after a character typed in text mode the next is text as well.
 *
 * Only a character: a root, a fraction, a bracket and the like before the caret have rules of their own in
 * MathLive, which come before the one for log -- Backspace after a root goes into it -- and which Delete
 * would apply from the other side, taking the root sign. Not the box: MathLive deletes the whole log on a
 * Backspace on the box in its base, as it deletes a root on a Backspace on the box that is all of it -- the
 * box of a freshly inserted log, or one put back. Not a selection either: MathLive's rule is about a
 * Backspace with nothing selected; a selected script is `SelectedScriptDeletion`'s (#1768).
 */
export class LogScriptDeletion {
  /**
   * MathLive's types of the atoms whose own rules for deletion come before the one for log: brackets, roots,
   * boxes, fractions, over- and underlined parts, operators such as sin, and big symbols such as sum.
   */
  private static readonly OWN_RULES = new Set([
    'leftright', 'surd', 'box', 'enclose', 'genfrac', 'overunder', 'operator', 'subsup', 'extensible-symbol'
  ]);

  /**
   * Deletes the character before the caret alone if the Backspace MathLive is announcing for `field` would
   * take the whole log or ln with it. Whether it did: then the caller cancels the Backspace.
   */
  static deleteCharacterTakingLog(field: MathfieldElement): boolean {
    if (!field.selectionIsCollapsed) return false;
    const model = MathliveModel.of(field);
    // The atom before the caret, which Backspace deletes
    const atom = model?.at(model.position);
    if (!model || !atom?.leftSibling || ['first', 'placeholder'].includes(atom.type ?? '') ||
      LogScriptDeletion.OWN_RULES.has(atom.type ?? '') || !LogScriptDeletion.isScript(atom)) return false;
    const before = model.offsetOf(atom.leftSibling);
    const internals = MathliveModel.internalsOf(field);
    internals?.stopRecording();
    try {
      if (atom.rightSibling) {
        field.selection = { ranges: [[before, model.offsetOf(atom)]] };
        field.executeCommand('deleteBackward');
      } else {
        field.position = before;
        field.executeCommand('deleteForward');
      }
    } finally {
      internals?.startRecording();
    }
    internals?.onSelectionDidChange();
    return true;
  }

  /**
   * Moves the caret out of the part if the Backspace MathLive is announcing for `field` is at the start of a
   * filled base, of a filled exponent of log or ln, or of a filled index of ln, where it would take the whole
   * function. Whether it did: then the caller cancels the Backspace. Nothing is deleted, as at the start of a
   * filled numerator. The caret goes to the atom before the part in MathLive's order, which lists a subscript
   * before a superscript and both before the function: before the function from its base or index, where
   * MathLive's rule for log would put it after deleting (#1768, #1795), and from an exponent too, unless the
   * function has a base or index, whose end it is then -- where MathLive puts it from the exponent of sin
   * (#1782). MathLive does not look at the selection after a caret moved while it announces the Backspace, so
   * the mode is set for the caret here: behind text, the field goes into text.
   */
  static leaveScriptAtStart(field: MathfieldElement): boolean {
    if (!field.selectionIsCollapsed) return false;
    const model = MathliveModel.of(field);
    // At the start of a part, the atom before the caret is the part's invisible first atom
    const atom = model?.at(model.position);
    if (!model || atom?.type !== 'first' || !LogScriptDeletion.isScript(atom)) return false;
    const next = atom.rightSibling;
    if (!next || next.type === 'placeholder') return false;
    field.position = model.offsetOf(atom) - 1;
    MathliveModel.internalsOf(field)?.onSelectionDidChange();
    return true;
  }

  /** Whether `atom` is in a script of a log or of ln: the base of a log, which MathLive calls its subscript
      (#1757), an exponent (#1782), or an index of ln (#1795). */
  private static isScript(atom: ModelAtom): boolean {
    return ['\\log', '\\ln'].includes(atom.parent?.command ?? '') &&
      ['superscript', 'subscript'].includes(String(atom.parentBranch));
  }
}
