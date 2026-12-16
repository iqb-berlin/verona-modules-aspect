import { clickButtonDialog, setExpertMode, setID } from '../tests/util';
import { addOptionViaFormField, openAssistant, typeInRichTextEditor } from '../tests/helpers/assistant-util';
import {
  blurFocus, clearNewOptionFields, screenshotDialog, scrollPanelToTop
} from './help-util';

/* Screenshots for help/<language>/checkbox.md (#1856): the assistant for checkboxes and the settings of one of the
   checkboxes it makes, in the simple mode. The unit is invented. */
describe('Help: checkbox', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    setExpertMode(false);
  });

  it('fills in the assistant for checkboxes', () => {
    openAssistant('Kontrollkästchen');
    typeInRichTextEditor('Welche Zahlen sind gerade?');
    ['2', '7', '10'].forEach(number => addOptionViaFormField(number));
    clearNewOptionFields();
    blurFocus();
    screenshotDialog('checkbox-assistant', 1000);
    clickButtonDialog('Bestätigen');
  });

  it('shows the settings of a checkbox in the simple mode', () => {
    cy.get('aspect-editor-dynamic-overlay:has(aspect-checkbox)').first().click();
    setID('zahl_2');
    scrollPanelToTop();
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('aspect-element-properties').screenshot('checkbox-editor');
  });
});
