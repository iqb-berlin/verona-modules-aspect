import { clickButtonDialog, setExpertMode } from '../tests/util';
import { addOptionViaFormField, openAssistant, typeInRichTextEditor } from '../tests/helpers/assistant-util';
import { narrowFirstPage, screenshotDialog } from './help-util';

/* Screenshots for help/<language>/drop-list.md (#1852). The unit is invented: animals are assigned to where they
   live, built with the assistant in the simple mode, where the assistant is the only way to a drop list. The last
   screenshot shows the settings the expert mode adds. */
describe('Help: drop list', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    narrowFirstPage(false);
  });

  it('fills in the assistant for an assignment', () => {
    openAssistant('Drag & Drop');
    cy.get('mat-dialog-container').contains('button', 'Zuordnung').click();
    typeInRichTextEditor('Wo leben diese Tiere?', 0);
    typeInRichTextEditor('Tiere', 1);
    ['Fuchs', 'Hai', 'Adler'].forEach(animal => addOptionViaFormField(animal, 0));
    typeInRichTextEditor('Lebensräume', 2);
    ['Wald', 'Meer', 'Luft'].forEach(habitat => addOptionViaFormField(habitat, 2));
    screenshotDialog('drop-list-assistant', 1000);
    clickButtonDialog('Bestätigen');
  });

  it('shows the assignment on the page', () => {
    cy.get('aspect-editor-dynamic-overlay:has(aspect-drop-list)').first().click();
    cy.get('aspect-editor-section-view').first().screenshot('drop-list-start');
  });

  it('shows the settings of a target list in the simple mode', () => {
    cy.get('aspect-editor-dynamic-overlay:has(aspect-drop-list)').eq(1).click();
    cy.get('aspect-ui-element-properties').contains('mat-form-field', 'Verbundene Ablegelisten').scrollIntoView();
    cy.get('aspect-element-properties').screenshot('drop-list-target');
  });

  it('shows the settings of a target list in the expert mode', () => {
    setExpertMode(true);
    cy.get('aspect-editor-dynamic-overlay:has(aspect-drop-list)').eq(1).click();
    // The checkbox's host has no box of its own (display: contents), so the scroll goes to the checkbox inside.
    cy.get('aspect-ui-element-properties').contains('mat-checkbox', 'Verdrängen erlauben').scrollIntoView();
    cy.get('aspect-element-properties').screenshot('drop-list-target-expert');
  });
});
