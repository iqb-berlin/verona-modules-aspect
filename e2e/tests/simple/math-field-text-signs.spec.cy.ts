import { addElementHover, addPostMessageStub, setCheckbox } from '../util';

/* MathLive writes a `!` typed in text mode as `\!`, and reads `\!` as a negative thin space: the `!` was gone as
   soon as the value was set into a field again. A `$` typed in text mode it took for the start of a formula, and
   inserted nothing (#1762). It writes a `”` as `''` and a `“` as two backticks, and reads them back as two `’` and
   two `‘`; it writes two `’` in a row as `''` too (#1770). A field shows its text in `.ML__content`; a space has
   none. */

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
        mathField('math-field_answer', '', 2),
        mathField('math-field_quotes-preset', "\\text{a''b``c}", 3),
        mathField('math-field_quotes-answer', '', 4)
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

describe('quotation marks typed in text mode in a math field (#1770)', () => {
  context('editor', () => {
    before(() => {
      cy.viewport(1300, 900);
      cy.openEditor();
      // See preset-value.spec.cy.ts: the formula keyboard in the panel would change the widths (#1744).
      cy.document().then(doc => doc.documentElement.style.setProperty('scrollbar-gutter', 'stable'));
    });

    it('keeps them in the preset and on the canvas, and stores ” as \'\' and two \' apart from it', () => {
      addElementHover('Formel', 'Feld');
      setCheckbox('Eingabemodus änderbar', true);
      cy.get('aspect-preset-value-properties').contains('mat-button-toggle', 'Text').click();
      presetMathField().shadow().find('.ML__content')
        .click()
        .type('a"b“c\'\'d');
      presetMathField().shadow().find('.ML__content').should('have.text', 'a”b“c’’d');
      canvasMathField().shadow().find('.ML__content').should('have.text', 'a”b“c’’d');

      cy.saveUnit('e2e/downloads/math-field-text-quotes.json');
      cy.readFile('e2e/downloads/math-field-text-quotes.json')
        .then((savedUnit: { pages: { sections: { elements: { value: string }[] }[] }[] }) => {
          expect(savedUnit.pages[0].sections[0].elements[0].value).to.equal('\\text{a\'\'b``c’\'d}');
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
              { id: 'math-field_quotes-answer', status: 'VALUE_CHANGED', value: '\\text{x’\'y\'\'z}' }
            ])
          }
        }
      });
      cy.contains('aspect-math-field', 'math-field_quotes-preset').find('math-field')
        .shadow().find('.ML__content')
        .should('have.text', 'a”b“c');
      cy.contains('aspect-math-field', 'math-field_quotes-answer').find('math-field')
        .shadow().find('.ML__content')
        .should('have.text', 'x’’y”z');
    });

    /* What the player reports is what coding schemes see: a typed `"` as `''`, as always, and two `'` in a row
       apart from it. The stub collects every notification; what counts is the field's last value. */
    it('reports a typed " as \'\' and two \' apart from it', () => {
      cy.openPlayer();
      addPostMessageStub();
      cy.sendStartCommand({ unitDefinition: JSON.stringify(unit) });
      cy.contains('aspect-math-field', 'math-field_quotes-answer').contains('mat-button-toggle', 'Text').click();
      cy.contains('aspect-math-field', 'math-field_quotes-answer').find('math-field')
        .shadow().find('.ML__content')
        .click()
        .type('a"b\'\'c');
      cy.clickOutside();
      cy.get('@postMessage').should(stub => {
        const calls = (stub as unknown as {
          args: { unitState?: { dataParts?: { elementCodes?: string } } }[][]
        }).args;
        const values = calls
          .map(call => call[0]?.unitState?.dataParts?.elementCodes)
          .filter((codes): codes is string => codes !== undefined)
          .flatMap(codes => JSON.parse(codes) as { id: string; value: unknown }[])
          .filter(code => code.id === 'math-field_quotes-answer')
          .map(code => code.value);
        expect(values[values.length - 1]).to.equal('\\text{a\'\'b’\'c}');
      });
    });
  });
});
