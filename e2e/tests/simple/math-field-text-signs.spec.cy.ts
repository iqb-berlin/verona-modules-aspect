import { addElementHover, setCheckbox } from '../util';

/* MathLive writes a `!` typed in text mode as `\!`, and reads `\!` as a negative thin space: the `!` was gone as
   soon as the value was set into a field again. A `$` typed in text mode it took for the start of a formula, and
   inserted nothing (#1762). A field shows its text in `.ML__content`; a space has none. */

const presetMathField = () => cy.get('aspect-preset-value-properties aspect-math-input math-field');
const canvasMathField = () => cy.get('aspect-editor-page-view aspect-math-field math-field');

const mathField = (id: string, value: string, gridRow: number) => ({
  type: 'math-field',
  id,
  alias: id,
  label: id,
  value,
  enableModeSwitch: true,
  position: { gridRow, gridColumn: 1 }
});

const unit = {
  type: 'aspect-unit-definition',
  version: '4.14.0',
  stateVariables: [],
  pages: [{
    sections: [{
      elements: [
        mathField('math-field_preset', '\\text{a\\!b\\$c}', 1),
        mathField('math-field_answer', '', 2)
      ]
    }]
  }]
};

describe('! and $ typed in text mode in a math field (#1762)', () => {
  context('editor', () => {
    before(() => {
      cy.viewport(1300, 900);
      cy.openEditor();
      // See preset-value.spec.cy.ts: the formula keyboard in the panel would change the widths (#1744).
      cy.document().then(doc => doc.documentElement.style.setProperty('scrollbar-gutter', 'stable'));
    });

    it('keeps them in the preset and on the canvas, and stores ! as \\!', () => {
      addElementHover('Formel', 'Feld');
      setCheckbox('Eingabemodus änderbar', true);
      cy.get('aspect-preset-value-properties').contains('mat-button-toggle', 'Text').click();
      presetMathField().shadow().find('.ML__content')
        .click()
        .type('a!b$c');
      presetMathField().shadow().find('.ML__content').should('have.text', 'a!b$c');
      canvasMathField().shadow().find('.ML__content').should('have.text', 'a!b$c');

      cy.saveUnit('e2e/downloads/math-field-text-signs.json');
      cy.readFile('e2e/downloads/math-field-text-signs.json')
        .then((savedUnit: { pages: { sections: { elements: { value: string }[] }[] }[] }) => {
          expect(savedUnit.pages[0].sections[0].elements[0].value).to.equal('\\text{a\\!b\\$c}');
        });
    });
  });

  context('player', () => {
    it('shows them in a preset and in an answer resumed', () => {
      cy.openPlayer();
      cy.sendStartCommand({
        unitDefinition: JSON.stringify(unit),
        unitState: {
          dataParts: {
            elementCodes: JSON.stringify([
              { id: 'math-field_answer', status: 'VALUE_CHANGED', value: '\\text{x\\!y\\$z}' }
            ])
          }
        }
      });
      cy.contains('aspect-math-field', 'math-field_preset').find('math-field')
        .shadow().find('.ML__content')
        .should('have.text', 'a!b$c');
      cy.contains('aspect-math-field', 'math-field_answer').find('math-field')
        .shadow().find('.ML__content')
        .should('have.text', 'x!y$z');
    });
  });
});
