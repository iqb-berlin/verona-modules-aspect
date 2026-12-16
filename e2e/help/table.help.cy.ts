import { addElement, setExpertMode, setID } from '../tests/util';
import { blurFocus, scrollPanelToTop } from './help-util';

/* Screenshot for help/<language>/table.md (#1857): the settings of a table in the simple mode. */
describe('Help: table', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    setExpertMode(false);
  });

  it('shows the settings of a table in the simple mode', () => {
    addElement('Tabelle', 'Verbund');
    setID('wetter');
    scrollPanelToTop();
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('aspect-element-properties').screenshot('table-editor');
  });
});
