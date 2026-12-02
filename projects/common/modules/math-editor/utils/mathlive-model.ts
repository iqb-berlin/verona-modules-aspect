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
  /** The base of a log, if it has one. */
  subscript?: unknown;
  parent?: ModelAtom;
  /** Which branch of its parent the atom is in, e.g. `body` or `above`. */
  parentBranch?: unknown;
  hasEmptyBranch(branch: unknown): boolean;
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
}
