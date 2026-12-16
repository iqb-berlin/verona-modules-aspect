import { addElement, setExpertMode, setID } from '../tests/util';
import { addList, connectLists } from '../tests/helpers/droplist-util';
import { narrowFirstPage, screenshotDialog } from './help-util';

/* Screenshots for help/<language>/cloze.md (#1852). The unit is invented: a cloze with a text field and a drop list,
   filled from a word list outside the text. The unit is built in the expert mode, which the word list needs; what
   the chapter shows of the page and of the gap's settings is taken in the simple mode. */
describe('Help: cloze', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    narrowFirstPage(true);
  });

  it('writes the text with two gaps', () => {
    addList('Wörter', ['Bau', 'Nest', 'Höhle'], {}, 'woerter');
    addElement('Lückentext', 'Verbund', 'fuchs');
    cy.get('aspect-ui-element-properties').contains('button', 'edit').click();
    cy.get('mat-dialog-container .ProseMirror').should('be.visible');
    cy.get('.ProseMirror p').clear();
    cy.get('.ProseMirror p').type('Ein junger Fuchs heißt ');
    cy.get('mat-dialog-content').find('button').contains('Eingabefeld').click();
    cy.get('.ProseMirror p').type('. Er wohnt in einem ');
    cy.get('mat-dialog-content').find('button').contains('Ablegeliste').click();
    cy.get('.ProseMirror p').type('.');
    screenshotDialog('cloze-text-dialog', 1000);
    cy.contains('button', 'Speichern').click();
    cy.get('mat-dialog-container').should('not.exist');
  });

  it('connects the word list to the gap', () => {
    cy.get('aspect-drop-list').last().click({ force: true });
    setID('wohnort');
    connectLists('woerter', 'wohnort');
    // Clearing the ID field on the way to the new one makes the editor complain about an empty ID for a few seconds.
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
  });

  it('shows the cloze in the editor', () => {
    setExpertMode(false);
    cy.get('aspect-editor-page-view').contains('Ein junger Fuchs').click({ force: true });
    cy.get('aspect-ui-element-properties').contains('mat-form-field', 'ID').find('input')
      .should('have.value', 'fuchs');
    cy.get('aspect-editor-section-view').first().screenshot('cloze-editor');
  });

  it('shows the settings of the drop list in the text', () => {
    cy.get('aspect-drop-list').last().click({ force: true });
    cy.get('aspect-ui-element-properties').contains('mat-form-field', 'ID').find('input')
      .should('have.value', 'wohnort');
    cy.get('aspect-element-properties').screenshot('cloze-drop-list');
  });
});
