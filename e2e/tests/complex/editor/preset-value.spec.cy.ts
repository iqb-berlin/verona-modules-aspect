import { addElementHover, setCheckbox, switchToPositionTab } from '../../util';

/* Some elements show their preset on the canvas through their form control alone, and the editor filled that control
   once, when it drew the element: a preset chosen in the panel stayed invisible until the editor was opened anew. In a
   gap, where a checkbox has no box, nothing at all showed that it was checked (#1642). */

const unit = {
  type: 'aspect-unit-definition',
  version: '4.13.0',
  stateVariables: [],
  pages: [{
    sections: [{
      elements: [{
        type: 'cloze',
        id: 'cloze_1',
        alias: 'cloze_1',
        position: { xPosition: 10, yPosition: 10 },
        dimensions: { width: 600, height: 100 },
        document: {
          type: 'doc',
          content: [{
            type: 'paragraph',
            content: [
              { type: 'text', text: 'Auswahl: ' },
              {
                type: 'ToggleButton',
                attrs: {
                  model: {
                    type: 'toggle-button',
                    id: 'toggle-button_gap',
                    alias: 'toggle-button_gap',
                    options: [{ text: 'Ja' }, { text: 'Nein' }],
                    styling: { selectionColor: '#00ff00' }
                  }
                }
              },
              { type: 'text', text: ' Haken: ' },
              {
                type: 'Checkbox',
                attrs: {
                  model: {
                    type: 'checkbox', id: 'checkbox_gap', alias: 'checkbox_gap', label: 'Wort', crossOutChecked: true
                  }
                }
              }
            ]
          }]
        }
      }, {
        type: 'slider',
        id: 'slider_1',
        alias: 'slider_1',
        position: { xPosition: 10, yPosition: 150 },
        dimensions: { width: 300, height: 80 },
        minValue: 0,
        maxValue: 10,
        value: 0
      }],
      height: 400,
      backgroundColor: '#ffffff',
      dynamicPositioning: false,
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
  }],
  enableSectionNumbering: false,
  sectionNumberingPosition: 'left',
  showUnitNavNext: false
};

const selectGap = (child: string, id: string): void => {
  cy.get(`aspect-compound-child-overlay ${child}`).click({ force: true });
  cy.get('aspect-element-properties').should('contain.text', id);
};

describe('A preset chosen in the panel', { testIsolation: false }, () => {
  before(() => {
    cy.viewport(1300, 900);
    cy.openEditor();
    cy.sendEditorStartCommand(JSON.stringify(unit));
    cy.get('aspect-cloze').should('exist');
  });

  it('shows the chosen option of a toggle button in a gap', () => {
    selectGap('aspect-toggle-button', 'toggle-button_gap');
    cy.get('aspect-ui-element-properties').contains('mat-form-field', 'Vorbelegung').find('mat-select').click();
    cy.get('.cdk-overlay-container').contains('mat-option', 'Nein').click();

    cy.get('aspect-compound-child-overlay mat-button-toggle').contains('Nein').parents('mat-button-toggle')
      .should('have.css', 'background-color', 'rgb(0, 255, 0)');
  });

  it('strikes out a checked checkbox in a gap', () => {
    selectGap('aspect-checkbox', 'checkbox_gap');
    cy.get('aspect-ui-element-properties').contains('mat-button-toggle', 'wahr').click();

    cy.get('aspect-compound-child-overlay aspect-checkbox mat-checkbox').should('have.class', 'strike');
  });

  it('moves the thumb of a slider', () => {
    cy.get('aspect-slider').click({ force: true });
    cy.get('aspect-element-properties').should('contain.text', 'slider_1');
    cy.get('aspect-ui-element-properties').contains('mat-form-field', 'Vorbelegung').find('input')
      .clear()
      .type('7')
      .blur();

    cy.get('aspect-slider input[matSliderThumb]').should('have.value', '7');
  });
});

/* The preset of a math field is itself a math field in the panel. MathLive puts a value it is handed in the mode the
   cursor stands in, so after a preset ending in text a new value went in as text, LaTeX code and all: on the canvas
   while the preset was typed, and in the panel when the selection moved on to another field, from where it was
   written into the unit (#1724). */
const mathField = (id: string, value: string, gridRow: number) => ({
  type: 'math-field',
  id,
  alias: id,
  label: id,
  value,
  enableModeSwitch: true,
  position: { gridRow, gridColumn: 1 }
});

const mathFieldUnit = {
  type: 'aspect-unit-definition',
  version: '4.14.0',
  stateVariables: [],
  pages: [{
    sections: [{
      elements: [mathField('math-field_a', 'y\\text{ Antwort}', 1), mathField('math-field_b', 'z\\text{ Wert}', 2)]
    }]
  }]
};

const presetMathField = () => cy.get('aspect-preset-value-properties aspect-math-input math-field');
const canvasMathField = (index: number) => cy.get('aspect-editor-page-view aspect-math-field').eq(index)
  .find('math-field');

describe('A math field preset that ends in text (#1724)', () => {
  beforeEach(() => {
    cy.viewport(1300, 900);
    cy.openEditor();
    /* The formula keyboard opened in the panel pads the body, the page gets a scrollbar, and the browser Cypress
       drives crashes while the widths are worked out anew -- a real browser does not (#1744). With the scrollbar's
       place reserved no width changes. */
    cy.document().then(doc => doc.documentElement.style.setProperty('scrollbar-gutter', 'stable'));
  });

  it('shows the preset typed in text mode as text on the canvas', () => {
    addElementHover('Formel', 'Feld');
    setCheckbox('Eingabemodus änderbar', true);
    cy.get('aspect-preset-value-properties').contains('mat-button-toggle', 'Text').click();
    presetMathField().shadow().find('.ML__content')
      .click()
      .type('ab');
    canvasMathField(0).should('have.prop', 'value', '\\text{ab}');
    canvasMathField(0).shadow().find('.ML__content').should('have.text', 'ab');

    // A click into the field selects what it holds.
    presetMathField().shadow().find('.ML__content').type('{end}c');
    canvasMathField(0).should('have.prop', 'value', '\\text{abc}');
    canvasMathField(0).shadow().find('.ML__content').should('have.text', 'abc');
  });

  it('keeps both presets when the selection moves between the fields', () => {
    const ids = ['math-field_a', 'math-field_b'];
    const presets = ['y\\text{ Antwort}', 'z\\text{ Wert}'];
    cy.sendEditorStartCommand(JSON.stringify(mathFieldUnit));
    cy.get('aspect-editor-page-view aspect-math-field').should('have.length', 2);

    [0, 1, 0, 1].forEach(index => {
      cy.get('aspect-editor-page-view aspect-math-field').eq(index).click({ force: true });
      cy.get('aspect-element-properties').should('contain.text', ids[index]);
      presetMathField().should('have.prop', 'value', presets[index]);
      canvasMathField(0).should('have.prop', 'value', presets[0]);
      canvasMathField(1).should('have.prop', 'value', presets[1]);
    });

    cy.saveUnit('e2e/downloads/preset-value-math-field.json');
    cy.readFile('e2e/downloads/preset-value-math-field.json')
      .then((savedUnit: { pages: { sections: { elements: { value: string }[] }[] }[] }) => {
        expect(savedUnit.pages[0].sections[0].elements.map(element => element.value)).to.deep.equal(presets);
      });
  });
});

/* Back from the LaTeX view, the panel builds the preset's math field anew. A preset that ends in text puts it into text
   mode while it is set up, which changed the mode under the switch after its first check: in development mode,
   Angular's report of it opened the error dialog (#1726). */
describe('A math field preset that ends in text, entered as LaTeX (#1726)', () => {
  beforeEach(() => {
    cy.viewport(1300, 900);
    cy.openEditor();
  });

  it('shows the formula view in text mode without an error', () => {
    addElementHover('Formel', 'Feld');
    setCheckbox('Eingabemodus änderbar', true);
    cy.get('aspect-preset-value-properties').contains('mat-icon', 'code').click();
    cy.get('aspect-preset-value-properties input[matInput]')
      .type('y\\text{ Antwort}', { parseSpecialCharSequences: false });
    cy.get('aspect-preset-value-properties').contains('mat-icon', 'functions').click();

    presetMathField().should('have.prop', 'value', 'y\\text{ Antwort}');
    cy.get('aspect-preset-value-properties').contains('mat-button-toggle', 'Text')
      .should('have.class', 'mat-button-toggle-checked');
    cy.get('mat-dialog-container').should('not.exist');
  });
});

/* The preset field of the panel stands in text mode, and leaving its tab takes it out of the page. MathLive then
   answers 'math' for its mode, which the mode switch read while Angular checked it: NG0100 and the editor's error
   dialog (#1906). The unit of the player's keyboard tests brings the fields where it happened. */
describe('Leaving the tab of a math field preset in text mode (#1906)', () => {
  beforeEach(() => {
    cy.viewport(1300, 900);
    cy.openEditor();
    cy.document().then(doc => doc.documentElement.style.setProperty('scrollbar-gutter', 'stable'));
    cy.fixture('math-keyboard-mode.json').then(keyboardUnit => cy.sendEditorStartCommand(JSON.stringify(keyboardUnit)));
  });

  it('opens the position tab without an error', () => {
    cy.window().then(win => cy.spy(win.console, 'error').as('consoleError'));
    // The preset of math-field_lines ends in text; the panel keeps its math input, in text mode, for the next field.
    cy.get('aspect-editor-page-view aspect-math-field').eq(3).click({ force: true });
    cy.get('aspect-preset-value-properties').contains('.mat-button-toggle-checked', 'Text');
    cy.get('aspect-editor-page-view aspect-math-field').first().click({ force: true });
    cy.get('aspect-preset-value-properties').contains('.mat-button-toggle-checked', 'Text');

    switchToPositionTab();
    // The error came as the first tab was taken down, after the tab change itself had finished.
    cy.get('aspect-preset-value-properties').should('not.exist');

    cy.contains('Unerwarteter Fehler').should('not.exist');
    cy.get('@consoleError').should('not.have.been.calledWithMatch', /NG0100/);
  });
});
