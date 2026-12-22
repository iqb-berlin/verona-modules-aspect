/* The player is drawn again only where something tells it to (#1903). In these cases what changes is told by the
   host, by a pause that ends, or by another element: nobody clicks or types in the part that has to change. */

const page = (elements: object[]) => ({ sections: [{ elements }] });

const unitWith = (pages: object[]): string => JSON.stringify({
  type: 'aspect-unit-definition', version: '4.13.0', stateVariables: [], pages
});

const text = (id: string, content: string, properties: object = {}) => ({
  type: 'text', id, alias: id, text: `<p>${content}</p>`, ...properties
});

/** A field that shows the keypad with digits instead of the keyboard. */
const numberField = (id: string, label: string, properties: object = {}) => ({
  type: 'text-field',
  id,
  alias: id,
  label,
  inputAssistancePreset: 'numbers',
  showSoftwareKeyboard: false,
  ...properties
});

/** Opens the player as a touch device, which is where the keypad shows. */
function openTouchPlayer(): void {
  cy.visit('http://localhost:4202/', {
    onBeforeLoad: win => {
      Object.defineProperty(win.navigator, 'maxTouchPoints', { value: 2 });
      (win as Window & { ontouchstart: () => void }).ontouchstart = () => {};
    }
  });
}

function sendHostMessage(message: object): void {
  cy.window().then(win => win.postMessage({ sessionId: 'dev', ...message }, '*'));
}

describe('Player parts that change without being touched themselves', () => {
  it('draws the unit the host starts, and the one it starts next', () => {
    cy.openPlayer();
    cy.sendStartCommand({ unitDefinition: unitWith([page([text('text_1', 'Erste Unit')])]) });
    cy.contains('aspect-text', 'Erste Unit').should('be.visible');

    cy.sendStartCommand({ unitDefinition: unitWith([page([text('text_1', 'Zweite Unit')])]) });
    cy.contains('aspect-text', 'Zweite Unit').should('be.visible');
    cy.contains('Erste Unit').should('not.exist');
  });

  it('turns to the page the host asks for', () => {
    cy.openPlayer();
    cy.sendStartCommand({
      unitDefinition: unitWith([page([text('text_1', 'Seite eins')]), page([text('text_2', 'Seite zwei')])]),
      playerConfig: { pagingMode: 'BUTTONS' }
    });
    cy.contains('aspect-text', 'Seite eins').should('be.visible');

    sendHostMessage({ type: 'vopPageNavigationCommand', target: '2' });

    cy.contains('aspect-text', 'Seite zwei').should('be.visible');
    cy.contains('aspect-text', 'Seite eins').should('not.be.visible');
  });

  context('keypad', () => {
    /* The keypad opens after a pause that follows the focus, outside the event that started it; the field and the
       layout around it show it only once told. */
    it('opens at the right edge for a field, and shows the keys of the field focused next', () => {
      openTouchPlayer();
      cy.sendStartCommand({
        unitDefinition: unitWith([page([
          numberField('text-field_1', 'Ohne Pfeile', { inputAssistancePosition: 'right' }),
          numberField('text-field_2', 'Mit Pfeilen', { inputAssistancePosition: 'right', hasArrowKeys: true })
        ])])
      });
      cy.get('aspect-keypad').should('not.exist');

      cy.contains('mat-form-field', 'Ohne Pfeile').click();
      cy.get('aspect-keypad').should('be.visible');
      cy.get('aspect-keypad .fixed-arrow-layout').should('not.exist');

      cy.contains('mat-form-field', 'Mit Pfeilen').click();
      cy.get('aspect-keypad .fixed-arrow-layout').should('exist');
    });

    it('floats beside a field', () => {
      openTouchPlayer();
      cy.sendStartCommand({
        unitDefinition: unitWith([page([numberField('text-field_1', 'Schwebend')])])
      });

      cy.contains('mat-form-field', 'Schwebend').click();

      cy.get('.cdk-overlay-container aspect-keypad').should('be.visible');
    });

    it('floats beside the cell of a math table', () => {
      openTouchPlayer();
      cy.sendStartCommand({
        unitDefinition: unitWith([page([{
          type: 'math-table', id: 'math-table_1', alias: 'math-table_1', inputAssistancePreset: 'numbers'
        }])])
      });
      cy.get('aspect-keypad').should('not.exist');

      cy.get('aspect-math-table td[contenteditable=true]').first().click();

      cy.get('.cdk-overlay-container aspect-keypad').should('be.visible');
    });
  });

  context('marking', () => {
    const markingUnit = (markingMode: 'word' | 'range'): string => unitWith([page([
      { type: 'marking-panel', id: 'marking-panel_1', alias: 'marking-panel_1' },
      text('text_1', 'Lorem ipsum dolor sit', { markingMode, markingPanels: ['marking-panel_1'] })
    ])]);

    // The marking panel is told the colour by the text, and in range mode that a range has been started.
    it('shows in the marking panel the hint for a range started in the text', () => {
      cy.openPlayer();
      cy.sendStartCommand({ unitDefinition: markingUnit('range') });
      cy.get('aspect-marking-panel .marking-button').first().click();
      cy.get('aspect-marking-panel .hint').should('not.exist');

      cy.contains('aspect-markable-word', 'ipsum').click();

      cy.get('aspect-marking-panel .hint').should('be.visible');
      cy.contains('aspect-markable-word', 'sit').click();
      cy.get('aspect-marking-panel .hint').should('not.exist');
      cy.contains('aspect-markable-word', 'dolor').find('span')
        .should('have.css', 'background-color', 'rgb(249, 248, 113)');
    });

    it('opens the marking bar for a selection in the text', () => {
      cy.openPlayer();
      cy.sendStartCommand({
        unitDefinition: unitWith([page([
          text('text_1', 'Lorem ipsum dolor sit', { hasSelectionPopup: true, highlightableYellow: true })
        ])])
      });
      cy.get('.cdk-overlay-container aspect-text-marking-bar').should('not.exist');

      // As a pointer does it: pressed in the text, the first word selected, released anywhere
      cy.get('aspect-text .text-container').trigger('pointerdown', 'topLeft', { button: 0 });
      cy.get('aspect-text .text-container p').then($paragraph => {
        const range = $paragraph[0].ownerDocument.createRange();
        range.setStart($paragraph[0].firstChild as Text, 0);
        range.setEnd($paragraph[0].firstChild as Text, 5);
        const selection = $paragraph[0].ownerDocument.getSelection() as Selection;
        selection.removeAllRanges();
        selection.addRange(range);
      });
      cy.window().trigger('pointerup', { button: 0 });

      cy.get('.cdk-overlay-container aspect-text-marking-bar').should('be.visible');
    });
  });
});
