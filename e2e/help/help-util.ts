/** Helpers shared by the scenes of the authors' help (#1852). */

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
