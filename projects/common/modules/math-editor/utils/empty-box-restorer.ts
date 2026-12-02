import { MathfieldElement } from 'mathlive';
import { KeyBrackets } from './key-brackets';
import { MathliveModel, ModelAtom } from './mathlive-model';

/**
 * Puts the box back into a structure whose content was deleted: a root or fraction (#760), an overline,
 * underline or vector arrow, |x| and the bracket of exp() and of log with a base (#1715), and the base of a
 * log (#1757).
 *
 * A key of the formula keyboard inserts such a structure with a box for each of its parts
 * (`\sqrt{\placeholder{}}`). Once the last character in such a part is deleted, MathLive leaves the part
 * empty, without a box (`\sqrt{}`). An emptied root was laid out lower: its sign dropped by about 5px, and
 * the field changed its height. An emptied numerator, overline or vector arrow could not be deleted any
 * more, and of |x| and a bracket the next deletion only took the left side, leaving a single bar or
 * bracket that stayed; an empty overline or underline is not even drawn. With the box back, the part looks
 * as it did when it was inserted, the next character replaces the box, and the next deletion takes it as
 * it takes the box of a freshly inserted structure.
 *
 * Only after a character was deleted, never after the box itself: MathLive deletes a box together with
 * the whole root or fraction where the box was all of it, but alone where the root has an index or the
 * fraction another part with content. Put back there, the box would come back on every deletion, and the
 * root could not be deleted at all.
 *
 * Not the index of a root: MathLive takes an emptied index out of the root, which then is a square root.
 * Nor an exponent or the limit of lim: an emptied one goes on the next deletion. Whether the part the caret
 * is in is empty is read from MathLive's internal model (`MathliveModel`); without it, nothing happens.
 */
export class EmptyBoxRestorer {
  /** The branches handled, by MathLive's type of their atom: a root (`surd`) and a fraction (`genfrac`). */
  private static readonly BRANCHES = new Map<string, unknown[]>([
    ['surd', ['body']],
    ['genfrac', ['above', 'below']]
  ]);

  /**
   * The structures handled by their command, each with a single part, `body`. MathLive gives overline and
   * underline no type, and the vector arrows one (`overunder`) they share with structures no key inserts.
   */
  private static readonly BODY_COMMANDS = new Set(['\\overline', '\\underline', '\\overrightarrow', '\\overleftarrow']);

  /** How many boxes the field holds; taken before a change, it tells `restore` what the change removed. */
  static countBoxes(field: MathfieldElement): number {
    return field.getValue().match(/\\placeholder\{\}/g)?.length ?? 0;
  }

  /**
   * Inserts a selected box if the caret is in an empty part that `isHandled` and the deletion that emptied
   * it removed no box. `boxesBefore` is `countBoxes` from before the deletion.
   */
  static restore(field: MathfieldElement, boxesBefore: number): void {
    if (EmptyBoxRestorer.countBoxes(field) < boxesBefore) return;
    const model = MathliveModel.of(field);
    // The atom before the caret; in an empty part, that is the part's invisible first atom
    const atom = model?.at(model.position);
    const parent = atom?.parent;
    if (!atom || atom.type !== 'first' || !parent) return;
    if (!EmptyBoxRestorer.isHandled(parent, atom.parentBranch)) return;
    if (!parent.hasEmptyBranch(atom.parentBranch)) return;
    field.insert('\\placeholder{}', { selectionMode: 'placeholder', silenceNotifications: true });
  }

  /**
   * Whether `branch` of `structure` gets its box back: by type in `BRANCHES`, by command, as the base of a
   * log, or as the bracket of a key with both its sides. A bracket that lost a side gets no box but goes on
   * the next deletion: without its right side by MathLive, without its left one by `EmptyKeyBracketRemover`.
   * A bracket typed on a keyboard stays as MathLive leaves it.
   */
  private static isHandled(structure: ModelAtom, branch: unknown): boolean {
    if (EmptyBoxRestorer.BRANCHES.get(structure.type ?? '')?.includes(branch)) return true;
    // MathLive calls the base of a log its subscript
    if (structure.command === '\\log' && branch === 'subscript') return true;
    return branch === 'body' && (EmptyBoxRestorer.BODY_COMMANDS.has(structure.command ?? '') ||
      (structure.type === 'leftright' && KeyBrackets.isKeyDelimiter(structure, structure.leftDelim) &&
        KeyBrackets.isKeyDelimiter(structure, structure.rightDelim)));
  }
}
