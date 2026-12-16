import {
  clickButtonDialog, setCheckbox, setDialogCheckbox, setExpertMode, setID, VISIBLE_KEYBOARD_LAYER
} from '../tests/util';
import { openAssistant, typeInRichTextEditor } from '../tests/helpers/assistant-util';
import { screenshotDialog } from './help-util';

/** A click leaves a focus ring on the checkbox it hit, which would be in the picture. */
function blurFocus(): void {
  cy.document().then(document => (document.activeElement as HTMLElement | null)?.blur());
}

/* Screenshots for help/<language>/math-field.md (#1852). In the simple mode a formula field comes from the assistant
   for answer fields; its settings are shown there, the layouts of the keyboard in the expert mode. The keyboard
   itself appears only in the player, so its picture comes from there, with the invented unit
   e2e/fixtures/help-math-field.json. */
describe('Help: formula field', { testIsolation: false }, () => {
  context('editor', () => {
    before('opens the editor', () => {
      cy.openEditor();
      setExpertMode(false);
    });

    it('fills in the assistant for answer fields', () => {
      openAssistant('Antwortfeld(er)');
      typeInRichTextEditor('Welcher Anteil des Kuchens ist ein Stück?');
      setDialogCheckbox('Formeleingabefelder verwenden', true);
      cy.get('mat-dialog-container .mat-mdc-dialog-content').scrollTo('bottom');
      blurFocus();
      screenshotDialog('math-field-assistant', 1000);
      clickButtonDialog('Bestätigen');
    });

    it('shows the settings of the formula field in the simple mode', () => {
      cy.get('aspect-editor-dynamic-overlay:has(aspect-math-field)').first().click();
      setID('anteil');
      setCheckbox('Eingabemodus änderbar', true);
      blurFocus();
      // Clearing the ID field on the way to the new one makes the editor complain about an empty ID for a few seconds.
      cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
      cy.get('aspect-element-properties').screenshot('math-field-editor');
    });

    it('shows the layouts to choose from in the expert mode', () => {
      setExpertMode(true);
      cy.get('aspect-editor-dynamic-overlay:has(aspect-math-field)').first().click();
      cy.get('aspect-ui-element-properties')
        .contains('mat-form-field', 'Formeleingabelayouts auswählen').find('mat-select').click();
      cy.get('.cdk-overlay-container mat-option').should('have.length', 6);
      cy.get('aspect-element-properties').screenshot('math-field-layouts');
      cy.get('body').type('{esc}');
    });
  });

  context('player', () => {
    before('opens the player with the unit', () => {
      // The player keeps its content narrow; a window as wide as a picture may be shows it with its keyboard (#1865).
      cy.viewport(560, 760);
      cy.openPlayer();
      cy.loadUnit('help-math-field.json');
    });

    it('shows the keyboard of the chosen layouts', () => {
      cy.get('[data-element-id="anteil"] math-field').shadow().find('.ML__content').click();
      cy.get(`${VISIBLE_KEYBOARD_LAYER} .MLK__keycap`).should('contain', '7');
      cy.screenshot('math-field-player', { capture: 'viewport' });
    });
  });
});
