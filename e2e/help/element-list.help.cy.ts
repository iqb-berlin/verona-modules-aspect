import { setExpertMode } from '../tests/util';
import {
  blurFocus, inventedElement, inventedUnit, screenshotDialog
} from './help-util';

/* Screenshot for help/<language>/element-list.md (#1865): the overview of a small invented unit with two pages. */
describe('Help: overview of the elements', { testIsolation: false }, () => {
  before('opens the editor with an invented unit', () => {
    cy.openEditor();
    setExpertMode(true);
    cy.sendEditorStartCommand(inventedUnit([
      [
        inventedElement('text', 'text_1', 'einleitung', 1, { text: '<p>Lies die Fragen genau.</p>' }),
        inventedElement('text-field', 'text-field_1', 'wohnort', 2)
      ],
      [
        inventedElement('checkbox', 'checkbox_1', 'zustimmung', 1),
        inventedElement('text-area', 'text-area_1', 'begruendung', 2)
      ]
    ]));
  });

  it('shows the overview', () => {
    cy.get('.unit-settings-button').click();
    cy.get('.mat-mdc-menu-panel').contains('Elementliste öffnen').click({ force: true });
    cy.get('mat-dialog-container').should('be.visible').and('contain.text', 'begruendung');
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    screenshotDialog('element-list', 1600);
  });
});
