import { setExpertMode } from '../tests/util';
import { openAssistant, typeInRichTextEditor } from '../tests/helpers/assistant-util';
import {
  Shape, blurFocus, screenshotDialog, uploadPicture
} from './help-util';

/* Screenshot for help/<language>/radio-group-images.md (#1856): the tab "Bilder" of the MC assistant with three
   options that show a picture. The pictures are drawn by the scene. */
describe('Help: radio buttons with pictures', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    setExpertMode(false);
    cy.stubFileInput();
  });

  it('fills in the MC assistant with pictures', () => {
    openAssistant('MC');
    cy.get('mat-dialog-container').contains('button', 'Bilder').click();
    typeInRichTextEditor('Welche Form hat drei Ecken?');
    const options: [string, Shape, string][] = [
      ['Kreis', 'circle', '#1e88e5'], ['Quadrat', 'square', '#43a047'], ['Dreieck', 'triangle', '#e53935']
    ];
    options.forEach(([name, shape, color]) => {
      cy.get('mat-dialog-container').find('aspect-option-list-panel').contains('mat-icon', 'image').click();
      cy.get('aspect-label-edit-dialog').find('aspect-rich-text-editor .ProseMirror').click()
        .type(`{selectall}{backspace}${name}`);
      cy.get('aspect-label-edit-dialog').contains('button', 'Bild laden').click();
      uploadPicture(shape, color);
      cy.get('aspect-image-resize-dialog').contains('button', 'Speichern').click();
      cy.get('aspect-label-edit-dialog').contains('button', 'Speichern').click();
      cy.get('aspect-label-edit-dialog').should('not.exist');
    });
    cy.get('mat-dialog-container').contains('h3', 'Optionen').scrollIntoView();
    blurFocus();
    screenshotDialog('radio-group-images-assistant', 1000);
  });
});
