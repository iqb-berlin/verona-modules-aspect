import { addElement, uploadAudio } from '../util';

type Option = { text: string; audioSrc: string | null; audioFileName: string };
type Element = {
  type: string; src?: string; fileName?: string; value?: Option[]; elements?: Element[]
};
type Unit = { pages: { sections: { elements: Element[] }[] }[] };

const FILE_NAME = 'bird-sound.mp3';

/** A section the editor positions on a grid, one row per element. */
const section = (elements: Record<string, unknown>[]) => ({
  elements,
  height: 600,
  backgroundColor: '#ffffff',
  dynamicPositioning: true,
  autoColumnSize: true,
  autoRowSize: true,
  gridColumnSizes: [{ value: 1, unit: 'fr' }],
  gridRowSizes: elements.map(() => ({ value: 1, unit: 'fr' })),
  visibilityDelay: 0,
  animatedVisibility: false,
  enableReHide: false,
  logicalConnectiveOfRules: 'disjunction',
  visibilityRules: [],
  ignoreNumbering: false
});

const position = (gridRow: number) => ({
  position: {
    gridColumn: 1, gridColumnRange: 1, gridRow, gridRowRange: 1
  }
});

/**
 * A unit as one stored before #1688: the same MP3 as it came from disk, in an audio element, in an option
 * of a drop list and in a table cell -- the three places an audio of the unit can be adjusted from.
 */
const legacyUnit = (src: string) => ({
  type: 'aspect-unit-definition',
  version: '4.13.0',
  pages: [{
    sections: [section([
      {
        type: 'audio', id: 'audio_1', alias: 'ton', src, fileName: FILE_NAME, ...position(1)
      },
      {
        type: 'drop-list',
        id: 'drop-list_1',
        alias: 'Liste',
        value: [{
          id: 'value_1', text: 'AAA', audioSrc: src, audioFileName: FILE_NAME
        }],
        ...position(2)
      },
      {
        type: 'table',
        id: 'table_1',
        alias: 'tabelle',
        gridColumnSizes: [{ value: 1, unit: 'fr' }],
        gridRowSizes: [{ value: 1, unit: 'fr' }],
        elements: [{
          type: 'audio', id: 'audio_2', alias: 'zelle', src, fileName: FILE_NAME, gridRow: 1, gridColumn: 1
        }],
        ...position(3)
      }
    ])],
    hasMaxWidth: true,
    maxWidth: 750,
    margin: 30,
    backgroundColor: '#ffffff',
    alwaysVisible: false,
    alwaysVisiblePagePosition: 'left',
    alwaysVisibleAspectRatio: 50
  }],
  enableSectionNumbering: false,
  sectionNumberingPosition: 'left',
  showUnitNavNext: false
});

function savedElements(file: string): Cypress.Chainable<Element[]> {
  cy.saveUnit(file);
  return cy.readFile(file).then((unit: Unit) => unit.pages[0].sections[0].elements);
}

function savedElement(file: string, type: string): Cypress.Chainable<Element> {
  return savedElements(file).then(all => {
    const elements = all.filter(element => element.type === type);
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

/** The audio element on the page, not the one in the table cell. */
function selectAudioElement(): void {
  cy.get('aspect-editor-dynamic-overlay:has(aspect-audio):not(:has(aspect-table))').click();
}

function openOptionDialog(): void {
  cy.get('aspect-editor-dynamic-overlay:has([data-list-alias="Liste"])').click();
  cy.get('.option-draggable').contains('AAA')
    .closest('.option-draggable')
    .find('mat-icon').contains('build')
    .click();
}

/* An audio that is already in the unit goes through the import dialog again, without its file at hand --
   but only one stored before #1688 in its original format: what the import wrote would only lose quality
   a second time, so the button is disabled for it. Offered from the properties panel, which serves audio
   elements on the page and in table cells alike, and from the option dialog of a drop list. What the
   dialog offers is covered by its unit tests; this file is about what only the running editor shows --
   that the stored audio is read, converted and written back under its old file name, left alone when the
   dialog is cancelled, and that its button is disabled afterwards (#1784). */
describe('Adjusting an audio in the unit (#1784)', { testIsolation: false }, () => {
  let legacy: string;

  before('opens the editor with a unit stored before the audio import', () => {
    cy.openEditor();
    cy.readFile(`example_data/media/${FILE_NAME}`, 'base64').then(base64 => {
      legacy = `data:audio/mpeg;base64,${base64}`;
      cy.sendEditorStartCommand(JSON.stringify(legacyUnit(legacy)));
    });
  });

  it('leaves the audio as it is when the dialog is cancelled', () => {
    selectAudioElement();
    cy.get('aspect-ui-element-properties .adjust-audio-button')
      .should('not.have.attr', 'aria-disabled', 'true')
      .click();
    cy.get('aspect-audio-import-dialog h2').should('contain', 'Audio anpassen');
    cy.get('aspect-audio-import-dialog .embedded-hint').should('be.visible');
    cy.get('aspect-audio-import-dialog .cancel-button').click();
    cy.get('aspect-audio-import-dialog').should('not.exist');

    savedElement('e2e/downloads/audio-adjust-cancelled.json', 'audio')
      .its('src').should('equal', legacy);
  });

  it('converts the audio of an element, keeps its file name and disables the button afterwards', () => {
    selectAudioElement();
    cy.get('aspect-ui-element-properties .adjust-audio-button').click();
    trimToOneSecondAndSave();

    savedElement('e2e/downloads/audio-adjust.json', 'audio').then(audio => {
      expect(audio.fileName).to.equal(FILE_NAME);
      expect(audio.src).to.match(/^data:audio\/webm;base64,/);
      durationOf(audio.src as string).should('be.closeTo', 1, 0.05);
    });
    cy.get('aspect-ui-element-properties .adjust-audio-button').should('have.attr', 'aria-disabled', 'true');
  });

  it('converts the audio of a drop list option', () => {
    openOptionDialog();
    cy.get('aspect-drop-list-option-edit-dialog .adjust-audio-button')
      .should('not.have.attr', 'aria-disabled', 'true')
      .click();
    trimToOneSecondAndSave();
    cy.get('aspect-drop-list-option-edit-dialog .adjust-audio-button').should('have.attr', 'aria-disabled', 'true');
    cy.get('aspect-drop-list-option-edit-dialog').contains('button', 'Speichern').click();
    cy.get('aspect-drop-list-option-edit-dialog').should('not.exist');

    savedElement('e2e/downloads/audio-adjust-drop-list.json', 'drop-list').then(list => {
      const option = (list.value as Option[])[0];
      expect(option.audioFileName).to.equal(FILE_NAME);
      expect(option.audioSrc).to.match(/^data:audio\/webm;base64,/);
      durationOf(option.audioSrc as string).should('be.closeTo', 1, 0.05);
    });
  });

  it('converts the audio of a table cell from the properties panel', () => {
    cy.get('aspect-table-child-overlay:has(aspect-audio) .wrapper').click();
    cy.get('aspect-ui-element-properties .adjust-audio-button')
      .should('not.have.attr', 'aria-disabled', 'true')
      .click();
    trimToOneSecondAndSave();

    savedElement('e2e/downloads/audio-adjust-table.json', 'table').then(table => {
      const cell = (table.elements as Element[])[0];
      expect(cell.fileName).to.equal(FILE_NAME);
      expect(cell.src).to.match(/^data:audio\/webm;base64,/);
      durationOf(cell.src as string).should('be.closeTo', 1, 0.05);
    });
  });

  it('disables the button for an audio that comes in through the import', () => {
    cy.stubFileInput();
    addElement('Audio', 'Medium');
    uploadAudio(FILE_NAME);

    cy.get('aspect-ui-element-properties .adjust-audio-button').should('have.attr', 'aria-disabled', 'true');
  });
});
