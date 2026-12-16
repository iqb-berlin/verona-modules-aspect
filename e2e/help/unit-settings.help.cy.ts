import { setExpertMode } from '../tests/util';
import { blurFocus } from './help-util';

/* Screenshot for help/<language>/unit-settings.md (#1865): the cog menu with section numbering switched on. */
describe('Help: unit settings', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    setExpertMode(false);
  });

  it('shows the unit settings', () => {
    cy.get('.unit-settings-button').click();
    cy.get('.mat-mdc-menu-panel').should('be.visible').contains('mat-checkbox', 'Nummerierung aktivieren').click();
    cy.get('.numbering-box').should('exist');
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('.mat-mdc-menu-panel').screenshot('unit-settings-menu');
    cy.get('body').type('{esc}');
  });
});
