/** Helpers shared by the scenes of the authors' help (#1852). */
import { setExpertMode } from '../tests/util';

/** A click leaves a focus ring on what it hit, which would be in the picture. */
export function blurFocus(): void {
  cy.document().then(document => (document.activeElement as HTMLElement | null)?.blur());
}

/** An invented picture for the scenes: a coloured shape on white, drawn in the browser, as PNG. */
export type Shape = 'circle' | 'square' | 'triangle';

function drawPicture(win: Window, shape: Shape, color: string): string {
  const canvas = win.document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 160;
  const context = canvas.getContext('2d') as CanvasRenderingContext2D;
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, 160, 160);
  context.fillStyle = color;
  context.beginPath();
  if (shape === 'circle') context.arc(80, 80, 60, 0, 2 * Math.PI);
  if (shape === 'square') context.rect(25, 25, 110, 110);
  if (shape === 'triangle') {
    context.moveTo(80, 20);
    context.lineTo(145, 140);
    context.lineTo(15, 140);
  }
  context.fill();
  return canvas.toDataURL('image/png').split(',')[1];
}

/** Hands the picture to the file input the editor has just opened (after `cy.stubFileInput()`). */
export function uploadPicture(shape: Shape, color: string): void {
  cy.window().then(win => {
    cy.get('input[type=file]', { timeout: 5000 }).last().selectFile({
      contents: Cypress.Buffer.from(drawPicture(win, shape, color), 'base64'),
      fileName: `${shape}.png`,
      mimeType: 'image/png'
    }, { action: 'select', force: true });
  });
}

/** The field for a new option keeps the text of the last one added; emptied, it does not look like a fourth option. */
export function clearNewOptionFields(within: string = 'mat-dialog-container'): void {
  cy.get(within).find('mat-form-field:contains("Neue") textarea').each(field => {
    if ((field.val() as string) !== '') cy.wrap(field).clear();
  });
}

/** Scrolls the properties panel back to the ID field at its top. */
export function scrollPanelToTop(): void {
  cy.get('aspect-ui-element-properties').contains('mat-form-field', 'ID').scrollIntoView();
}

/**
 * An invented sound for the scenes, as WAV: three quiet tones in three seconds, 440 Hz on the left and 550 Hz on the
 * right. Two channels that differ and 16 bits make the import dialog offer stereo and every quality (#1688); the
 * tones rise and fall, so that its waveform shows them.
 */
function writeTone(): Uint8Array {
  const rate = 22050;
  const frequencies = [440, 550];
  const frames = rate * 3;
  const size = frames * frequencies.length * 2;
  const bytes = new Uint8Array(44 + size);
  const view = new DataView(bytes.buffer);
  const text = (offset: number, value: string) => [...value]
    .forEach((char, i) => view.setUint8(offset + i, char.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + size, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, frequencies.length, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * frequencies.length * 2, true);
  view.setUint16(32, frequencies.length * 2, true);
  view.setUint16(34, 16, true);
  text(36, 'data');
  view.setUint32(40, size, true);
  for (let i = 0; i < frames; i += 1) {
    const second = (i / rate) % 1;
    const level = second < 0.8 ? 6000 * Math.sin((Math.PI * second) / 0.8) : 0;
    frequencies.forEach((frequency, channel) => view.setInt16(
      44 + (i * frequencies.length + channel) * 2,
      Math.round(level * Math.sin((2 * Math.PI * frequency * i) / rate)),
      true
    ));
  }
  return bytes;
}

/** Hands the sound to the file input the editor has just opened (after `cy.stubFileInput()`). */
export function uploadTone(fileName: string): void {
  cy.get('input[type=file]', { timeout: 5000 }).last().selectFile({
    contents: Cypress.Buffer.from(writeTone()),
    fileName,
    mimeType: 'audio/wav'
  }, { action: 'select', force: true });
}

/**
 * Adds a checkbox and a second section that asks for it in a visibility condition (#1865). The dialog of the
 * condition is left open, filled in, for the scene to take or to save.
 */
export function askForCheckboxInNewSection(checkboxId: string): void {
  cy.contains('mat-expansion-panel', 'Auswahl').then(panel => {
    if (!panel.hasClass('mat-expanded')) cy.contains('Auswahl').click();
  });
  cy.contains('button', 'Kontrollkästchen').click();
  cy.get('aspect-ui-element-properties').contains('mat-form-field', 'ID').find('input')
    .clear()
    .type(checkboxId);
  cy.contains('button', 'Neuer Abschnitt').click();
  cy.get('aspect-editor-section-view').last().click('bottomRight', { force: true });
  cy.get('aspect-section-menu').last().contains('mat-icon', 'disabled_visible').click({ force: true });
  cy.get('mat-dialog-container').should('be.visible').find('.add-button').click();
  cy.get('aspect-visibility-rule-editor').find('mat-select').first().click();
  cy.get('.cdk-overlay-pane').contains('mat-option', checkboxId).click();
  cy.get('aspect-visibility-rule-editor').find('mat-select').eq(1).click();
  cy.get('.cdk-overlay-pane').contains('mat-option', /^\s*=\s*$/).click();
  cy.get('aspect-visibility-rule-editor').contains('mat-form-field', 'Wert').find('input')
    .clear()
    .type('true');
}

type Json = Record<string, unknown>;

/** An element of an invented unit, in the row `gridRow` of its section's grid (#1865). */
export function inventedElement(type: string, id: string, alias: string, gridRow: number, more: Json = {}): Json {
  return {
    type,
    id,
    alias,
    position: {
      gridColumn: 1, gridColumnRange: 1, gridRow, gridRowRange: 1
    },
    ...more
  };
}

/** An invented unit of one section per page, for `cy.sendEditorStartCommand` (#1865). */
export function inventedUnit(pages: Json[][]): string {
  return JSON.stringify({
    type: 'aspect-unit-definition',
    version: '4.13.0',
    stateVariables: [],
    pages: pages.map(elements => ({
      sections: [{
        elements,
        height: 400,
        backgroundColor: '#ffffff',
        dynamicPositioning: true,
        autoColumnSize: true,
        autoRowSize: true,
        gridColumnSizes: [{ value: 1, unit: 'fr' }],
        gridRowSizes: [{ value: 1, unit: 'fr' }],
        visibilityDelay: 0,
        animatedVisibility: false,
        enableReHide: false,
        logicalConnectiveOfRules: 'disjunction',
        visibilityRules: [],
        ignoreNumbering: false
      }],
      hasMaxWidth: true,
      maxWidth: 750,
      margin: 30,
      backgroundColor: '#ffffff',
      alwaysVisible: false,
      alwaysVisiblePagePosition: 'left',
      alwaysVisibleAspectRatio: 50
    })),
    enableSectionNumbering: false,
    sectionNumberingPosition: 'left',
    showUnitNavNext: false
  });
}

/**
 * Makes the first page narrower, so that a picture of one of its sections keeps within the width a picture may have
 * (#1865, `MAX_PICTURE_WIDTH` in scripts/build-help.mjs). The page menu offers the width in the expert mode only;
 * `expertMode` is the mode the scene goes on in.
 */
export function narrowFirstPage(expertMode: boolean, width: number = 500): void {
  setExpertMode(true);
  cy.get('aspect-editor-page-view').first().contains('button', 'more_vert').click();
  cy.get('.mat-mdc-menu-panel').contains('mat-form-field', 'Seitenbreite in px').find('input')
    .clear()
    .type(`${width}`);
  cy.get('body').type('{esc}');
  if (!expertMode) setExpertMode(false);
}

/**
 * Takes a dialog in a narrower window, so that it keeps within the width a picture may have (#1865): Material limits a
 * dialog to 80 % of the window unless the editor sets otherwise. A dialog with a text editor does not get narrower
 * than about 750 pixels however small the window (#1347). The window goes back to its size afterwards, which the
 * properties panel needs.
 */
export function screenshotDialog(name: string, windowWidth: number = 700,
                                 selector: string = 'mat-dialog-container'): void {
  const { viewportWidth, viewportHeight } = Cypress.config();
  cy.viewport(windowWidth, viewportHeight);
  // The dialog follows the window with an animation; taken at once, the picture shows it in between.
  cy.get(selector).should('be.visible').wait(500).screenshot(name);
  cy.viewport(viewportWidth, viewportHeight);
}
