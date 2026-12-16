import {
  addElement, setExpertMode, setID, switchToPositionTab
} from '../tests/util';
import { blurFocus } from './help-util';

/* Screenshots for help/<language>/properties-panel.md (#1865): the tabs the expert mode adds to the properties panel,
   for a text field in a section with dynamic layout. */
describe('Help: properties panel', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    setExpertMode(true);
  });

  it('shows the tab position and size', () => {
    addElement('Eingabefeld', 'Eingabe');
    setID('wohnort');
    switchToPositionTab();
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('aspect-element-properties').screenshot('properties-position');
  });

  it('shows the tab styling', () => {
    cy.get('aspect-element-properties').contains('.mat-mdc-tab', 'palette').click();
    cy.get('aspect-element-style-properties').should('be.visible');
    blurFocus();
    cy.get('aspect-element-properties').screenshot('properties-styling');
  });
});
