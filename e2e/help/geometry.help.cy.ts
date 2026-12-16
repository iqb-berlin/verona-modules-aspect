import { setExpertMode } from '../tests/util';
import { openAssistant, typeInRichTextEditor } from '../tests/helpers/assistant-util';
import { blurFocus } from './help-util';

/* Screenshot for help/<language>/geometry.md (#1857): the GeoGebra assistant with its question, before a file is
   chosen. No GeoGebra file goes into the help. */
describe('Help: geometry', { testIsolation: false }, () => {
  before('opens the editor', () => {
    cy.openEditor();
    setExpertMode(false);
  });

  it('fills in the GeoGebra assistant', () => {
    openAssistant('GeoGebra');
    typeInRichTextEditor('Zeichne ein Dreieck mit drei gleich langen Seiten.');
    blurFocus();
    cy.get('mat-dialog-container').screenshot('geometry-assistant');
  });
});
