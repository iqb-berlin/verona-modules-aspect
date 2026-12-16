import { addElement, setID } from '../tests/util';
import { blurFocus } from './help-util';

/* Screenshot for help/<language>/button.md (#1857): the settings of a button with its action. The button exists in the
   expert mode only. */
describe('Help: button', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
  });

  it('shows the settings of a button', () => {
    addElement('Knopf', 'Sonstige');
    setID('weiter');
    cy.get('aspect-ui-element-properties').contains('mat-form-field', 'Aktion').find('mat-select').click();
    cy.get('.cdk-overlay-container').contains('mat-option', 'Seitennavigation').click();
    cy.get('aspect-ui-element-properties').contains('legend', 'Aktion').scrollIntoView();
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('aspect-element-properties').screenshot('button-editor');
  });
});
