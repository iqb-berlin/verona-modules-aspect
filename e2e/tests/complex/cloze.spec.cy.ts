import {
  addClozeChildOptions,
  applyElementFont,
  createCloze,
  createHeadingCloze,
  createRichCloze,
  createSublistCloze,
  expectDefaultFont,
  expectRichClozeDefaultHeadings,
  expectRichClozeDocument,
  expectRichClozeIndent,
  expectStyledFont,
  expectStyledHeadings,
  markLastClozeChildRequired,
  STYLED_CLOZE_TEXT,
  SUBLIST_CLOZE_TEXT
} from '../helpers/cloze-util';
import { connectLists, dragTo } from '../helpers/droplist-util';
import { addPostMessageStub, checkboxInput, setCheckbox } from '../util';

describe('Cloze element', { testIsolation: false }, () => {
  context('editor', () => {
    before('opens an editor', () => {
      cy.openEditor();
    });

    it('creates a default cloze with Lorem Ipsum text', () => {
      createCloze('Lückentext', 'normaler Lückentext');
    });

    it('creates a cloze and inserts a text-field inside it', () => {
      createCloze('Lückentext2', 'Lückentext mit Eingabefeld', 'Eingabefeld');
    });

    it('creates a cloze and inserts a drop-list inside it', () => {
      createCloze('Lückentext3', 'Lückentext mit Ablegeliste', 'Ablegeliste', ['AAA', 'BBB', 'CCC'], {}, 'droplist1');
    });

    it('creates a cloze and inserts a toggle-button inside it', () => {
      createCloze('Lückentext4', 'Lückentext mit Optionsfeld', 'Optionsfeld');
    });

    /* Struck through both ways, every option would be struck once one is chosen, and a struck chosen
       option has no use for the selection colour (#1637). Both boxes end unticked: the player steps
       below read this toggle button as it was created. */
    it('locks the contradicting strike option and the unused selection colour of the toggle-button', () => {
      cy.get('aspect-cloze').eq(3).find('aspect-compound-child-overlay').first().click();
      setCheckbox('Gewählte Option durchstreichen', true);
      checkboxInput('Nicht gewählte Optionen durchstreichen').should('be.disabled');
      cy.get('aspect-element-properties .mat-mdc-tab').contains('mat-icon', 'palette')
        .click({ force: true });
      cy.get('aspect-element-style-properties').contains('mat-form-field', 'Auswahlfarbe')
        .find('input')
        .should('be.disabled');
      cy.get('aspect-element-properties .mat-mdc-tab').contains('mat-icon', 'build')
        .click({ force: true });

      setCheckbox('Gewählte Option durchstreichen', false);
      setCheckbox('Nicht gewählte Optionen durchstreichen', true);
      checkboxInput('Gewählte Option durchstreichen').should('be.disabled');
      setCheckbox('Nicht gewählte Optionen durchstreichen', false);
      checkboxInput('Gewählte Option durchstreichen').should('not.be.disabled');
    });

    it('creates a cloze and inserts a button inside it', () => {
      createCloze('Lückentext5', 'Lückentext mit Knopf', 'Knopf');
    });

    it('creates a cloze and inserts a checkbox inside it', () => {
      createCloze('Lückentext6', 'Lückentext mit Kontrollkästchen', 'Kontrollkästchen');
    });

    it('creates a second cloze with drop-list inside it', () => {
      createCloze('Lückentext7', 'Lückentext mit Ablegeliste 2', 'Ablegeliste', [], {}, 'droplist2');
    });

    it('creates a cloze and inserts a dropdown inside it', () => {
      createCloze('Lückentext8', 'Lückentext mit Klappliste', 'Klappliste');
      addClozeChildOptions(7, 'AAA', 'BBB');
    });

    /* The cloze draws no label for a dropdown, and the panel offered one (#1895). */
    it('offers no label for the dropdown in the cloze', () => {
      cy.get('aspect-cloze').eq(7).find('aspect-compound-child-overlay').first().click();
      cy.get('aspect-input-element-properties').should('contain', 'Schreibschutz')
        .and('not.contain', 'Beschriftung');
    });

    it('creates a cloze with a required text-field child', () => {
      createCloze('Lückentext9', 'Lückentext für Validierung', 'Eingabefeld');
      markLastClozeChildRequired('cloze-child-text-field');
    });

    it('creates a cloze and paints it with its own font', () => {
      createCloze('Lückentext10', STYLED_CLOZE_TEXT);
      applyElementFont();
      expectStyledFont('p', STYLED_CLOZE_TEXT);
    });

    it('creates a cloze whose headings wear the element font too', () => {
      createHeadingCloze('Lückentext11');
      applyElementFont();
      expectStyledHeadings();
    });

    it('creates a cloze that uses every document node the template knows', () => {
      createRichCloze('Lückentext12');
    });

    it('creates a cloze with a gap in a sub-item made with Tab', () => {
      createSublistCloze('Lückentext13');
    });

    it('connects the droplists, and add two options for the first droplist inside cloze', () => {
      connectLists('droplist1', 'droplist2');
      connectLists('droplist2', 'droplist1');
    });

    after('saves unit definition', () => {
      cy.saveUnit('e2e/downloads/cloze.json');
    });
  });

  context('player', () => {
    before('opens player and loads unit', () => {
      cy.openPlayer();
      addPostMessageStub();
      cy.loadUnit('../downloads/cloze.json');
    });

    /* Setting the write protection on loading reached the host as an answer (#1732). VALUE_CHANGED is
       final, so an untouched toggle button that is ever reported as changed is never reported as
       displayed either: the first assertion fails on its own, the second names the cause. First in the
       context, as Cypress keeps the alias of the stub made in `before` for the first test only. */
    it('reports the untouched toggle-button as displayed, not as changed (#1732)', () => {
      const toggleButtonCode = (status: string) => Cypress.sinon.match.has(
        'unitState',
        Cypress.sinon.match.has(
          'dataParts',
          Cypress.sinon.match.has('elementCodes', Cypress.sinon.match(
            new RegExp(`\\{"id":"toggle-button_\\d+","status":"${status}"`)
          ))
        )
      );
      cy.get('aspect-cloze').eq(3).scrollIntoView();
      cy.get('@postMessage').should('be.calledWithMatch', toggleButtonCode('DISPLAYED'));
      cy.get('@postMessage').should('not.be.calledWithMatch', toggleButtonCode('VALUE_CHANGED'));
    });

    it('renders all cloze elements', () => {
      cy.get('aspect-cloze').should('have.length', 13);
    });

    it('first cloze renders the default Lorem Ipsum text', () => {
      cy.get('aspect-cloze').eq(0)
        .should('contain.text', 'normaler Lückentext');
    });

    it('first cloze keeps the default font', () => {
      expectDefaultFont('p', 'normaler Lückentext');
    });

    it('second cloze contains a text-field-simple', () => {
      cy.get('aspect-cloze').eq(1)
        .should('contain.text', 'Eingabefeld')
        .find('aspect-text-field-simple').should('have.length', 1);
    });

    it('leaves a text-field-simple without its own colour transparent', () => {
      // The gap is built in the editor above and nobody sets a colour on it, so this is the default
      // reaching the page. Before #1429 it was #f1f1f1, which covered the section behind it; the
      // border keeps the gap visible either way. Asserted on the rendered input because the guards
      // in the unit tests read the model, not the paint.
      cy.get('aspect-cloze').eq(1)
        .find('aspect-text-field-simple input')
        .should('have.css', 'background-color', 'rgba(0, 0, 0, 0)');
    });

    it('types into the text-field-simple inside the cloze', () => {
      cy.get('aspect-cloze').eq(1)
        .find('aspect-text-field-simple')
        .find('input')
        .type('Antwort');
      cy.get('aspect-cloze').eq(1)
        .find('aspect-text-field-simple')
        .find('input')
        .should('have.value', 'Antwort');
    });

    it('third cloze contains a drop-list', () => {
      cy.get('aspect-cloze').eq(2)
        .should('contain.text', 'Ablegeliste')
        .find('aspect-drop-list').should('have.length', 1);
    });

    it('fourth cloze contains a toggle-button and selects Option A', () => {
      cy.get('aspect-cloze').eq(3)
        .should('contain.text', 'Optionsfeld')
        .find('aspect-toggle-button').should('have.length', 1);
      cy.get('mat-button-toggle').find('button:contains("Option A")').click();
    });

    it('fifth cloze contains a button', () => {
      cy.get('aspect-cloze').eq(4)
        .should('contain.text', 'Knopf')
        .find('aspect-button').should('have.length', 1);
    });

    it('sixth cloze contains a checkbox and strikes through it', () => {
      cy.get('aspect-cloze').eq(5)
        .should('contain.text', 'Kontrollkästchen')
        .find('aspect-checkbox').should('have.length', 1);
      cy.get('aspect-checkbox').click();
    });

    it('drags AAA from droplist1 to droplist2', () => {
      dragTo('droplist1', 'AAA', 'droplist2');
    });

    it('seventh cloze contains a dropdown', () => {
      cy.get('aspect-cloze').eq(7)
        .should('contain.text', 'Klappliste')
        .find('aspect-dropdown').should('have.length', 1);
    });

    it('hangs the dropdown in the line by its text, not by its box', () => {
      // The gap wears the font of the element since #1435, so its text has to meet the text beside
      // it. `middle` centres the box in the line instead, which left the glyphs 1.6px low at the
      // 20px default and the box 1.6px below the box of a text-field gap in the same line. Asserted
      // on the computed value because the binding in the cloze template is not the only way to lose
      // it -- a rule in any stylesheet reaching this overlay would do.
      cy.get('aspect-cloze').eq(7)
        .find('aspect-compound-child-overlay')
        .should('have.css', 'vertical-align', 'baseline');
    });

    it('selects an option from dropdown inside cloze', () => {
      cy.get('aspect-cloze').eq(7)
        .find('aspect-dropdown mat-select')
        .click();
      cy.get('.cdk-overlay-container').contains('BBB').click();

      cy.get('aspect-cloze').eq(7)
        .find('aspect-dropdown mat-select-trigger')
        .contains('BBB');
    });

    it('9th cloze displays error message for required text-field inside cloze when touched', () => {
      // The message belongs under its own gap. It used to be placed against the section instead, which
      // put every message of a section on the same line whatever line its gap was in (#1052) -- and the
      // assertion here pinned that: it asked for the `top: 35px` the old placement computed. Comparing
      // the two boxes says what is meant and does not have to be rewritten when a gap changes size.
      // Initially, error should not exist
      cy.get('aspect-cloze-child-error-message').should('not.exist');

      // Click / Focus simple text field input inside 9th cloze
      cy.get('aspect-cloze').eq(8)
        .find('aspect-text-field-simple input')
        .click();

      // Blur the input by clicking elsewhere (e.g. another cloze element)
      cy.get('aspect-cloze').eq(0).click();

      // Check that requiredField warning class and message are rendered
      cy.get('aspect-cloze').eq(8)
        .find('aspect-text-field-simple input')
        .should('have.class', 'errors');

      cy.get('aspect-cloze-child-error-message')
        .should('be.visible')
        .and('contain.text', 'Eingabe erforderlich');

      cy.get('aspect-cloze').eq(8)
        .find('aspect-compound-child-overlay')
        .then($gap => {
          const gap = $gap[0].getBoundingClientRect();
          cy.get('aspect-cloze-child-error-message').should($message => {
            const message = $message[0].getBoundingClientRect();
            expect(message.top).to.be.closeTo(gap.bottom, 1);
            expect(message.left).to.be.closeTo(gap.left, 1);
          });
        });
    });

    it('shows the styled cloze in the font that was set', () => {
      expectStyledFont('p', STYLED_CLOZE_TEXT);
    });

    it('shows the styled headings in the font that was set', () => {
      expectStyledHeadings();
    });

    it('renders lists, a quote, marks, a formula and images from the document', () => {
      expectRichClozeDocument();
    });

    it('indents a paragraph from the left and hangs the next one', () => {
      expectRichClozeIndent();
    });

    it('keeps the rich cloze headings on the default font', () => {
      expectRichClozeDefaultHeadings();
    });

    /* The template drew only the paragraphs of a list item, so a sublist and the gap in it were left
       out (#1602). */
    it('shows the gap in the sub-item and takes an answer there', () => {
      cy.contains('aspect-cloze', SUBLIST_CLOZE_TEXT)
        .find('ul > li > ul > li aspect-text-field-simple input')
        .type('Antwort');
      cy.contains('aspect-cloze', SUBLIST_CLOZE_TEXT)
        .find('ul > li > ul > li aspect-text-field-simple input')
        .should('have.value', 'Antwort');
    });
  });
});
