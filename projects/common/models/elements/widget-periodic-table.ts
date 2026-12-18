import { VariableInfo } from '@iqbspecs/variable-info/variable-info.interface';
import { UIElement } from 'common/models/elements/element';
import { PropertyGroupGenerators } from 'common/models/elements/property-group-interfaces';
import { environment } from 'common/environment';
import { AbstractIDService } from 'common/models/id-interfaces';
import { UIElementProperties, UIElementType } from 'common/models/ui-element-interfaces';
import { InstantiationEror } from 'common/classes/instantiation-error';
import { ELEMENT_DEFAULTS } from 'common/models/elements/element-registry';

export class WidgetPeriodicTableElement extends UIElement implements WidgetPeriodicTableProperties {
  type: UIElementType = 'widget-periodic-table';
  /** The button that opens the widget takes its two colours from here, and nothing else in this
     element renders a styling value -- the squares in the periodic table draw their border from the
     stylesheet, not from the model. So the declaration says two keys, not eleven: font size, weight,
     slant, underline and the four border members offered controls that did nothing (#1230). */
  styling: { backgroundColor: string; fontColor: string } = {
    backgroundColor: ELEMENT_DEFAULTS['widget-periodic-table'].styling.backgroundColor,
    fontColor: ELEMENT_DEFAULTS['widget-periodic-table'].styling.fontColor
  };

  showInfoOrder: boolean = ELEMENT_DEFAULTS['widget-periodic-table'].showInfoOrder;
  showInfoENeg: boolean = ELEMENT_DEFAULTS['widget-periodic-table'].showInfoENeg;
  showInfoAMass: boolean = ELEMENT_DEFAULTS['widget-periodic-table'].showInfoAMass;
  showInfoName: boolean = ELEMENT_DEFAULTS['widget-periodic-table'].showInfoName;
  showInfoSymbol: boolean = ELEMENT_DEFAULTS['widget-periodic-table'].showInfoSymbol;
  /** Colours each element field in the widget by its block (s, p, d, f). The answer the player shows
      next to the button is then dark grey instead of the widget's purple. */
  highlightBlocks: boolean = ELEMENT_DEFAULTS['widget-periodic-table'].highlightBlocks;
  closeOnSelection: boolean = ELEMENT_DEFAULTS['widget-periodic-table'].closeOnSelection;
  maxNumberOfSelections: number = ELEMENT_DEFAULTS['widget-periodic-table'].maxNumberOfSelections;
  state: string | null = ELEMENT_DEFAULTS['widget-periodic-table'].state;

  static icon: string = 'grid_on';

  constructor(element?: Partial<WidgetPeriodicTableProperties>, idService?: AbstractIDService) {
    super({ type: 'widget-periodic-table', ...element }, idService);
    if (isWidgetPeriodicTableProperties(element)) {
      this.styling = PropertyGroupGenerators.mergeStyling(this.styling, element.styling);
      if (element.showInfoOrder !== undefined) this.showInfoOrder = element.showInfoOrder;
      if (element.showInfoENeg !== undefined) this.showInfoENeg = element.showInfoENeg;
      if (element.showInfoAMass !== undefined) this.showInfoAMass = element.showInfoAMass;
      if (element.showInfoName !== undefined) this.showInfoName = element.showInfoName;
      if (element.showInfoSymbol !== undefined) this.showInfoSymbol = element.showInfoSymbol;
      if (element.highlightBlocks !== undefined) this.highlightBlocks = element.highlightBlocks;
      if (element.closeOnSelection !== undefined) this.closeOnSelection = element.closeOnSelection;
      if (element.maxNumberOfSelections !== undefined) this.maxNumberOfSelections = element.maxNumberOfSelections;
      if (element.state !== undefined) this.state = element.state;
    } else if (environment.strictInstantiation) {
      throw new InstantiationEror('Error at WidgetPeriodicTable instantiation', element);
    }
  }

  /** With a maximum of 0 (or below) nothing can be selected: the periodic table is only there to look
      at (#1488). Read as a number, because the editor loads a unit without the normalizer and a value
      stored as a string stays one there. And read by its whole part, as the widget reads it with
      `parseInt`: a stored 0.5 offers no selection there, so it is view only here too (#1958). `Math.trunc`
      rather than `parseInt`, which would turn an empty value into NaN instead of 0. */
  isViewOnly(): boolean {
    return Math.trunc(Number(this.maxNumberOfSelections)) <= 0;
  }

  /** The answer is the widget's `state` as the player stores it: the selected element symbols,
      separated by spaces, which VariableInfo 2.1 names `CHEM_ELEMENT_SYMBOLS` (#1471). A periodic table
      that is only there to look at gives no answer, and the variable says so. */
  getVariableInfos(): VariableInfo[] {
    if (this.isViewOnly()) return super.getVariableInfos();
    return [{ ...super.getVariableInfos()[0], type: 'STRING', format: 'CHEM_ELEMENT_SYMBOLS' }];
  }
}

export interface WidgetPeriodicTableProperties extends UIElementProperties {
  styling: { backgroundColor: string; fontColor: string };
  showInfoOrder: boolean;
  showInfoENeg: boolean;
  showInfoAMass: boolean;
  showInfoName: boolean;
  showInfoSymbol: boolean;
  highlightBlocks: boolean;
  closeOnSelection: boolean;
  maxNumberOfSelections: number;
  state: string | null;
}

function isWidgetPeriodicTableProperties(
  blueprint?: Partial<WidgetPeriodicTableProperties>): blueprint is WidgetPeriodicTableProperties {
  if (!blueprint) return false;
  return blueprint.type === 'widget-periodic-table';
}
