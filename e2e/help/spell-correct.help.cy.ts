import { addElement, setID, setLabelText } from '../tests/util';
import { blurFocus, narrowFirstPage } from './help-util';

/* Screenshots for help/<language>/spell-correct.md (#1855). The element exists in the expert mode only. The word is
   invented. */
describe('Help: correct a word', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    narrowFirstPage(true);
  });

  it('shows the element and its settings', () => {
    addElement('Wort korrigieren', 'Eingabe');
    setID('fahrrad');
    setLabelText('Farrad');
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('aspect-editor-section-view').first().screenshot('spell-correct-section');
    cy.get('aspect-element-properties').screenshot('spell-correct-editor');
  });
});
