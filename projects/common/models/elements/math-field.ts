import { InputElement } from 'common/models/elements/element';
import { VariableInfo } from '@iqbspecs/variable-info/variable-info.interface';
import {
  BasicStyles, DimensionProperties, PositionProperties, PropertyGroupGenerators
} from 'common/models/elements/property-group-interfaces';
import { environment } from 'common/environment';
import { AbstractIDService } from 'common/models/id-interfaces';
import {
  InputElementProperties, MathKeyboardPreset, MathKeyboardProperties, MultiLineTextProperties
} from 'common/models/input-element-interfaces';
import { UIElementType } from 'common/models/ui-element-interfaces';
import { InstantiationEror } from 'common/classes/instantiation-error';

import { ELEMENT_DEFAULTS } from 'common/models/elements/element-registry';

export class MathFieldElement extends InputElement implements MathFieldProperties {
  type: UIElementType = 'math-field';
  enableModeSwitch: boolean = ELEMENT_DEFAULTS['math-field'].enableModeSwitch;
  multiline: boolean = ELEMENT_DEFAULTS['math-field'].multiline;
  rowCount: number = ELEMENT_DEFAULTS['math-field'].rowCount;
  hasAutoHeight: boolean = ELEMENT_DEFAULTS['math-field'].hasAutoHeight;
  hasDynamicRowCount: boolean = ELEMENT_DEFAULTS['math-field'].hasDynamicRowCount;
  expectedCharactersCount: number = ELEMENT_DEFAULTS['math-field'].expectedCharactersCount;
  mathKeyboardPresets: MathKeyboardPreset[] =
    ELEMENT_DEFAULTS['math-field'].mathKeyboardPresets;

  position: PositionProperties = PropertyGroupGenerators.generatePositionProps();

  dimensions: DimensionProperties = PropertyGroupGenerators
    .generateDimensionProps(ELEMENT_DEFAULTS['math-field'].dimensions);

  styling: BasicStyles & {
    lineHeight: number;
  } = {
    ...PropertyGroupGenerators.generateBasicStyleProps(ELEMENT_DEFAULTS['math-field'].styling),
    lineHeight: ELEMENT_DEFAULTS['math-field'].styling.lineHeight
  };

  static icon: string = 'calculate';

  constructor(element?: Partial<MathFieldProperties>, idService?: AbstractIDService) {
    super({ type: 'math-field', ...element }, idService);
    if (isMathFieldProperties(element)) {
      if (element.enableModeSwitch !== undefined) this.enableModeSwitch = element.enableModeSwitch;
      if (element.multiline !== undefined) this.multiline = element.multiline;
      if (element.rowCount !== undefined) this.rowCount = element.rowCount;
      if (element.hasAutoHeight !== undefined) this.hasAutoHeight = element.hasAutoHeight;
      if (element.hasDynamicRowCount !== undefined) this.hasDynamicRowCount = element.hasDynamicRowCount;
      if (element.expectedCharactersCount !== undefined) this.expectedCharactersCount = element.expectedCharactersCount;
      if (element.mathKeyboardPresets !== undefined) this.mathKeyboardPresets = element.mathKeyboardPresets;
      this.position = { ...this.position, ...element.position };
      this.dimensions = { ...this.dimensions, ...element.dimensions };
      this.styling = PropertyGroupGenerators.mergeStyling(this.styling, element.styling);
    } else if (environment.strictInstantiation) {
      throw new InstantiationEror('Error at Mathfield instantiation', element);
    }
  }

  /** Without the switch the field is always in formula mode, where no line starts: Mehrzeilig goes off with it,
      rather than staying on unseen behind the disabled checkbox (#1826). */
  setProperty(property: string, value: unknown): void {
    super.setProperty(property, value);
    if (property === 'enableModeSwitch' && !value) this.multiline = false;
  }

  getVariableInfos(): VariableInfo[] {
    return [{
      id: this.id,
      alias: this.alias,
      type: 'STRING',
      format: 'LATEX',
      multiple: false,
      nullable: false,
      values: [],
      valuePositionLabels: [],
      valuesComplete: false
    }];
  }
}

export interface MathFieldProperties extends InputElementProperties, MathKeyboardProperties, MultiLineTextProperties {
  enableModeSwitch: boolean;
  /** Lets Return and the Enter key of the formula keyboard start a new line in text mode, and long text
      wrap at the field's width (#1696). Off for units stored without it. */
  multiline: boolean;
  /** Rows worked out from `expectedCharactersCount` and the width of the text rather than set as `rowCount`,
      as for the text area (#1703). Like `rowCount` and `hasAutoHeight`, only while `multiline` is on: a
      single-line field keeps the height of its one line. */
  hasDynamicRowCount: boolean;
  /** The characters a multi-line field is expected to hold, counted as they look: a formula as long as it is
      wide on the screen (#1703). */
  expectedCharactersCount: number;
  position: PositionProperties;
  dimensions: DimensionProperties;
  styling: BasicStyles & {
    lineHeight: number;
  };
}

function isMathFieldProperties(blueprint?: Partial<MathFieldProperties>): blueprint is MathFieldProperties {
  if (!blueprint) return false;
  return blueprint.type === 'math-field';
}
