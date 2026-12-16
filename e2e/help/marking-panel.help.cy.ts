import { addTextElement, clickButtonDialog, setID } from '../tests/util';
import {
  openAssistant, selectOptionInDialog, selectRadioButtonInDialog, typeInRichTextEditor
} from '../tests/helpers/assistant-util';
import { blurFocus, narrowFirstPage, screenshotDialog } from './help-util';

/* Screenshots for help/<language>/marking-panel.md (#1857): the assistant for marking and the section it makes, in the
   simple mode. The text is invented. */
describe('Help: marking panel', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    narrowFirstPage(false);
  });

  it('fills in the assistant for marking and shows its section', () => {
    addTextElement('Der Igel sammelt im Herbst Laub für sein Winterquartier.');
    setID('igel');
    openAssistant('Markieren');
    typeInRichTextEditor('Markiere, was der Igel im Herbst sammelt.', 0);
    selectOptionInDialog('Verfügbare Textelemente', 'igel');
    selectRadioButtonInDialog('wortweise');
    blurFocus();
    screenshotDialog('marking-panel-assistant', 1000);
    clickButtonDialog('Bestätigen');
    cy.get('mat-snack-bar-container', { timeout: 15000 }).should('not.exist');
    cy.get('aspect-editor-section-view').last().screenshot('marking-panel-section');
  });
});
