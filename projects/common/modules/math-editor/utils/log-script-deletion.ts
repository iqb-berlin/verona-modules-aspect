import { MathfieldElement } from 'mathlive';
import { MathliveModel, ModelAtom } from './mathlive-model';

/**
 * Keeps a log whose base, or a log or ln whose exponent, is being deleted from. MathLive deletes the whole
 * `\log` with its base in five cases, and leaves the bracket with the argument behind. Each is replaced here
 * by what MathLive does in the numerator of a fraction.
 *
 * - A Backspace after a character of the base deletes only that character (#1757), see below.
 * - A Backspace at the start of a filled base deletes nothing, and the caret goes before the log (#1768).
 *   MathLive's rule for log looks at the atom before the caret, and there that is the base's invisible first
 *   atom, however many characters follow it.
 * - Backspace or Delete with all of the base selected deletes only the selection, and the base gets its box
 *   back (#1768). MathLive widens a selection that is all of a part to the structure the part belongs to;
 *   a fraction has two parts, so a selected numerator is not all of it, but a log has its base alone. The
 *   selection is replaced by the box instead, which MathLive does without widening.
 * - Cutting all of the base cuts only the selection, and the box stays (#1768). It is the same widening; the
 *   box goes in behind the selection, so that the selection is no longer all of the base.
 * - Alt+Backspace or Alt+Delete whose word is all of the base deletes it, and the base gets its box back
 *   (#1768). It is the same widening, of the word MathLive deletes.
 *
 * The first two hold for the exponent of log and of ln as well, which the same rule of MathLive takes with
 * the whole function (#1782): a Backspace after a character of the exponent deletes only that character,
 * and one at the start of a filled exponent puts the caret where MathLive puts it at the start of the
 * exponent of sin -- at the end of the base of a log that has one, before the function otherwise. Once the
 * exponent is empty, the next Backspace takes it out of the function (`EmptyScriptDeletion`). The other three
 * cases stay with the base: a selection that is all of the exponent still takes the function with it.
 *
 * The same widening on a dead key, over all of the base or over its box, is `CompositionOverSelection`'s
 * (#1772): it is no deletion, and comes for any structure.
 *
 * The box itself stays as MathLive has it: a Backspace on the box of an empty base, or with the box alone
 * selected, deletes the whole log, as on a freshly inserted one (#1715). A base that is empty without a box,
 * as typed with `_` or stored so, is taken out of the log like an empty exponent (`EmptyScriptDeletion`).
 *
 * Backspace after a character of the base (#1757), or of the exponent (#1782):
 *
 * MathLive deletes the whole `\log` on a Backspace in its base, however many characters are in it:
 * `\log_{23}\left(☐\right)`, Backspace, leaves `\left(☐\right)`. The rule only exists for Backspace; Delete
 * takes a single character there. So the character is deleted as Delete would from before it, and the caller
 * cancels the Backspace: the caret ends up where Backspace would have put it. Delete also takes the exponent
 * that follows a character, as in x² inserted by its key, which Backspace leaves; a character followed by
 * anything is therefore selected and the selection deleted. Not one that stands alone: MathLive takes the
 * whole log with a selection that is all of its base -- which `deleteSelectedBase` handles when the user
 * makes it (#1768), but not for a selection made here.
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
 * Backspace with nothing selected; a selected base is `deleteSelectedBase`'s (#1768).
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
   * filled base, or of a filled exponent of log or ln, where it would take the whole function. Whether it
   * did: then the caller cancels the Backspace. Nothing is deleted, as at the start of a filled numerator.
   * The caret goes to the atom before the part in MathLive's order, which lists a subscript before a
   * superscript and both before the function: before the function from its base, where MathLive's rule for
   * log would put it after deleting (#1768), and from an exponent too, unless the log has a base, whose end it
   * is then -- where MathLive puts it from the exponent of sin (#1782). MathLive does not look at the
   * selection after a caret moved while it announces the Backspace, so the mode is set for the caret here:
   * behind text, the field goes into text.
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

  /**
   * Replaces the selection of `field` by a selected box if it is all of the base of a log, which the Backspace
   * or Delete MathLive is announcing would take with the whole log. Whether it did: then the caller cancels
   * the deletion. As with a character deleted alone, the cancelled deletion has taken the step for undo, and
   * MathLive does not look at the selection afterwards.
   */
  static deleteSelectedBase(field: MathfieldElement): boolean {
    if (!LogScriptDeletion.selectedBase(field)) return false;
    const internals = MathliveModel.internalsOf(field);
    internals?.stopRecording();
    try {
      field.insert('\\placeholder{}', { mode: 'math', selectionMode: 'after', silenceNotifications: true });
    } finally {
      internals?.startRecording();
    }
    // MathLive sets the mode for a caret, not for a selection: a base ending in text left the field in text
    internals?.onSelectionDidChange();
    field.selection = { ranges: [[field.position - 1, field.position]] };
    return true;
  }

  /**
   * Gives the base of a log its box back, selected, if the word that the Alt+Backspace (`backward`) or
   * Alt+Delete MathLive is announcing for `field` would delete is all of the base -- which MathLive widens to
   * the whole log, as it does a selection. Whether it did: then the caller cancels the deletion. The word is
   * found by MathLive itself, by selecting it as Shift+Alt+arrow does, which takes the same word; if it is not
   * all of the base, the caret goes back, and MathLive deletes the word as it would have. Selecting it does
   * what moving the selection does in MathLive: it is announced to a screen reader and as `selection-change`,
   * and ends the run of typing that undo takes back as one step. Only in a base, where it is needed.
   */
  static deleteWordTakingBase(field: MathfieldElement, backward: boolean): boolean {
    if (!field.selectionIsCollapsed) return false;
    const model = MathliveModel.of(field);
    const atom = model?.at(model.position);
    if (!atom || !LogScriptDeletion.isBase(atom)) return false;
    const position = field.position;
    field.executeCommand(backward ? 'extendToPreviousWord' : 'extendToNextWord');
    if (LogScriptDeletion.deleteSelectedBase(field)) return true;
    field.position = position;
    return false;
  }

  /**
   * Puts the box of the base in behind the selection of `field` if the selection is all of the base of a
   * log, which the cut MathLive is announcing would take with the whole log. The cut then goes ahead: the
   * selection is no longer all of the base, so MathLive copies and deletes the selected characters alone,
   * and the box stays, where the next character replaces it. Cancelling the cut, as Backspace and Delete are
   * cancelled, would cancel its copy as well, which MathLive only makes once the cut may go ahead; it also
   * takes the step for undo itself, after the cut, so the box goes in without one. Behind the selection, not
   * before it: MathLive keeps the selection it cuts as the one undo brings back, and a box before it would
   * have moved it on by one. Without MathLive's internals (`MathliveModel.internalsOf`) the base is still
   * kept, but undo first brings back the characters beside the box. Whether it did.
   */
  static keepBaseOfCut(field: MathfieldElement): boolean {
    const range = LogScriptDeletion.selectedBase(field);
    if (!range) return false;
    const [start, end] = range;
    const internals = MathliveModel.internalsOf(field);
    internals?.stopRecording();
    try {
      field.position = end;
      field.insert('\\placeholder{}', { mode: 'math', silenceNotifications: true });
    } finally {
      internals?.startRecording();
    }
    field.selection = { ranges: [[start, end]] };
    return true;
  }

  /**
   * The selection of `field`, from its start to its end, if it is all of the base of a log -- which MathLive
   * widens to the whole log -- and not only its box, which takes the log as on a freshly inserted one.
   */
  private static selectedBase(field: MathfieldElement): [number, number] | undefined {
    const range = MathliveModel.selectedPart(field);
    const model = MathliveModel.of(field);
    if (!range || !model) return undefined;
    const before = model.at(range[0]);
    const last = model.at(range[1]);
    if (!before || !LogScriptDeletion.isBase(before)) return undefined;
    if (last?.type === 'placeholder' && last.leftSibling === before) return undefined;
    return range;
  }

  /** Whether `atom` is in the base of a log, which MathLive calls its subscript. */
  private static isBase(atom: ModelAtom): boolean {
    return atom.parent?.command === '\\log' && atom.parentBranch === 'subscript';
  }

  /** Whether `atom` is in the base of a log or in the exponent of a log or of ln (#1782). */
  private static isScript(atom: ModelAtom): boolean {
    return LogScriptDeletion.isBase(atom) ||
      (['\\log', '\\ln'].includes(atom.parent?.command ?? '') && atom.parentBranch === 'superscript');
  }
}
