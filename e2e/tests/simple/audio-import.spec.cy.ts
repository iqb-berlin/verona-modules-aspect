import { addElement, uploadAudio, uploadFile } from '../util';

type AudioElement = { type: string; src: string; fileName: string };
type Unit = { pages: { sections: { elements: AudioElement[] }[] }[] };

/** The lead-in of noise in front of an audio whose noise floor is chosen, in seconds (`AUDIO_IMPORT_CONFIG`). */
const LEAD_IN = 0.5;
/** `bird-sound.mp3`: 1.54 seconds of stereo at 256 kbit/s. */
const SOURCE_DURATION = 1.54;

function savedAudios(file: string): Cypress.Chainable<AudioElement[]> {
  cy.saveUnit(file);
  return cy.readFile(file).then((unit: Unit) => unit.pages[0].sections[0].elements
    .filter(element => element.type === 'audio'));
}

function savedAudio(file: string): Cypress.Chainable<AudioElement> {
  return savedAudios(file).then(audios => {
    if (audios.length !== 1) throw new Error(`Die gespeicherte Unit enthält ${audios.length} Audios statt einem`);
    return audios[0];
  });
}

/**
 * Decoded by the browser the editor runs in, which is the one that will play it. An offline context
 * holds no audio device, so there is none to close afterwards.
 */
function durationOf(src: string): Cypress.Chainable<number> {
  return cy.window().then(win => win.fetch(src)
    .then(response => response.arrayBuffer())
    .then(data => new win.OfflineAudioContext(1, 1, 48000).decodeAudioData(data))
    .then(buffer => buffer.duration));
}

/* An audio file reaches the unit only through the import dialog: converted in the browser to WebM/Opus,
   trimmed as set there, with a lead-in of noise in front only where the author chose the noise floor,
   which is off unless turned on. Which quality, channel count and size the
   dialog offers is covered by its unit tests with real encoding; this file is about what only the
   running editor shows -- that the conversion works in the browser and its result is what is stored,
   wherever an audio is uploaded (#1688). */
describe('Audio import (#1688)', { testIsolation: false }, () => {
  before('opens editor', () => {
    cy.openEditor();
  });

  it('adds no element when the import is cancelled', () => {
    cy.stubFileInput();
    addElement('Audio', 'Medium');
    uploadFile('bird-sound.mp3');
    cy.get('aspect-audio-import-dialog .cancel-button').click();

    cy.get('aspect-audio-import-dialog').should('not.exist');
    // Read from the saved unit rather than the canvas: an element added after the dialog closed would
    // still be missing there for a moment, and `not.exist` takes the first look that finds nothing.
    savedAudios('e2e/downloads/audio-import-cancelled.json').should('have.length', 0);
  });

  it('stores the converted audio, trimmed and with the noise floor as set in the dialog', () => {
    cy.stubFileInput();
    addElement('Audio', 'Medium');
    uploadFile('bird-sound.mp3');
    cy.get('aspect-audio-import-dialog .noise-floor-checkbox input').check();
    cy.get('aspect-audio-import-dialog .trim-end')
      .invoke('val', 1)
      .trigger('input')
      .trigger('change');
    cy.get('aspect-audio-import-dialog .trim-length').should('contain', '0:01,0');
    cy.get('aspect-audio-import-dialog .save-button', { timeout: 15000 }).should('not.be.disabled').click();
    cy.get('aspect-audio-import-dialog').should('not.exist');

    savedAudio('e2e/downloads/audio-import.json').then(audio => {
      expect(audio.fileName).to.equal('bird-sound.mp3');
      expect(audio.src).to.match(/^data:audio\/webm;base64,/);
      durationOf(audio.src).should('be.closeTo', LEAD_IN + 1, 0.05);
    });
  });

  /* Left at the defaults: the full length without a lead-in shows that the noise floor is off unless chosen. */
  it('converts an audio that replaces the one of an element as well, without noise by default', () => {
    cy.get('aspect-editor-page-view aspect-audio').click({ force: true });
    cy.stubFileInput();
    cy.get('aspect-ui-element-properties .media-src-button').click();
    uploadAudio('bird-sound.mp3');

    savedAudio('e2e/downloads/audio-import-replaced.json').then(audio => {
      expect(audio.src).to.match(/^data:audio\/webm;base64,/);
      durationOf(audio.src).should('be.closeTo', SOURCE_DURATION, 0.05);
    });
  });
});
