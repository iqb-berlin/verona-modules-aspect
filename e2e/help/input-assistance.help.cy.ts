/* Screenshots for help/<language>/input-assistance.md (#1880), taken in the player like those of player-pages: the
   floating input aid on a PC, and the on-screen keyboard with the row of the input aid on a tablet. The player tells a
   tablet by its touch points alone (DeviceService), so the second picture only needs navigator.maxTouchPoints raised
   before the player loads. The unit is invented: e2e/fixtures/help-input-assistance.json. The window is as wide as a
   picture may be (#1865). */
describe('Help: input aids and keyboards', () => {
  it('shows the floating input aid on a PC', () => {
    cy.viewport(560, 300);
    cy.openPlayer();
    cy.loadUnit('help-input-assistance.json');
    cy.get('[data-element-id="schwester"] input').click();
    cy.get('aspect-keypad').should('be.visible').and('contain.text', 'œ');
    cy.get('aspect-keyboard').should('not.exist');
    cy.screenshot('input-assistance-keypad', { capture: 'viewport' });
  });

  it('shows the on-screen keyboard with the row of the input aid on a tablet', () => {
    cy.viewport(560, 520);
    cy.visit('http://localhost:4202/', {
      onBeforeLoad: win => Object.defineProperty(win.navigator, 'maxTouchPoints', { get: () => 5 })
    });
    cy.loadUnit('help-input-assistance.json');
    cy.get('[data-element-id="schwester"] input').click();
    cy.get('aspect-keyboard').should('be.visible').and('contain.text', 'œ');
    cy.get('aspect-keypad').should('not.exist');
    // The keyboard slides in from a height of 0 (PlayerLayoutComponent); the picture waits for its full height.
    cy.get('aspect-keyboard').should($keyboard => {
      expect($keyboard[0].getBoundingClientRect().height).to.be.greaterThan(300);
    });
    cy.screenshot('input-assistance-keyboard', { capture: 'viewport' });
  });
});
