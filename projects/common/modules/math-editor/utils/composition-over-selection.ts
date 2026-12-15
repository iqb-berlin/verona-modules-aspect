import { MathfieldElement } from 'mathlive';
import { MathliveModel } from './mathlive-model';

/**
 * Keeps the structure around a selection that a composition starts over (#1772). A composition is what a
 * dead key starts, such as ^, ´ or ` on a German keyboard, and what an IME does for every character: the
 * character only comes once the composition ends. MathLive deletes the selection when it starts, and does so
 * with its rules for deletion, not with those for typing. A selection that is all of one part of a structure
 * is widened to the whole structure: a selected base takes the whole log with it, a selected box in a root,
 * in |x| or in the base of a freshly inserted log takes the root, the bars or the log, and the selected box
 * of a numerator or a denominator dissolves the fraction. A character typed over the same selection replaces
 * only the selection.
 *
 * Such a selection is deleted here before MathLive deletes it, as typing deletes it: MathLive then finds
 * nothing selected and deletes nothing, and the composed character goes into the emptied part. A box is not
 * put in its place: a composed ^ would raise the box rather than start an exponent in the part, as a typed ^
 * does. A selection that is only part of a part is not widened by MathLive and stays as it is.
 *
 * The selection is deleted without a step for undo, as MathLive deleted it: the step MathLive records after
 * a composed character brings the selection back as it was before the composition. A composed ^ records none,
 * as it records none for a typed one, and undo then goes back one step further -- as it did before #1772.
 * Without MathLive's internals (`MathliveModel.internalsOf`) the structure is still kept, but undo first
 * brings back the emptied part.
 */
export class CompositionOverSelection {
  /**
   * Deletes the selection of `field`, as typing deletes it, if the selection is all of one part of a
   * structure, which MathLive would widen to the whole structure when the composition that is starting
   * deletes it. Whether it did. The part is left empty, without its box, until the composition ends. Not in
   * a read-only field, where nothing is to be typed.
   */
  static emptySelectedPart(field: MathfieldElement): boolean {
    if (field.readOnly || !MathliveModel.selectedPart(field)) return false;
    const internals = MathliveModel.internalsOf(field);
    internals?.stopRecording();
    try {
      // In formula mode: in text mode MathLive announces an insertion even when told to be silent
      field.insert('', { mode: 'math', silenceNotifications: true });
    } finally {
      internals?.startRecording();
    }
    return true;
  }
}
