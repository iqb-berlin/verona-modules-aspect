import { addElement, uploadAudio } from '../util';
import { addList } from '../helpers/droplist-util';

type Option = { text: string; audioSrc: string | null; audioFileName: string };
type Element = { type: string; src?: string; fileName?: string; value?: Option[] };
type Unit = { pages: { sections: { elements: Element[] }[] }[] };

function savedElement(file: string, type: string): Cypress.Chainable<Element> {
  cy.saveUnit(file);
  return cy.readFile(file).then((unit: Unit) => {
    const elements = unit.pages[0].sections[0].elements.filter(element => element.type === type);
    if (elements.length !== 1) throw new Error(`Die gespeicherte Unit enthält ${elements.length} Elemente ${type}`);
    return elements[0];
  });
}

/** Decoded by the browser the editor runs in, as in `audio-import.spec.cy.ts`. */
function durationOf(src: string): Cypress.Chainable<number> {
  return cy.window().then(win => win.fetch(src)
    .then(response => response.arrayBuffer())
    .then(data => new win.OfflineAudioContext(1, 1, 48000).decodeAudioData(data))
    .then(buffer => buffer.duration));
}

/** Cuts the audio in the open dialog to its first second and saves it. */
function trimToOneSecondAndSave(): void {
  cy.get('aspect-audio-import-dialog .trim-end')
    .invoke('val', 1)
    .trigger('input')
    .trigger('change');
  cy.get('aspect-audio-import-dialog .trim-length').should('contain', '0:01,0');
  cy.get('aspect-audio-import-dialog .save-button', { timeout: 15000 }).should('not.be.disabled').click();
  cy.get('aspect-audio-import-dialog').should('not.exist');
}

/* An audio that is already in the unit goes through the import dialog again, without its file at hand:
   from the properties panel, which serves audio elements on the page and in table cells alike, and from
   the option dialog of a drop list. What the dialog offers is covered by its unit tests; this file is
   about what only the running editor shows -- that the stored audio is read, adjusted and written back
   under its old file name, and left alone when the dialog is cancelled (#1784). */
describe('Adjusting an audio in the unit (#1784)', { testIsolation: false }, () => {
  let imported: string;

  before('opens editor', () => {
    cy.openEditor();
  });

  it('replaces the audio of an element with the adjusted one and keeps its file name', () => {
    cy.stubFileInput();
    addElement('Audio', 'Medium');
    uploadAudio('bird-sound.mp3');
    savedElement('e2e/downloads/audio-adjust-imported.json', 'audio').then(audio => {
      imported = audio.src as string;
    });

    cy.get('aspect-ui-element-properties .adjust-audio-button').click();
    cy.get('aspect-audio-import-dialog h2').should('contain', 'Audio anpassen');
    cy.get('aspect-audio-import-dialog .embedded-hint').should('be.visible');
    trimToOneSecondAndSave();

    savedElement('e2e/downloads/audio-adjust.json', 'audio').then(audio => {
      expect(audio.fileName).to.equal('bird-sound.mp3');
      expect(audio.src).to.match(/^data:audio\/webm;base64,/);
      expect(audio.src).not.to.equal(imported);
      durationOf(audio.src as string).should('be.closeTo', 1, 0.05);
    });
  });

  it('leaves the audio as it is when the dialog is cancelled', () => {
    savedElement('e2e/downloads/audio-adjust-before-cancel.json', 'audio').then(before => {
      cy.get('aspect-ui-element-properties .adjust-audio-button').click();
      cy.get('aspect-audio-import-dialog .cancel-button').click();
      cy.get('aspect-audio-import-dialog').should('not.exist');

      savedElement('e2e/downloads/audio-adjust-cancelled.json', 'audio')
        .its('src').should('equal', before.src);
    });
  });

  it('adjusts the audio of a drop list option', () => {
    addList('Liste', ['AAA'], {}, 'Liste');
    cy.get('aspect-editor-dynamic-overlay:has([data-list-alias="Liste"])').click();
    cy.get('.option-draggable').contains('AAA')
      .closest('.option-draggable')
      .find('mat-icon').contains('build')
      .click();
    cy.stubFileInput();
    cy.get('aspect-drop-list-option-edit-dialog').contains('button', 'Audio laden').click();
    uploadAudio('bird-sound.mp3');

    cy.get('aspect-drop-list-option-edit-dialog .adjust-audio-button').click();
    trimToOneSecondAndSave();
    cy.get('aspect-drop-list-option-edit-dialog').contains('button', 'Speichern').click();
    cy.get('aspect-drop-list-option-edit-dialog').should('not.exist');

    savedElement('e2e/downloads/audio-adjust-drop-list.json', 'drop-list').then(list => {
      const option = (list.value as Option[])[0];
      expect(option.audioFileName).to.equal('bird-sound.mp3');
      durationOf(option.audioSrc as string).should('be.closeTo', 1, 0.05);
    });
  });
});
