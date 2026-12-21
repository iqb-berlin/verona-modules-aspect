import { setCheckbox, setLabelText } from '../../util';

/* The panel writes into the element's model, which stays the same object, so the canvas has to be told that
   something changed: the element itself, and the children of a compound element, which stand in its template (#1903).
   In a cell a checkbox shows no label, so a text field stands there. */

const positioned = (yPosition: number, height: number) => ({
  position: { xPosition: 10, yPosition },
  dimensions: { width: 600, height }
});

const unit = {
  type: 'aspect-unit-definition',
  version: '4.13.0',
  stateVariables: [],
  pages: [{
    sections: [{
      elements: [{
        type: 'checkbox', id: 'checkbox_1', alias: 'checkbox_1', label: 'allein', ...positioned(10, 60)
      }, {
        type: 'cloze',
        id: 'cloze_1',
        alias: 'cloze_1',
        ...positioned(90, 80),
        document: {
          type: 'doc',
          content: [{
            type: 'paragraph',
            content: [{ type: 'text', text: 'Haken: ' }, {
              type: 'Checkbox',
              attrs: {
                model: {
                  type: 'checkbox', id: 'checkbox_gap', alias: 'checkbox_gap', label: 'Lücke'
                }
              }
            }]
          }]
        }
      }, {
        type: 'table',
        id: 'table_1',
        alias: 'table_1',
        ...positioned(190, 100),
        gridColumnSizes: [{ value: 1, unit: 'fr' }],
        gridRowSizes: [{ value: 1, unit: 'fr' }],
        elements: [{
          type: 'text-field', id: 'text-field_cell', alias: 'text-field_cell', gridRow: 1, gridColumn: 1
        }]
      }],
      height: 400,
      dynamicPositioning: false
    }]
  }]
};

const canvas = () => cy.get('aspect-editor-page-view');

const select = (selector: string, id: string): void => {
  canvas().find(selector).click({ force: true });
  cy.get('aspect-element-properties').should('contain.text', id);
};

describe('The canvas follows the properties panel', { testIsolation: false }, () => {
  before(() => {
    cy.viewport(1300, 900);
    cy.openEditor();
    cy.sendEditorStartCommand(JSON.stringify(unit));
    canvas().find('aspect-table').should('exist');
  });

  it('shows a changed label of an element', () => {
    select('.aspect-inserted-element > aspect-checkbox', 'checkbox_1');
    setLabelText('neu');
    canvas().find('aspect-checkbox').first().should('contain.text', 'neu');
  });

  it('shows a changed label of an element in a gap of a cloze', () => {
    select('aspect-compound-child-overlay aspect-checkbox', 'checkbox_gap');
    setLabelText('anders');
    canvas().find('aspect-compound-child-overlay aspect-checkbox').should('contain.text', 'anders');
  });

  it('shows a changed setting of an element in a cell of a table', () => {
    const field = () => canvas().find('aspect-table-child-overlay input');
    select('aspect-table-child-overlay .wrapper', 'text-field_cell');
    field().should('not.have.attr', 'readonly');
    setCheckbox('Schreibschutz', true);
    field().should('have.attr', 'readonly');
  });

  // A click that is meant to select an element in a gap or a cell must not answer it as well.
  [
    { compound: 'aspect-cloze', id: 'cloze_1', child: 'aspect-compound-child-overlay aspect-checkbox' },
    { compound: 'aspect-table', id: 'table_1', child: 'aspect-table-child-overlay aspect-text-field' }
  ].forEach(({ compound, id, child }) => {
    it(`answers the element in ${id} only while it may be tried out`, () => {
      const tryOut = () => cy.contains('mat-checkbox', 'Elementinteraktion erlauben').find('input')
        .click({ force: true });
      select(compound, id);
      canvas().find(child).should('have.css', 'pointer-events', 'none');
      tryOut();
      canvas().find(child).should('have.css', 'pointer-events', 'auto');
      tryOut();
      canvas().find(child).should('have.css', 'pointer-events', 'none');
    });
  });

  /* The picture in the first row loads after the table was drawn, and the row grows with it. */
  it('keeps the second sticky header row of a table below the first', () => {
    const picture = '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="120"></svg>';
    cy.sendEditorStartCommand(JSON.stringify({
      ...unit,
      pages: [{
        sections: [{
          elements: [{
            type: 'table',
            id: 'table_2',
            alias: 'table_2',
            ...positioned(10, 300),
            gridColumnSizes: [{ value: 1, unit: 'fr' }],
            gridRowSizes: [{ value: 1, unit: 'fr' }],
            headerEnabled: true,
            stickyHeader: true,
            headerRows: [
              [{ text: `<p>Kopf <img src="data:image/svg+xml;base64,${btoa(picture)}"></p>` }],
              [{ text: '<p>Zwei</p>' }]
            ],
            elements: []
          }],
          height: 400,
          dynamicPositioning: false
        }]
      }]
    }));
    canvas().find('.header-cell').should($cells => {
      expect($cells).to.have.length(2);
      expect($cells[0].offsetHeight).to.be.greaterThan(120);
      expect($cells[1].style.top).to.equal(`${$cells[0].offsetHeight}px`);
    });
  });
});
