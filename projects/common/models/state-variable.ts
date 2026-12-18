import { VariableInfo } from '@iqbspecs/variable-info/variable-info.interface';

/**
 * What a state variable is in a stored unit: three strings. The class adds `getVariableInfo` to them,
 * which is why `UnitProperties` names this and not the class -- what comes out of the normalizer is
 * plain data, and a properties interface that demands a class forces a cast at the one seam #1198 is
 * about.
 */
export interface StateVariableProperties {
  id: string;
  alias: string;
  value: string;
}

export class StateVariable implements StateVariableProperties {
  id: string;
  alias: string;
  value: string;

  constructor(id: string, alias: string, value: string) {
    this.id = id;
    this.alias = alias;
    this.value = value;
  }

  /**
   * Whether the player keeps a variable of its own under this alias: `section-<page>-<section>`, counted from 0,
   * remembers that a section with visibility rules has been shown (`SectionVisibilityHandlingDirective`). A state
   * variable under the same alias takes that memory over when the unit is resumed, and a section already shown is
   * hidden again (#1926).
   */
  static isReservedAlias(alias: string): boolean {
    return /^section-\d+-\d+$/.test(alias);
  }

  getVariableInfo(): VariableInfo {
    return {
      id: this.id,
      alias: this.alias,
      type: 'NO_VALUE',
      format: '',
      multiple: false,
      nullable: false,
      values: [],
      valuePositionLabels: [],
      valuesComplete: false
    };
  }
}
