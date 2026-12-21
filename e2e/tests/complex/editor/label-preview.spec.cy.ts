import { uploadFile } from '../../util';

/* Three dialogs edit a label with a picture and show below what it will look like. They write into the label in
   place, so the preview has to be told (#1903). */

const label = (text: string) => ({
  text, imgSrc: null, imgFileName: '', imgPosition: 'above'
});

const positioned = (yPosition: number, height: number) => ({
  position: { xPosition: 10, yPosition },
  dimensions: { width: 600, height }
});

const unit = {
  type: 'aspect-unit-definition',
  version: '4.13.0',
  stateVariables: [],
  pages: [{
    sections: [{
      elements: [{
        type: 'drop-list',
        id: 'drop-list_1',
        alias: 'drop-list_1',
        ...positioned(10, 100),
        value: [{
          ...label('Karte'),
          id: 'value_1',
          alias: 'value_1',
          originListID: 'drop-list_1',
          originListIndex: 0,
          audioSrc: null,
          audioFileName: ''
        }]
      }, {
        type: 'radio-group-images',
        id: 'radio-group-images_1',
        alias: 'radio-group-images_1',
        label: '',
        ...positioned(130, 100),
        options: [label('Karte')]
      }, {
        type: 'likert',
        id: 'likert_1',
        alias: 'likert_1',
        ...positioned(250, 150),
        options: [label('ja')],
        rows: [{
          type: 'likert-row', id: 'likert-row_1', alias: 'likert-row_1', rowLabel: label('Karte'), columnCount: 1
        }]
      }],
      height: 450,
      dynamicPositioning: false
    }]
  }]
};

describe('The preview of a label with a picture', () => {
  beforeEach(() => {
    cy.viewport(1300, 900);
    cy.openEditor();
    cy.sendEditorStartCommand(JSON.stringify(unit));
    cy.get('aspect-editor-page-view aspect-likert').should('exist');
  });

  [
    { element: 'aspect-drop-list', id: 'drop-list_1', dialog: 'aspect-drop-list-option-edit-dialog' },
    { element: 'aspect-radio-group-images', id: 'radio-group-images_1', dialog: 'aspect-label-edit-dialog' },
    { element: 'aspect-likert', id: 'likert_1', dialog: 'aspect-likert-row-edit-dialog' }
  ].forEach(({ element, id, dialog }) => {
    it(`follows every change in the ${dialog}`, () => {
      const preview = () => cy.get(`${dialog} aspect-text-image-panel`);

      cy.get(`aspect-editor-page-view ${element}`).first().click({ force: true });
      cy.get('aspect-element-properties').should('contain.text', id);
      cy.contains('.option-draggable', 'Karte').contains('mat-icon', 'build').click();
      preview().should('contain.text', 'Karte').find('img').should('not.exist');

      cy.get(`${dialog} .ProseMirror`).first().click().type('{selectall}Neu');
      preview().should('contain.text', 'Neu');

      cy.stubFileInput();
      cy.get(dialog).contains('button', 'Bild laden').click();
      uploadFile('446878.jpeg');
      cy.get('aspect-image-resize-dialog').contains('button', 'Speichern').click();
      cy.get('aspect-image-resize-dialog').should('not.exist');
      preview().find('img').should('exist');

      cy.get(dialog).contains('mat-form-field', 'Bildposition').find('mat-select').click();
      cy.get('.cdk-overlay-container').contains('mat-option', 'rechts').click();
      preview().find('.image-wrapper').should('have.class', 'row-reverse');

      cy.get(dialog).contains('button', 'Bild entfernen').click();
      preview().find('img').should('not.exist');

      cy.get(dialog).contains('button', 'Abbrechen').click();
      cy.get(dialog).should('not.exist');
    });
  });
});
