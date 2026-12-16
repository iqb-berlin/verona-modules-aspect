import { clickButtonDialog, setExpertMode } from '../tests/util';
import { addGenericOption, openAssistant, typeInRichTextEditor } from '../tests/helpers/assistant-util';
import { blurFocus, clearNewOptionFields } from './help-util';

/* Screenshots for help/<language>/likert.md (#1856): the CMC assistant and the dialog of one row of the options
   table it makes, where the row gets its ID. The unit is invented. */
describe('Help: options table', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    setExpertMode(false);
  });

  it('fills in the CMC assistant', () => {
    openAssistant('CMC');
    typeInRichTextEditor('Stimmt das?');
    ['stimmt', 'stimmt nicht'].forEach(option => addGenericOption(option, 'Neue Option'));
    ['Wale sind Fische.', 'Spinnen haben acht Beine.'].forEach(row => addGenericOption(row, 'Neue Zeile'));
    clearNewOptionFields();
    cy.get('mat-dialog-container').contains('h3', 'Optionen').scrollIntoView();
    blurFocus();
    cy.get('mat-dialog-container').screenshot('likert-assistant');
    clickButtonDialog('Bestätigen');
  });

  it('shows the dialog of a row', () => {
    cy.get('aspect-editor-dynamic-overlay:has(aspect-likert)').first().click();
    cy.get('aspect-ui-element-properties').contains('.option-draggable', 'Wale sind Fische.')
      .contains('button', 'build').click();
    cy.get('aspect-likert-row-edit-dialog').contains('mat-form-field', 'ID').find('input').clear().type('wale');
    blurFocus();
    // The dialog opens with an animation; taken too early, the picture shows the page behind it.
    cy.get('mat-dialog-container:has(aspect-likert-row-edit-dialog)').should('be.visible').wait(500)
      .screenshot('likert-row-dialog');
    cy.get('mat-dialog-container').contains('button', 'Abbrechen').click();
  });
});
