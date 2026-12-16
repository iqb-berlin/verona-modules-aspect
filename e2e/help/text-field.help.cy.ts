import { clickButtonDialog, setExpertMode, setID } from '../tests/util';
import { openAssistant, typeInRichTextEditor } from '../tests/helpers/assistant-util';
import { blurFocus, scrollPanelToTop } from './help-util';

/* Screenshots for help/<language>/text-field.md (#1855): the assistant for answer fields and the settings of the
   text field it makes, in the simple mode. The unit is invented. */
describe('Help: text field', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    setExpertMode(false);
  });

  it('fills in the assistant for answer fields', () => {
    openAssistant('Antwortfeld(er)');
    typeInRichTextEditor('Wie heißt die Hauptstadt von Italien?');
    blurFocus();
    cy.get('mat-dialog-container').screenshot('text-field-assistant');
    clickButtonDialog('Bestätigen');
  });

  it('shows the settings of the text field in the simple mode', () => {
    cy.get('aspect-editor-dynamic-overlay:has(aspect-text-field)').first().click();
    setID('hauptstadt');
    scrollPanelToTop();
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('aspect-element-properties').screenshot('text-field-editor');
  });
});
