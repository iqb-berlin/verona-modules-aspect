import {
  blurFocus, inventedElement, inventedUnit, screenshotDialog
} from './help-util';

/* Screenshot for help/<language>/unit-hints.md (#1865): the hints of an invented unit with two names the editor
   would no longer let anyone give, one with an umlaut and one with a space. */
describe('Help: unit hints', { testIsolation: false }, () => {
  before('opens the editor with an invented unit', () => {
    cy.openEditor();
    cy.sendEditorStartCommand(inventedUnit([[
      inventedElement('text-field', 'text-field_1', 'Geburtsmonat_März', 1),
      inventedElement('text-field', 'text-field_2', 'Haus Nummer', 2),
      inventedElement('text-field', 'text-field_3', 'strasse', 3)
    ]]));
  });

  it('shows the dialog Hinweise zur Aufgabe', () => {
    cy.get('mat-dialog-container').should('contain.text', 'Ungültige Variablennamen');
    cy.get('mat-dialog-container .finding-row').should('have.length', 2);
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    screenshotDialog('unit-hints-dialog', 1000);
  });
});
