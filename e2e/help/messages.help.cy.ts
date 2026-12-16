import { setExpertMode } from '../tests/util';
import { askForCheckboxInNewSection, blurFocus, screenshotDialog } from './help-util';

/* Screenshot for help/<language>/messages.md (#1865): the question before deleting a checkbox that a visibility
   condition asks about. */
describe('Help: messages and questions', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    setExpertMode(true);
  });

  it('shows the question before deleting, with the reference', () => {
    askForCheckboxInNewSection('zustimmung');
    cy.get('mat-dialog-container').contains('button', 'Speichern').click();
    cy.get('mat-dialog-container').should('not.exist');
    cy.get('aspect-editor-dynamic-overlay:has(aspect-checkbox)').first().click();
    cy.contains('button', 'Element löschen').click();
    cy.get('mat-dialog-container').should('contain.text', 'Sichtbarkeitsbedingung');
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    screenshotDialog('delete-references', 900);
    cy.get('mat-dialog-container').contains('button', 'Abbrechen').click();
  });
});
