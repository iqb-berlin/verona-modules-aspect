/* Screenshots for help/<language>/player-pages.md (#1880). The chapter is about the player, so unlike the other guides
   its pictures come from the player: a page with the triangles of the display "Schaltflächen", and the permanently
   visible page beside the first page. The units are invented: e2e/fixtures/help-player-pages.json and
   help-player-pages-always-visible.json. The window is as wide as a picture may be (#1865), and as high as each
   picture needs. */
describe('Help: the unit in the player', () => {
  it('shows the second of three pages with both triangles', () => {
    cy.viewport(560, 420);
    cy.openPlayer();
    cy.loadUnitWithOptions('help-player-pages.json', { pagingMode: 'BUTTONS' });
    cy.get('.next > .page-nav-button').filter(':visible').click();
    cy.contains('Wie war das Wetter am Morgen?').should('be.visible');
    cy.get('.previous > .page-nav-button').filter(':visible').should('have.length', 1);
    cy.get('.next > .page-nav-button').filter(':visible').should('have.length', 1);
    cy.screenshot('player-pages-buttons', { capture: 'viewport' });
  });

  it('shows the permanently visible page on the left', () => {
    cy.viewport(560, 320);
    cy.openPlayer();
    cy.loadUnitWithOptions('help-player-pages-always-visible.json', { pagingMode: 'SEPARATE' });
    cy.contains('Ein Tag im April').should('be.visible');
    cy.contains('Wie war das Wetter am Mittag?').should('be.visible');
    cy.screenshot('player-pages-always-visible', { capture: 'viewport' });
  });
});
