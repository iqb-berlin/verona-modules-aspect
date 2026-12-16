import { addNewPage, setExpertMode } from '../tests/util';

/* Screenshot for help/<language>/pages.md (#1865): the page menu in the expert mode, in a unit of two pages. */
describe('Help: pages', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    setExpertMode(true);
  });

  it('shows the page menu', () => {
    addNewPage();
    cy.get('aspect-editor-page-view').should('have.length', 2);
    cy.get('aspect-editor-page-view').first().contains('button', 'more_vert').click();
    cy.get('.mat-mdc-menu-panel').should('be.visible').and('contain.text', 'Seite dauerhaft sichtbar');
    cy.get('.mat-mdc-menu-panel').screenshot('page-menu');
    cy.get('body').type('{esc}');
  });
});
