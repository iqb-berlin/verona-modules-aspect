import { addElement } from '../tests/util';
import { blurFocus, narrowFirstPage } from './help-util';

/* Screenshots for help/<language>/sections.md (#1865): a selected section with its menu, and the menu Layout, in the
   expert mode. */
describe('Help: sections', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    /* The section menu stands to the left of the page, and the picture takes both. */
    narrowFirstPage(true, 460);
  });

  it('shows the section menu', () => {
    addElement('Text', 'Medium');
    cy.get('aspect-element-properties').contains('edit').click();
    cy.get('mat-dialog-container .ProseMirror').click()
      .type('{selectall}{backspace}Lies den Text über den Wasserkreislauf und beantworte dann die Fragen.');
    cy.get('mat-dialog-container').contains('button', 'Speichern').click();
    cy.get('mat-dialog-container').should('not.exist');
    cy.get('aspect-editor-section-view').first().click('bottomRight', { force: true });
    cy.get('aspect-section-menu').first().should('not.have.class', 'hidden');
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    /* The menu hangs out below a short section, so the picture is cut from the screen around the section and the
       buttons of its menu. */
    cy.get('aspect-editor-section-view').first().then(section => {
      cy.get('aspect-section-menu').first().find('button').then(buttons => {
        const boxes = [section[0], ...buttons.toArray()].map(element => element.getBoundingClientRect());
        const left = Math.min(...boxes.map(box => box.left)) - 16;
        const top = Math.min(...boxes.map(box => box.top)) - 16;
        cy.screenshot('section-menu', {
          capture: 'viewport',
          clip: {
            x: left,
            y: top,
            width: Math.max(...boxes.map(box => box.right)) + 16 - left,
            height: Math.max(...boxes.map(box => box.bottom)) + 16 - top
          }
        });
      });
    });
  });

  it('shows the menu Layout', () => {
    cy.get('aspect-section-menu').first().contains('mat-icon', 'space_dashboard').click({ force: true });
    cy.get('.mat-mdc-menu-panel').should('be.visible').and('contain.text', 'dynamisches Layout');
    cy.get('.mat-mdc-menu-panel').screenshot('section-layout');
    cy.get('body').type('{esc}');
  });
});
