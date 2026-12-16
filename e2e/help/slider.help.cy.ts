import { addElement, setID } from '../tests/util';
import { blurFocus, narrowFirstPage } from './help-util';

/* Screenshots for help/<language>/slider.md (#1856). A slider exists in the expert mode only. */
describe('Help: slider', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    narrowFirstPage(true);
  });

  it('shows a slider and its settings', () => {
    addElement('Schieberegler', 'Auswahl');
    setID('temperatur');
    cy.get('aspect-ui-element-properties').contains('mat-form-field', 'Maximalwert').find('input')
      .clear().type('40{enter}');
    blurFocus();
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('aspect-editor-section-view').first().screenshot('slider-section');
    cy.get('aspect-element-properties').screenshot('slider-editor');
  });
});
