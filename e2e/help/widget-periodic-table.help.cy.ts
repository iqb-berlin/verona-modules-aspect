import { addElement, setID } from '../tests/util';
import { blurFocus } from './help-util';

/* Screenshot for help/<language>/widget-periodic-table.md (#1858): the settings of a periodic table. The element
   exists in the expert mode only. */
describe('Help: periodic table', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
  });

  it('shows the settings of a periodic table', () => {
    addElement('Periodensystem', 'Widgets');
    setID('edelgas');
    cy.get('aspect-ui-element-properties').contains('legend', 'Periodensystem').scrollIntoView();
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('aspect-element-properties').screenshot('widget-periodic-table-editor');
  });
});
