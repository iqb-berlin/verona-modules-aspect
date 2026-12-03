import { MathfieldElement } from 'mathlive';
import { MathliveModel } from './mathlive-model';

/**
 * Lets Backspace in the base of a log delete only the character before the caret (#1757).
 *
 * MathLive deletes the whole `\log` on a Backspace in its base, however many characters are in it:
 * `\log_{23}\left(☐\right)`, Backspace, leaves `\left(☐\right)`. The rule only exists for Backspace; Delete
 * takes a single character there. So the character is deleted as Delete would from before it, and the caller
 * cancels the Backspace: the caret ends up where Backspace would have put it. Delete also takes the exponent
 * that follows a character, as in x² inserted by its key, which Backspace leaves; a character followed by
 * anything is therefore selected and the selection deleted. Not one that stands alone: MathLive takes the
 * whole log with a selection that is all of its base.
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
 * Backspace with nothing selected. Not an exponent of log, nor a part of ln: MathLive's rule covers them as
 * well, but an exponent emptied character by character would then be deleted with the whole log on the next
 * Backspace; they stay as MathLive has them.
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
   * take the whole log with it. Whether it did: then the caller cancels the Backspace.
   */
  static deleteCharacterTakingLog(field: MathfieldElement): boolean {
    if (!field.selectionIsCollapsed) return false;
    const model = MathliveModel.of(field);
    // The atom before the caret, which Backspace deletes
    const atom = model?.at(model.position);
    const structure = atom?.parent;
    if (!model || !atom?.leftSibling || !structure || ['first', 'placeholder'].includes(atom.type ?? '') ||
      LogScriptDeletion.OWN_RULES.has(atom.type ?? '')) return false;
    // MathLive calls the base of a log its subscript
    if (structure.command !== '\\log' || atom.parentBranch !== 'subscript') return false;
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
}
