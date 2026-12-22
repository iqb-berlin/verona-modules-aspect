import {
  addNewPage, addNewSection, setExpertMode, uploadFile
} from '../../util';
import { addTableCellElement } from '../../helpers/table-util';

/* The unit is changed in place, and pages, sections and menus keep the objects they were handed. Each of them shows
   a change only because it is told of it (#1903): here the changes that no other spec looks at on the canvas. */

const text = (id: string, content: string, gridRow = 1) => ({
  type: 'text',
  id,
  alias: id,
  text: `<p>${content}</p>`,
  position: {
    gridColumn: 1, gridColumnRange: 1, gridRow, gridRowRange: 1
  }
});

const section = (...elements: Record<string, unknown>[]) => ({
  elements,
  height: 100,
  dynamicPositioning: true,
  autoColumnSize: true,
  autoRowSize: true
});

const unit = (pages: Record<string, unknown>[], enableSectionNumbering = false) => JSON.stringify({
  type: 'aspect-unit-definition',
  version: '4.13.0',
  stateVariables: [{ id: 'state_1', alias: 'state_1', value: '1' }],
  pages,
  enableSectionNumbering,
  sectionNumberingPosition: 'left'
});

const lettersOnThreePages = [
  { sections: [section(text('text_1', 'A')), section(text('text_2', 'B'))] },
  { sections: [section(text('text_3', 'C'))] },
  { sections: [section(text('text_4', 'D'))] }
];

/** What the canvas shows, one entry per page: its label, then every section with its number, if any, and its text. */
const canvasShows = (expected: string[]): void => {
  cy.get('aspect-editor-page-view').should($pages => {
    const shown = $pages.toArray().map(page => [
      page.querySelector('.page-label')?.textContent?.trim(),
      ...Array.from(page.querySelectorAll('aspect-editor-section-view')).map(sectionView => [
        sectionView.querySelector('.numbering-box')?.textContent?.trim(),
        ...Array.from(sectionView.querySelectorAll('aspect-text')).map(element => element.textContent?.trim())
      ].join(''))
    ].join(' '));
    expect(shown).to.deep.equal(expected);
  });
};

const selectSection = (index: number): void => {
  cy.get('aspect-editor-section-view').eq(index).find('.section').click({ force: true });
  cy.get('aspect-section-menu').eq(index).should('not.have.class', 'hidden');
};

const clickInSectionMenu = (index: number, icon: string): void => {
  selectSection(index);
  cy.get('aspect-section-menu').eq(index).contains('mat-icon', icon).click({ force: true });
};

const openPageMenu = (pageIndex: number): void => {
  cy.get('aspect-editor-page-view').eq(pageIndex).contains('button', 'more_vert').click({ force: true });
  cy.get('aspect-unit-view-page-menu').should('be.visible');
};

const confirmDelete = (): void => {
  cy.get('mat-dialog-container .confirm-delete').click();
  cy.get('mat-dialog-container').should('not.exist');
};

const open = (unitDefinition: string): void => {
  cy.viewport(1300, 900);
  cy.openEditor();
  cy.sendEditorStartCommand(unitDefinition);
};

describe('Pages and sections on the canvas', () => {
  beforeEach(() => {
    open(unit(lettersOnThreePages));
    canvasShows(['Seite 1 A B', 'Seite 2 C', 'Seite 3 D']);
  });

  it('numbers the sections anew when one is added, moved, left out or deleted', () => {
    cy.sendEditorStartCommand(unit(lettersOnThreePages, true));
    canvasShows(['Seite 1 1.A 2.B', 'Seite 2 3.C', 'Seite 3 4.D']);

    clickInSectionMenu(0, 'south');
    canvasShows(['Seite 1 1.B 2.A', 'Seite 2 3.C', 'Seite 3 4.D']);

    selectSection(0);
    cy.get('aspect-section-menu').first().find('button:has(svg)').click({ force: true });
    canvasShows(['Seite 1 B 1.A', 'Seite 2 2.C', 'Seite 3 3.D']);

    cy.get('aspect-editor-page-view').eq(1).contains('button', 'Neuer Abschnitt').click();
    canvasShows(['Seite 1 B 1.A', 'Seite 2 2.C 3.', 'Seite 3 4.D']);

    clickInSectionMenu(3, 'clear');
    confirmDelete();
    canvasShows(['Seite 1 B 1.A', 'Seite 2 2.C', 'Seite 3 3.D']);
  });

  it('moves a section onto the next page and back', () => {
    clickInSectionMenu(1, 'south');
    canvasShows(['Seite 1 A', 'Seite 2 B C', 'Seite 3 D']);

    cy.get('aspect-section-menu').eq(1).should('not.have.class', 'hidden')
      .contains('mat-icon', 'north').click({ force: true });
    canvasShows(['Seite 1 A B', 'Seite 2 C', 'Seite 3 D']);
  });

  it('breaks a page in two and joins it again', () => {
    selectSection(1);
    cy.get('aspect-editor-page-view').first().contains('button', 'expand').click();
    canvasShows(['Seite 1 A', 'Seite 2 B', 'Seite 3 C', 'Seite 4 D']);
    cy.contains('[role="tab"]', '4 Seiten').should('exist');

    cy.get('aspect-editor-page-view').eq(1).contains('button', 'compress').click();
    canvasShows(['Seite 1 A B', 'Seite 2 C', 'Seite 3 D']);
    cy.contains('[role="tab"]', '3 Seiten').should('exist');
  });

  it('adds, moves and deletes a page', () => {
    addNewPage();
    canvasShows(['Seite 1 A B', 'Seite 2 C', 'Seite 3 D', 'Seite 4 ']);

    openPageMenu(2);
    cy.get('aspect-unit-view-page-menu').contains('button', 'west').click();
    cy.get('body').type('{esc}');
    cy.get('aspect-unit-view-page-menu').should('not.exist');
    canvasShows(['Seite 1 A B', 'Seite 2 D', 'Seite 3 C', 'Seite 4 ']);

    openPageMenu(0);
    cy.get('aspect-unit-view-page-menu').find('.delete-button').click();
    confirmDelete();
    canvasShows(['Seite 1 D', 'Seite 2 C', 'Seite 3 ']);
  });

  it('puts a permanently visible page in front', () => {
    openPageMenu(2);
    cy.contains('aspect-unit-view-page-menu mat-checkbox', 'Seite dauerhaft sichtbar').find('input').click();
    cy.contains('[role="tab"]', '2 Seiten').should('exist');
    cy.contains('[role="tab"]', 'sticky_note_2').should('exist');
  });

  it('follows in the tabs of the pages', () => {
    cy.switchToTabbedViewMode();
    const isShown = (letter: string): void => {
      cy.get('aspect-editor-page-view:visible aspect-text').first().should('contain.text', letter);
    };
    cy.contains('[role="tab"]', 'Seite 2').click();
    isShown('C');
    cy.contains('[role="tab"]', 'Seite 2').find('.menu-button').click();
    cy.get('aspect-unit-view-page-menu').contains('button', 'west').click();
    cy.contains('[role="tab"]', 'Seite 1').should('have.attr', 'aria-selected', 'true');
    isShown('C');
  });

  it('shows the unit the host sends next, an empty one as well', () => {
    cy.sendEditorStartCommand(unit([{ sections: [section(text('text_9', 'Z'))] }]));
    canvasShows(['Seite 1 Z']);

    cy.sendEditorStartCommand('');
    cy.get('aspect-editor-section-view').should('have.length', 1);
    cy.get('aspect-editor-page-view aspect-text').should('not.exist');
  });
});

describe('What stands around the canvas', () => {
  beforeEach(() => open(unit(lettersOnThreePages)));

  it('offers in the expert mode what the simple mode leaves out', () => {
    const isOffered = (isExpertMode: boolean): void => {
      const existence = isExpertMode ? 'exist' : 'not.exist';
      cy.get('.show-state-variables-button').should(existence);
      cy.get('aspect-section-menu').first().find('mat-icon:contains("space_dashboard")').should(existence);
    };
    setExpertMode(false);
    isOffered(false);
    setExpertMode(true);
    isOffered(true);
  });

  it('counts the state variables', () => {
    cy.get('.show-state-variables-button .mat-badge-content').should('have.text', '1');
    cy.sendEditorStartCommand('');
    cy.get('.show-state-variables-button').should('have.class', 'mat-badge-hidden');
  });

  it('marks the element the author points at in the list of the section', () => {
    addNewSection();
    clickInSectionMenu(0, 'list');
    cy.get('.temporaryHighlight').should('not.exist');
    cy.contains('mat-list-item', 'text_1').trigger('mouseenter');
    cy.get('.temporaryHighlight').should('have.length', 1).and('contain.text', 'A');
    cy.contains('mat-list-item', 'text_1').trigger('mouseleave');
    cy.get('.temporaryHighlight').should('not.exist');
  });
});

describe('Elements on the canvas', () => {
  /* A frame lies over the cells of the grid. It lets a drag through while there is one, whether an element is
     dragged in from the element bar or moved on the canvas (#1590). */
  it('lets a drag through a frame while it lasts', () => {
    open(unit([{
      sections: [section({
        type: 'frame',
        id: 'frame_1',
        alias: 'frame_1',
        position: {
          gridColumn: 1, gridColumnRange: 1, gridRow: 1, gridRowRange: 2
        }
      }, text('text_1', 'A'))]
    }]));
    const frame = (): Cypress.Chainable => cy.get('aspect-editor-dynamic-overlay:has(aspect-frame)');
    const dataTransfer = new DataTransfer();

    frame().should('have.css', 'pointer-events', 'auto');
    cy.contains('aspect-ui-element-toolbox button', 'Text').trigger('dragstart', { dataTransfer });
    frame().should('have.css', 'pointer-events', 'none');
    cy.contains('aspect-ui-element-toolbox button', 'Text').trigger('dragend', { dataTransfer });
    frame().should('have.css', 'pointer-events', 'auto');
  });

  it('shows a picture in the cell of the table dialog once it is loaded', () => {
    open(unit([{
      sections: [section({
        type: 'table',
        id: 'table_1',
        alias: 'table_1',
        gridColumnSizes: [{ value: 1, unit: 'fr' }],
        gridRowSizes: [{ value: 1, unit: 'fr' }],
        position: {
          gridColumn: 1, gridColumnRange: 1, gridRow: 1, gridRowRange: 1
        }
      })]
    }]));
    cy.get('aspect-editor-dynamic-overlay aspect-table').dblclick({ force: true });
    cy.stubFileInput();
    addTableCellElement('Bild', 1, 1);
    uploadFile('446878.jpeg');
    cy.get('aspect-image-resize-dialog').contains('button', 'Speichern').click();
    cy.get('mat-dialog-content aspect-table img').should('be.visible');
  });

  it('shows a formula changed in the text editor', () => {
    open(unit([{
      sections: [section({
        ...text('text_1', 'Formel: <aspect-nodeview-math-formula formula="a"></aspect-nodeview-math-formula>')
      })]
    }]));
    cy.get('aspect-editor-dynamic-overlay aspect-text').dblclick({ force: true });
    const formula = (): Cypress.Chainable => cy.get('.ProseMirror aspect-nodeview-math-formula .formula-field');
    formula().should('contain.text', 'a').click();
    formula().should('have.attr', 'contenteditable', 'true').invoke('text', 'xyz').trigger('blur');
    formula().should('not.have.attr', 'contenteditable');
    formula().should('contain.text', 'xyz');
  });
});
