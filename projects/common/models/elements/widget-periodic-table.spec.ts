import { WidgetPeriodicTableElement } from 'common/models/elements/widget-periodic-table';

describe('WidgetPeriodicTableElement', () => {
  /* The player stores the widget's state -- the selected symbols -- as the element's value, so the
     variable reported to the host has to be one that carries a string. Inherited from `UIElement`, it
     said `no-value`, and the answer was not available for coding (#1463). The format tells coding that
     the string is a list of element symbols (#1471). */
  it('should report its answer as one string variable of element symbols', () => {
    const element = new WidgetPeriodicTableElement({
      id: 'widget-periodic-table_1', alias: 'pse_1', type: 'widget-periodic-table'
    });

    expect(element.getVariableInfos()).toEqual([{
      id: 'widget-periodic-table_1',
      alias: 'pse_1',
      type: 'STRING',
      format: 'CHEM_ELEMENT_SYMBOLS',
      multiple: false,
      nullable: false,
      values: [],
      valuePositionLabels: [],
      valuesComplete: false
    }]);
  });

  /* With a maximum of 0 the periodic table is only there to look at and never gives an answer
     (#1488), so there is no value to code. */
  it('should report no value when nothing can be selected', () => {
    const element = new WidgetPeriodicTableElement({
      id: 'widget-periodic-table_1', alias: 'pse_1', type: 'widget-periodic-table', maxNumberOfSelections: 0
    });

    expect(element.getVariableInfos()).toEqual([expect.objectContaining({
      id: 'widget-periodic-table_1', alias: 'pse_1', type: 'NO_VALUE', format: ''
    })]);
  });

  /* The editor loads a unit without the normalizer, so a maximum stored as a string reaches the model
     as one. */
  it('should be view only with a maximum of 0 or below, however it is stored', () => {
    const viewOnly = (max: unknown): boolean => new WidgetPeriodicTableElement({
      id: 'p1', type: 'widget-periodic-table', maxNumberOfSelections: max as number
    }).isViewOnly();

    expect([0, '0', -1].map(viewOnly)).toEqual([true, true, true]);
    expect([1, '3', 118].map(viewOnly)).toEqual([false, false, false]);
  });

  /* The widget reads its maximum with `parseInt`, so a stored 0.5 offers no selection there. Read as
     more than 0 here, the editor announced a variable that never got a value (#1958). */
  it('should read a stored fraction by its whole part, as the widget does (#1958)', () => {
    const viewOnly = (max: unknown): boolean => new WidgetPeriodicTableElement({
      id: 'p1', type: 'widget-periodic-table', maxNumberOfSelections: max as number
    }).isViewOnly();

    expect([0.5, '0.5', 0.9].map(viewOnly)).toEqual([true, true, true]);
    expect([1.5, '1.5'].map(viewOnly)).toEqual([false, false]);
  });

  /* The editor loads a unit without the normalizer, so what the constructor does not copy is replaced
     by the default and written back on the next save. */
  it('should keep every stored widget setting', () => {
    const stored = {
      showInfoOrder: false,
      showInfoENeg: true,
      showInfoAMass: false,
      showInfoName: false,
      showInfoSymbol: false,
      highlightBlocks: true,
      closeOnSelection: true,
      maxNumberOfSelections: 4
    };

    const element = new WidgetPeriodicTableElement({ id: 'p1', type: 'widget-periodic-table', ...stored });

    expect(element).toEqual(expect.objectContaining(stored));
  });
});
