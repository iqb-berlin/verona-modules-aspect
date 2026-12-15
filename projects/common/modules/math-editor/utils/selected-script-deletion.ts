import { MathfieldElement } from 'mathlive';
import { EmptyScriptDeletion } from './empty-script-deletion';
import { MathliveModel, ModelAtom } from './mathlive-model';

/**
 * Keeps a function whose script is deleted all at once: a selection that is all of the base of a log, of an
 * exponent of sin, ln or log, of the limit of lim or of an integral (#1768, #1795). MathLive widens a
 * selection that is all of one part of a structure to the whole structure. A fraction has two parts, so a
 * selected numerator is not all of it; a function with a single script has that script alone, and Backspace,
 * Delete or a cut took the whole function. A function with two scripts, as `\log_2^{3}`, is not widened,
 * and gets the same here as there.
 *
 * - Backspace or Delete with all of the script selected deletes only the selection. The base of a log gets
 *   its box back, selected, as the box of a freshly inserted log (#1768); any other script is left empty with
 *   the caret in it, as when its characters are deleted one by one, and the next Backspace takes it out of
 *   the function (`EmptyScriptDeletion`, #1795). Only the base of a log has a box from its key. The selection
 *   is replaced by the box or by nothing, as typing replaces it, which MathLive does without widening.
 * - Alt+Backspace or Alt+Delete whose word is all of the script does the same. It is the same widening, of
 *   the word MathLive deletes.
 * - Cutting all of the script cuts only the selection. It is the same widening; a box goes in behind the
 *   selection, so that the selection is no longer all of the script. The base of a log keeps it; out of any
 *   other script the caller takes it again once MathLive has cut (`removeBoxOfCut`).
 *
 * The box of a script stays as MathLive has it: a deletion with the box alone selected deletes the whole
 * function, as on a freshly inserted log or lim (#1715); the box of the base of a log that has an exponent
 * with content goes alone (`EmptyScriptDeletion`, #1800), also as the word of Alt+Backspace or Alt+Delete.
 * The same widening on a dead key is `CompositionOverSelection`'s (#1772): it is no deletion, and comes for
 * any structure.
 *
 * As for a character deleted alone (`LogScriptDeletion`), the deletion MathLive announces has already taken
 * the step for undo; the selection is deleted without one of its own, and what MathLive does once the
 * selection changed is done here: the mode is set for the caret. Both are reached through MathLive's
 * internals (`MathliveModel.internalsOf`).
 */
export class SelectedScriptDeletion {
  /** The atoms whose scripts MathLive widens a selection from: functions such as sin, ln, log and lim
      (`operator`), and the integral (`extensible-symbol`). */
  private static readonly FUNCTIONS = ['operator', 'extensible-symbol'];

  /**
   * Replaces the selection of `field` by a selected box if it is all of the base of a log, and by nothing if
   * it is all of another script of a function, which the Backspace or Delete MathLive is announcing would
   * take with the whole function. Whether it did: then the caller cancels the deletion. The box goes in here
   * rather than from `EmptyBoxRestorer`, which would record a step for undo of its own.
   */
  static deleteSelectedScript(field: MathfieldElement): boolean {
    const range = SelectedScriptDeletion.selectedScript(field);
    const model = MathliveModel.of(field);
    const before = range && model?.at(range[0]);
    if (!before) return false;
    const base = SelectedScriptDeletion.isBase(before);
    const internals = MathliveModel.internalsOf(field);
    internals?.stopRecording();
    try {
      // In formula mode: in text mode MathLive announces an insertion even when told to be silent
      field.insert(base ? '\\placeholder{}' : '', {
        mode: 'math', selectionMode: 'after', silenceNotifications: true
      });
    } finally {
      internals?.startRecording();
    }
    // MathLive sets the mode for a caret, not for a selection: a script ending in text left the field in text
    internals?.onSelectionDidChange();
    if (base) field.selection = { ranges: [[field.position - 1, field.position]] };
    return true;
  }

  /**
   * Deletes the word that the Alt+Backspace (`backward`) or Alt+Delete MathLive is announcing for `field`
   * would delete, leaving the script empty, if the word is all of a script of a function -- which MathLive
   * widens to the whole function, as it does a selection. Whether it did: then the caller cancels the
   * deletion. The word is found by MathLive itself, by selecting it as Shift+Alt+arrow does, which takes the
   * same word; if it is not all of the script, the caret goes back, and MathLive deletes the word as it
   * would have. Selecting it does what moving the selection does in MathLive: it is announced to a screen
   * reader and as `selection-change`, and ends the run of typing that undo takes back as one step. Only in
   * a script, where it is needed.
   */
  static deleteWordTakingScript(field: MathfieldElement, backward: boolean): boolean {
    if (!field.selectionIsCollapsed) return false;
    const model = MathliveModel.of(field);
    const atom = model?.at(model.position);
    if (!atom || !SelectedScriptDeletion.isInScript(atom)) return false;
    const position = field.position;
    field.executeCommand(backward ? 'extendToPreviousWord' : 'extendToNextWord');
    // The word may be the box of a base whose log has an exponent with content, which goes alone (#1800)
    if (SelectedScriptDeletion.deleteSelectedScript(field) || EmptyScriptDeletion.removeBoxedBase(field, backward)) {
      return true;
    }
    field.position = position;
    return false;
  }

  /**
   * Puts a box in behind the selection of `field` if the selection is all of a script of a function, which
   * the cut MathLive is announcing would take with the whole function. The cut then goes ahead: the
   * selection is no longer all of the script, so MathLive copies and deletes the selected characters alone.
   * Cancelling the cut, as Backspace and Delete are cancelled, would cancel its copy as well, which MathLive
   * only makes once the cut may go ahead; it also takes the step for undo itself, after the cut, so the box
   * goes in without one. Behind the selection, not before it: MathLive keeps the selection it cuts as the one
   * undo brings back, and a box before it would have moved it on by one. Without MathLive's internals
   * (`MathliveModel.internalsOf`) the function is still kept, but undo first brings back the characters
   * beside the box. Whether it did: then the caller takes the box out once MathLive has cut
   * (`removeBoxOfCut`).
   */
  static keepScriptOfCut(field: MathfieldElement): boolean {
    const range = SelectedScriptDeletion.selectedScript(field);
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
   * Takes the box that `keepScriptOfCut` put in out of the script of `field` again, once MathLive has cut:
   * it leaves the caret before the box, and the box is all that is left of the script. The script is left
   * empty with the caret in it, as after a Backspace on the selection. Not out of the base of a log, which
   * keeps it. If the box is no longer there, as when something was typed over it, nothing happens.
   *
   * MathLive records the step for undo of the cut right after it: the step holds the box. Left so, undo
   * brought back a box nobody had seen, and a Backspace on it took the whole function. The box is therefore
   * taken out without a step, and the cut's step replaced by one of the field without it -- of no kind, so
   * that MathLive does not join it with the step before. The caller asks before anything else reaches the
   * field: MathLive announces the cut only a turn of the event loop later, after a key typed quickly enough.
   * Without MathLive's internals (`MathliveModel.internalsOf`) the box still goes, but undo brings it back.
   */
  static removeBoxOfCut(field: MathfieldElement): void {
    const model = MathliveModel.of(field);
    // At the start of the script, the atom before the caret is its invisible first atom
    const atom = model?.at(model.position);
    const box = atom?.rightSibling;
    if (!field.selectionIsCollapsed || atom?.type !== 'first' || !SelectedScriptDeletion.isInScript(atom) ||
      SelectedScriptDeletion.isBase(atom) || box?.type !== 'placeholder' || box.rightSibling) return;
    field.selection = { ranges: [[field.position, field.position + 1]] };
    const internals = MathliveModel.internalsOf(field);
    internals?.stopRecording();
    try {
      field.insert('', { mode: 'math', silenceNotifications: true });
    } finally {
      internals?.startRecording();
    }
    internals?.onSelectionDidChange();
    if (internals?.popUndoStack && internals.snapshot) {
      internals.popUndoStack();
      internals.snapshot();
    }
  }

  /**
   * The selection of `field`, from its start to its end, if it is all of a script of a function -- which
   * MathLive widens to the whole function -- and not only its box, which takes the function as on a freshly
   * inserted one.
   */
  private static selectedScript(field: MathfieldElement): [number, number] | undefined {
    const range = MathliveModel.selectedPart(field);
    const model = MathliveModel.of(field);
    if (!range || !model) return undefined;
    const before = model.at(range[0]);
    const last = model.at(range[1]);
    if (!before || !SelectedScriptDeletion.isInScript(before)) return undefined;
    if (last?.type === 'placeholder' && last.leftSibling === before) return undefined;
    return range;
  }

  /** Whether `atom` is in the base of a log, which MathLive calls its subscript. */
  private static isBase(atom: ModelAtom): boolean {
    return atom.parent?.command === '\\log' && atom.parentBranch === 'subscript';
  }

  /** Whether `atom` is in a script of a function: in the base of a log, which MathLive calls its subscript,
      in an exponent or index, or in the limit of lim or of an integral. */
  private static isInScript(atom: ModelAtom): boolean {
    return SelectedScriptDeletion.FUNCTIONS.includes(String(atom.parent?.type)) &&
      ['superscript', 'subscript'].includes(String(atom.parentBranch));
  }
}
