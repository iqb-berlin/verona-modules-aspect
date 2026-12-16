import {
  addElement, editElementConfigDialog, setExpertMode, setID
} from '../tests/util';
import {
  blurFocus, narrowFirstPage, screenshotDialog, uploadTone
} from './help-util';

/* Screenshots for help/<language>/audio.md (#1854): the import dialog a loaded file goes through (#1688), an audio on
   the page, made in the simple mode, and the dialog of its media options in the expert mode. The sound is made by the
   scene. */
describe('Help: audio', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    narrowFirstPage(false);
    cy.stubFileInput();
  });

  it('shows the import of the file', () => {
    addElement('Audio', 'Medium');
    uploadTone('ton.wav');
    // Saving waits for the first conversion, which also brings the size the dialog shows.
    cy.get('aspect-audio-import-dialog .save-button', { timeout: 15000 }).should('not.be.disabled');
    screenshotDialog('audio-import-dialog', 700, 'mat-dialog-container:has(aspect-audio-import-dialog)');
    cy.get('aspect-audio-import-dialog .save-button').click();
    cy.get('aspect-audio-import-dialog').should('not.exist');
  });

  it('shows the audio on the page', () => {
    cy.get('aspect-ui-element-properties').should('be.visible');
    setID('hoertext');
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('aspect-editor-section-view').first().screenshot('audio-section');
  });

  it('shows the media options in the expert mode', () => {
    setExpertMode(true);
    cy.get('aspect-editor-dynamic-overlay:has(aspect-audio)').first().click();
    editElementConfigDialog();
    cy.wait(1000);
    cy.get('mat-dialog-container:has(aspect-player-edit-dialog)').screenshot('audio-player-dialog');
  });
});
