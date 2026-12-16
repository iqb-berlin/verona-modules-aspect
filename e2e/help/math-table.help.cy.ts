import { clickButtonDialog } from '../tests/util';
import { openAssistant, selectOptionInDialog, typeInDialogInput } from '../tests/helpers/assistant-util';
import { blurFocus, narrowFirstPage } from './help-util';

/* Screenshots for help/<language>/math-table.md (#1855): the assistant for calculation boxes and the section it makes,
   in the simple mode. The numbers are invented. */
describe('Help: calculation boxes', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    narrowFirstPage(false);
  });

  it('fills in the assistant and shows its section', () => {
    openAssistant('Rechenkästchen');
    selectOptionInDialog('Operation auswählen', 'Addition');
    typeInDialogInput('345', 0);
    typeInDialogInput('128', 1);
    blurFocus();
    cy.get('mat-dialog-container').screenshot('math-table-assistant');
    clickButtonDialog('Bestätigen');
    cy.get('aspect-editor-section-view').first().screenshot('math-table-section');
  });
});
