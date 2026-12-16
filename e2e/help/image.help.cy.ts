import { addElement, clickButtonDialog, setID } from '../tests/util';
import { blurFocus, uploadPicture } from './help-util';

/* Screenshot for help/<language>/image.md (#1854): the settings of a picture in the expert mode, with the magnifier.
   The picture is drawn by the scene. */
describe('Help: picture', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    cy.stubFileInput();
  });

  it('shows the settings of a picture in the expert mode', () => {
    addElement('Bild', 'Medium');
    uploadPicture('circle', '#43a047');
    clickButtonDialog('Speichern');
    setID('kreis');
    cy.get('aspect-ui-element-properties').contains('Lupe').scrollIntoView();
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('aspect-element-properties').screenshot('image-editor');
  });
});
