import { addElement, clickButtonDialog, setID } from '../tests/util';
import { addHotspot } from '../tests/helpers/hotspot-util';
import { blurFocus, narrowFirstPage, uploadPicture } from './help-util';

/* Screenshots for help/<language>/hotspot-image.md (#1856). Areas on a picture exist in the expert mode only. The
   picture is drawn by the scene. */
describe('Help: areas on a picture', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    narrowFirstPage(true);
    cy.stubFileInput();
  });

  it('shows a picture with two areas and its settings', () => {
    addElement('Bildbereiche', 'Auswahl');
    uploadPicture('triangle', '#e53935');
    clickButtonDialog('Speichern');
    setID('ecken');
    addHotspot({
      top: 10, left: 70, width: 30, height: 30
    });
    addHotspot({
      top: 130, left: 5, width: 30, height: 30, shape: 'Ellipse'
    });
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('aspect-editor-section-view').first().screenshot('hotspot-image-section');
    cy.get('aspect-element-properties').screenshot('hotspot-image-editor');
  });
});
