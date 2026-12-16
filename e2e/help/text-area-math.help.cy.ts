import {
  clickButtonDialog, setDialogCheckbox, setExpertMode, setID
} from '../tests/util';
import { openAssistant, typeInRichTextEditor } from '../tests/helpers/assistant-util';
import { blurFocus, scrollPanelToTop } from './help-util';

/* Screenshot for help/<language>/text-area-math.md (#1855): the settings of a formula area, which the assistant for
   answer fields makes with "Mehrzeilig" and "Formeleingabefelder verwenden", in the simple mode. */
describe('Help: formula area', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    setExpertMode(false);
  });

  it('shows the settings of a formula area in the simple mode', () => {
    openAssistant('Antwortfeld(er)');
    typeInRichTextEditor('Erkläre, wie du die Gleichung löst.');
    cy.contains('mat-radio-button', 'Mehrzeilig').click();
    setDialogCheckbox('Formeleingabefelder verwenden', true);
    clickButtonDialog('Bestätigen');
    cy.get('aspect-editor-dynamic-overlay:has(aspect-text-area-math)').first().click();
    setID('loesungsweg');
    scrollPanelToTop();
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('aspect-element-properties').screenshot('text-area-math-editor');
  });
});
