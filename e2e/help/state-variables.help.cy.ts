import { setExpertMode } from '../tests/util';
import { blurFocus } from './help-util';

/* Screenshot for help/<language>/state-variables.md (#1865): the dialog with two state variables and their starting
   values. */
describe('Help: state variables', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    setExpertMode(true);
  });

  it('shows the dialog Zustandsvariablen verwalten', () => {
    cy.contains('button', 'Zustandsvariable').click({ force: true });
    cy.get('mat-dialog-container').should('be.visible');
    [['hinweis_gesehen', '0'], ['lesepfad', 'kurz']].forEach(([id, value], index) => {
      cy.get('mat-dialog-container').find('.add-button').click();
      cy.get('aspect-state-variable-editor').eq(index).contains('mat-form-field', 'ID').find('input')
        .clear()
        .type(id);
      cy.get('aspect-state-variable-editor').eq(index).contains('mat-form-field', 'Wert').find('input')
        .type(value);
    });
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('mat-dialog-container').screenshot('state-variables-dialog');
  });
});
