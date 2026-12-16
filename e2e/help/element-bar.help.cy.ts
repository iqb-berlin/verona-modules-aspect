import { setExpertMode } from '../tests/util';

/* Screenshots for help/<language>/element-bar.md (#1852, #1865): the element bar in the expert mode and in the simple
   mode, which shows only the tab of the assistants. */
describe('Help: element bar', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
  });

  it('shows the element bar in the expert mode', () => {
    setExpertMode(true);
    cy.get('aspect-ui-element-toolbox [role="tab"]').should('have.length', 2).first().click();
    cy.get('aspect-ui-element-toolbox').screenshot('element-bar-expert');
  });

  it('shows the element bar in the simple mode', () => {
    setExpertMode(false);
    cy.get('aspect-ui-element-toolbox [role="tab"]').should('have.length', 1);
    cy.get('aspect-ui-element-toolbox').screenshot('element-bar-simple');
  });
});
