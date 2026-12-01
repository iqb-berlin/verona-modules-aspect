import { Hotspot } from 'common/models/elements/hotspot-image';
import { MathTableRow } from 'common/models/elements/math-table';
import { TextAreaMath } from 'common/models/elements/text-area-math';
import { Markable } from 'player/src/app/models/markable.interface';
import { TextLabel } from 'common/models/label-interfaces';
import { GeometryValue } from 'common/models/geometry-interfaces';
import { UIElementProperties } from 'common/models/ui-element-interfaces';

export type InputElementValue =
  Markable[] |
  TextLabel[] |
  Hotspot[] |
  MathTableRow[] |
  TextAreaMath[] |
  GeometryValue |
  string[] |
  string |
  number[] |
  number |
  boolean[] |
  boolean |
  null;

/** Text inputs spanning several lines: text area, math text area. */
export interface MultiLineTextProperties {
  rowCount: number;
  hasAutoHeight: boolean;
}

/** Inputs offering the formula keyboard: math field, math text area. */
export interface MathKeyboardProperties {
  mathKeyboardPresets: MathKeyboardPreset[];
}

export interface InputElementProperties extends UIElementProperties {
  label?: string;
  value: InputElementValue;
  required: boolean;
  requiredWarnMessage: string;
  readOnly: boolean;
}

export interface ValueChangeElement {
  id: string;
  value: InputElementValue;
}

export type InputAssistancePreset = null | 'french' | 'numbers' | 'decimals' | 'numbersAndOperators' |
'numbersAndBasicOperators' | 'comparisonOperators' | 'chemicalEquation' | 'squareDashDot' | 'placeValue' |
'space' | 'comma' | 'custom';

export const INPUT_ASSISTANCE_CUSTOM_STYLES = ['small', 'medium', 'large'] as const;
export type InputAssistanceCustomStyle = typeof INPUT_ASSISTANCE_CUSTOM_STYLES[number];

export const MATH_KEYBOARD_PRESETS = ['math', 'symbols', 'physics', 'latin', 'german', 'greek'] as const;
export type MathKeyboardPreset = typeof MATH_KEYBOARD_PRESETS[number];

/** The presets of text in a math field whose input mode can be switched (#1692): the Latin and the German
    letters (#1691). All others, the Greek letters as well, are presets of formulas, as their keys insert
    formulas. The keyboard opens text mode on the first of them, and the editor warns while the mode can be
    switched and either group is missing. */
export const TEXT_MATH_KEYBOARD_PRESETS: readonly MathKeyboardPreset[] = ['latin', 'german'];

export interface KeyInputElementProperties {
  inputAssistancePreset: InputAssistancePreset;
  inputAssistancePosition: 'floating' | 'right';
  inputAssistanceFloatingStartPosition: 'startBottom' | 'endCenter';
  showSoftwareKeyboard: boolean;
  addInputAssistanceToKeyboard: boolean;
  hideNativeKeyboard: boolean;
  keyStyle: 'round' | 'square'
  hasArrowKeys: boolean;
}

export interface TextInputElementProperties extends KeyInputElementProperties, InputElementProperties {
  inputAssistanceCustomKeys: string;
  inputAssistanceCustomStyle: 'small' | 'medium' | 'large'
  restrictedToInputAssistanceChars: boolean;
  hasBackspaceKey: boolean;
}
