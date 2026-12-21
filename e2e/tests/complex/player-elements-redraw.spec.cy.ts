/* The elements are drawn again only when something tells them to (#1903). In these cases nobody clicks or types in
   the element that has to change. */

const value = (list: string, text: string, index: number) => ({
  text,
  id: `value_${text}`,
  alias: `value_${text}`,
  originListID: list,
  originListIndex: index,
  imgSrc: null,
  imgFileName: '',
  imgPosition: 'above',
  audioSrc: null,
  audioFileName: ''
});

const unitWith = (elements: object[]): string => JSON.stringify({
  type: 'aspect-unit-definition', version: '4.13.0', stateVariables: [], pages: [{ sections: [{ elements }] }]
});

const option = (text: string) => ({ text });

describe('Elements that change without being touched themselves', () => {
  beforeEach(() => cy.openPlayer());

  it('shows the answers a unit is opened with', () => {
    const answers = [
      { id: 'spell-correct_1', status: 'VALUE_CHANGED', value: 'Hund' },
      { id: 'radio_1', status: 'VALUE_CHANGED', value: 2 },
      { id: 'likert-row_1', status: 'VALUE_CHANGED', value: 2 }
    ];
    const unitDefinition = unitWith([{
      type: 'spell-correct', id: 'spell-correct_1', alias: 'spell-correct_1', label: 'Hunt'
    }, {
      type: 'radio', id: 'radio_1', alias: 'radio_1', label: '', options: ['a', 'b', 'c'].map(option)
    }, {
      type: 'likert',
      id: 'likert_1',
      alias: 'likert_1',
      options: ['ja', 'nein'].map(option),
      rows: [{
        type: 'likert-row', id: 'likert-row_1', alias: 'likert-row_1', rowLabel: option('Zeile'), columnCount: 2
      }]
    }]);
    cy.sendStartCommand({
      unitDefinition,
      unitState: { dataParts: { elementCodes: JSON.stringify(answers) } },
      // Without a paging mode the player draws the page more often, which hides an answer that nobody announced
      playerConfig: { pagingMode: 'CONCAT_SCROLL' }
    });
    cy.get('aspect-spell-correct input').should('have.value', 'Hund');
    cy.get('.spell-correct-button').should('have.css', 'text-decoration-line', 'line-through');
    // One stop for the Tab key in each group: the button that is chosen
    ['aspect-radio-button-group', 'aspect-likert-radio-button-group'].forEach(group => {
      cy.get(`${group} input[type=radio]:checked`).should('have.length', 1).and('have.attr', 'tabindex', '0');
      cy.get(`${group} input[type=radio][tabindex="0"]`).should('have.length', 1);
    });
  });

  /* The pages that are not open yet stand outside the document, where an element takes itself for one of the editor:
     there the magnifier glass always shows. */
  ['SEPARATE', 'BUTTONS'].forEach(pagingMode => {
    it(`shows no magnifier glass before it is asked for on a later page (${pagingMode})`, () => {
      const picture = btoa('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="120"></svg>');
      const image = (id: string) => ({
        type: 'image', id, alias: id, src: `data:image/svg+xml;base64,${picture}`, magnifier: true
      });
      const page = (elements: object[]) => ({ sections: [{ elements }] });
      cy.sendStartCommand({
        unitDefinition: JSON.stringify({
          type: 'aspect-unit-definition',
          version: '4.13.0',
          stateVariables: [],
          pages: [
            page([{
              type: 'text', id: 'text_1', alias: 'text_1', text: '<p>Seite 1</p>'
            }]),
            page([image('image_1'), {
              type: 'table',
              id: 'table_1',
              alias: 'table_1',
              gridColumnSizes: [{ value: 1, unit: 'fr' }],
              gridRowSizes: [{ value: 1, unit: 'fr' }],
              elements: [{ ...image('image_cell'), gridRow: 1, gridColumn: 1 }]
            }])
          ]
        }),
        playerConfig: { pagingMode: pagingMode as 'SEPARATE' | 'BUTTONS' }
      });
      cy.contains('aspect-text', 'Seite 1').should('be.visible');
      cy.window().then(window => window.postMessage({ type: 'vopPageNavigationCommand', target: '1' }, '*'));
      cy.get('aspect-image img').should('have.length', 2).and('be.visible');
      cy.get('aspect-image-magnifier').should('not.exist');

      cy.get('aspect-table .image-container').trigger('mouseenter');
      cy.get('aspect-table aspect-image-magnifier').should('exist');
    });
  });

  it('moves the placeholder in a sort list along with the finger', () => {
    cy.sendStartCommand({
      unitDefinition: unitWith([{
        type: 'drop-list',
        id: 'source',
        alias: 'source',
        value: [value('source', 'AAA', 0)],
        connectedTo: ['target']
      }, {
        type: 'drop-list',
        id: 'target',
        alias: 'target',
        isSortList: true,
        value: ['DDD', 'EEE', 'FFF'].map((text, i) => value('target', text, i))
      }])
    });
    const touchOver = (text: string): void => {
      cy.getByAlias('target').contains('.drop-list-item', text).then($item => {
        const {
          left, top, width, height
        } = $item[0].getBoundingClientRect();
        cy.get('@dragged').trigger('touchmove', {
          force: true, touches: [{ clientX: left + width / 2, clientY: top + height / 2 }]
        });
      });
    };
    const targetShows = (texts: string[]): void => {
      cy.getByAlias('target').find('.drop-list-item').should($items => {
        expect($items.toArray().map(item => item.textContent?.trim())).to.deep.equal(texts);
      });
    };

    cy.getByAlias('source').contains('.drop-list-item', 'AAA').as('dragged').then($item => {
      const { left, top } = $item[0].getBoundingClientRect();
      cy.wrap($item).trigger('touchstart', { touches: [{ clientX: left + 5, clientY: top + 5 }] });
    });
    touchOver('FFF');
    targetShows(['DDD', 'EEE', 'AAA', 'FFF']);
    touchOver('DDD');
    targetShows(['AAA', 'DDD', 'EEE', 'FFF']);
    cy.get('@dragged').trigger('touchend', { force: true, touches: [], changedTouches: [{ clientX: 0, clientY: 0 }] });
    targetShows(['AAA', 'DDD', 'EEE', 'FFF']);
  });
});
