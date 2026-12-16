import { clickButtonDialog, setExpertMode, setID } from '../tests/util';
import { addGenericOption, openAssistant, typeInRichTextEditor } from '../tests/helpers/assistant-util';
import {
  blurFocus, clearNewOptionFields, screenshotDialog, scrollPanelToTop
} from './help-util';

/* Screenshots for help/<language>/radio.md (#1856): the MC assistant and the settings of the radio buttons it makes,
   in the simple mode. The unit is invented. */
describe('Help: radio buttons', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    setExpertMode(false);
  });

  it('fills in the MC assistant', () => {
    openAssistant('MC');
    cy.get('mat-dialog-container').contains('button', 'Text').click();
    typeInRichTextEditor('Welches dieser Tiere legt Eier?');
    ['Huhn', 'Hund', 'Katze'].forEach(animal => addGenericOption(animal, 'Neue Option'));
    clearNewOptionFields();
    cy.get('mat-dialog-container .mat-mdc-dialog-content').scrollTo('top');
    blurFocus();
    screenshotDialog('radio-assistant', 1000);
    clickButtonDialog('Bestätigen');
  });

  it('shows the settings of the radio buttons in the simple mode', () => {
    cy.get('aspect-editor-dynamic-overlay:has(aspect-radio-button-group)').first().click();
    setID('eier');
    scrollPanelToTop();
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('aspect-element-properties').screenshot('radio-editor');
  });
});
