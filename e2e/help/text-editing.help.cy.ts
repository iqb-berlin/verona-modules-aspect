import { addElement, setExpertMode } from '../tests/util';
import { blurFocus, screenshotDialog } from './help-util';

/* Screenshot for help/<language>/text-editing.md (#1865): the text dialog with a short invented reading text. */
describe('Help: editing texts', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    setExpertMode(false);
  });

  it('shows the text dialog', () => {
    addElement('Text', 'Medium');
    cy.get('aspect-element-properties').contains('edit').click();
    cy.get('mat-dialog-container .ProseMirror').click()
      .type('{selectall}{backspace}Der Wasserkreislauf{enter}Wasser verdunstet über dem Meer, steigt als Dampf auf ' +
        'und bildet Wolken. Als Regen fällt es zurück auf die Erde.');
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    screenshotDialog('text-dialog', 1000);
  });
});
