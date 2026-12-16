import { setExpertMode } from '../tests/util';
import { askForCheckboxInNewSection, blurFocus, screenshotDialog } from './help-util';

/* Screenshot for help/<language>/visibility-rules.md (#1865): the dialog of a section that appears once a checkbox is
   ticked. */
describe('Help: visibility of sections', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    setExpertMode(true);
  });

  it('shows the dialog with one condition', () => {
    askForCheckboxInNewSection('zustimmung');
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    screenshotDialog('visibility-rules-dialog', 1000);
  });
});
