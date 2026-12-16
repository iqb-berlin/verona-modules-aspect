import { addElement, setExpertMode, setID } from '../tests/util';
import { blurFocus, scrollPanelToTop } from './help-util';

/* Screenshot for help/<language>/text.md (#1854): the settings of a text in the simple mode. */
describe('Help: text', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    setExpertMode(false);
  });

  it('shows the settings of a text in the simple mode', () => {
    addElement('Text', 'Medium');
    setID('einleitung');
    scrollPanelToTop();
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('aspect-element-properties').screenshot('text-editor');
  });
});
