import { clickButtonDialog, setExpertMode, setID } from '../tests/util';
import { openAssistant, typeInRichTextEditor } from '../tests/helpers/assistant-util';
import { blurFocus } from './help-util';

/* Screenshot for help/<language>/text-area.md (#1855): the settings of a text area the assistant for answer fields
   makes with "Mehrzeilig", in the simple mode. The unit is invented. */
describe('Help: text area', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    setExpertMode(false);
  });

  it('shows the settings of a text area in the simple mode', () => {
    openAssistant('Antwortfeld(er)');
    typeInRichTextEditor('Beschreibe, wie ein Regenbogen entsteht.');
    cy.contains('mat-radio-button', 'Mehrzeilig').click();
    clickButtonDialog('Bestätigen');
    cy.get('aspect-editor-dynamic-overlay:has(aspect-text-area)').first().click();
    setID('regenbogen');
    cy.get('aspect-ui-element-properties').contains('mat-checkbox', 'Dynamische Zeilen').scrollIntoView();
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('aspect-element-properties').screenshot('text-area-editor');
  });
});
