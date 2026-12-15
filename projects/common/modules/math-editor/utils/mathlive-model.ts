import { MathfieldElement } from 'mathlive';

/** The part of an atom of MathLive's internal model that is read here. */
export interface ModelAtom {
  /** Missing on some atoms, e.g. an overline. */
  type?: string;
  /** The LaTeX command that made the atom, e.g. `\overline`. */
  command?: string;
  /** The opening delimiter of a `\left…\right` bracket, e.g. `(` or `\vert`; `.` once it is deleted. */
  leftDelim?: string;
  /** The closing delimiter of a `\left…\right` bracket, as `leftDelim`. */
  rightDelim?: string;
  leftSibling?: ModelAtom;
  rightSibling?: ModelAtom;
  /** The atoms of the subscript, such as the base of a log, if the atom has one: its invisible first atom first. */
  subscript?: ModelAtom[];
  /** The atoms of the superscript, such as an exponent, as `subscript`. */
  superscript?: ModelAtom[];
  parent?: ModelAtom;
  /** Which branch of its parent the atom is in, e.g. `body` or `above`. */
  parentBranch?: unknown;
  hasEmptyBranch(branch: unknown): boolean;
}

/** A character of the text in a field, see `MathliveModel.textCharactersOf`. */
export interface TextCharacter {
  character: string;
  /** Whether the way from the field's root to the character leads through bodies and the cells of lines only.
      There the model lists the characters in the order their LaTeX is written; elsewhere it need not:
      it lists the body of `\overset{…}{…}` before what is set over it, and a subscript before a superscript
      even where the LaTeX writes the superscript first (#1770). */
  inOrder: boolean;
}

/** The part of MathLive's internal model that is read here. */
export interface Model {
  /** The caret's offset: the offset of the atom before it. */
  position: number;
  at(offset: number): ModelAtom | undefined;
  offsetOf(atom: ModelAtom): number;
}

/** The part of MathLive's internal field that is used here, besides its model. */
export interface MathfieldInternals {
  stopRecording(): void;
  startRecording(): void;
  /** What MathLive does after the selection changed, such as setting the mode for the caret. */
  onSelectionDidChange(): void;
  /** Takes the last step off the undo history. Optional: only `SelectedScriptDeletion` needs it (#1795). */
  popUndoStack?(): void;
  /** Records the field as it is as a step for undo, joined with the last one if `op` names the same kind. */
  snapshot?(op?: string): void;
}

/**
 * Reaches MathLive's internal model of a field. MathLive's public API names the caret's offset but not the
 * structure around it -- whether the part the caret is in is empty, which structure it belongs to -- so
 * the classes that repair deletions read the model (#760, #1715).
 */
export class MathliveModel {
  /**
   * The model of `field`, or `undefined` if MathLive has not built it, as before the field joins the page --
   * or if it lacks a method read here, as it might after an update of MathLive.
   */
  static of(field: MathfieldElement): Model | undefined {
    const mathfield: unknown = Reflect.get(field, '_mathfield');
    if (typeof mathfield !== 'object' || mathfield === null) return undefined;
    const model: unknown = Reflect.get(mathfield, 'model');
    if (typeof model !== 'object' || model === null) return undefined;
    const hasMethods = ['at', 'offsetOf'].every(method => typeof Reflect.get(model, method) === 'function');
    return hasMethods ? model as Model : undefined;
  }

  /**
   * The characters of the text in `field`, in the order of MathLive's model: which quotation marks it holds,
   * as its LaTeX writes `”` and two `’` alike (`TextModeLatex`, #1770). `undefined` if MathLive has not built
   * the field, or if its model lacks what is read here.
   */
  static textCharactersOf(field: MathfieldElement): TextCharacter[] | undefined {
    const model = MathliveModel.of(field);
    const atoms: unknown = model && Reflect.get(model, 'atoms');
    if (!Array.isArray(atoms)) return undefined;
    return (atoms as unknown[])
      .filter(MathliveModel.isTextAtom)
      .map(atom => ({ character: atom.value, inOrder: MathliveModel.isInBodiesAndCells(atom) }));
  }

  /** Whether `atom` is a character of text, the way MathLive's model holds one. */
  private static isTextAtom(atom: unknown): atom is ModelAtom & { value: string } {
    return typeof atom === 'object' && atom !== null &&
      Reflect.get(atom, 'type') === 'text' && typeof Reflect.get(atom, 'value') === 'string';
  }

  private static isInBodiesAndCells(atom: ModelAtom): boolean {
    for (let current: ModelAtom | undefined = atom; current?.parent; current = current.parent) {
      if (current.parentBranch !== 'body' && !Array.isArray(current.parentBranch)) return false;
    }
    return true;
  }

  /**
   * MathLive's internal field of `field`, for what its public API does not offer: switching undo recording
   * off around a change, and what MathLive does after the selection changed (#1757). `undefined` if
   * MathLive has not built it, or if it lacks a method used here.
   */
  static internalsOf(field: MathfieldElement): MathfieldInternals | undefined {
    const mathfield: unknown = Reflect.get(field, '_mathfield');
    if (typeof mathfield !== 'object' || mathfield === null) return undefined;
    const hasMethods = ['stopRecording', 'startRecording', 'onSelectionDidChange']
      .every(method => typeof Reflect.get(mathfield, method) === 'function');
    return hasMethods ? mathfield as MathfieldInternals : undefined;
  }

  /**
   * The selection of `field`, from its start to its end, if it is all of one part of a structure, such as the
   * base of a log, the body of a root or the numerator of a fraction -- its box alone included. Not all of the
   * field, which is no part; nor a line of a multi-line field, whose lines are the cells of the field itself.
   */
  static selectedPart(field: MathfieldElement): [number, number] | undefined {
    if (field.selectionIsCollapsed || field.selection.ranges.length !== 1) return undefined;
    const model = MathliveModel.of(field);
    const [anchor, focus] = field.selection.ranges[0];
    const [start, end] = [Math.min(anchor, focus), Math.max(anchor, focus)];
    /* A range runs from the atom before its first one to its last one: at the start of a part, that is the
       part's invisible first atom. MathLive lists the atoms of a fraction or a root before the structure
       itself, so the atom after the start may be inside the first of them, and an offset inside the last of
       them may start a range that ends behind it. */
    const before = model?.at(start);
    const last = model?.at(end);
    const structure = before?.parent;
    // The field itself has no parent; MathLive does not widen to a prompt either
    if (before?.type !== 'first' || !last || !structure?.parent || structure.type === 'prompt') return undefined;
    if (last.parent !== structure || last.parentBranch !== before.parentBranch || last.rightSibling) {
      return undefined;
    }
    return [start, end];
  }
}
