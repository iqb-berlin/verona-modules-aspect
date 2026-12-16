import {
  addElement, addOption, setID, setLabelText
} from '../tests/util';
import { blurFocus, clearNewOptionFields, narrowFirstPage } from './help-util';

/* Screenshots for help/<language>/dropdown.md (#1856). A drop-down list on its own exists in the expert mode only,
   so the scene stays there. The unit is invented. */
describe('Help: drop-down list', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    narrowFirstPage(true);
  });

  it('shows a drop-down list and its settings', () => {
    addElement('Klappliste', 'Auswahl');
    setID('hauptstadt');
    setLabelText('Die Hauptstadt von Frankreich ist');
    ['Lyon', 'Paris', 'Nizza'].forEach(city => addOption(city));
    clearNewOptionFields('aspect-ui-element-properties');
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('aspect-editor-section-view').first().screenshot('dropdown-section');
    cy.get('aspect-element-properties').screenshot('dropdown-editor');
  });
});
