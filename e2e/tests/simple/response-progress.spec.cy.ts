import {
  addElement, setCheckbox, addPostMessageStub, setPreferencesElement
} from '../util';

/* The player told the host a unit was still complete after a required response had been taken back
   again (#1354). What the host is told matters twice over: it decides whether navigation is denied,
   and only a denied navigation makes the player show its "input required" messages. */
describe('responseProgress of a required response', { testIsolation: false }, () => {
  context('editor', () => {
    before('opens an editor', () => {
      cy.openEditor();
    });

    it('adds a required text field', () => {
      addElement('Eingabefeld', 'Eingabe', 'field1');
      setCheckbox('Pflichtfeld', true);
    });

    // Beside the field in both player tests: COMPLETE is reached only with the slider left out (#1735).
    it('adds a read-only required slider', () => {
      addElement('Schieberegler');
      setPreferencesElement('Schieberegler mit Schreibschutz', { readOnly: true, required: true });
    });

    after('saves unit definition', () => {
      cy.saveUnit('e2e/downloads/response-progress.json');
    });
  });

  context('player', () => {
    before('opens player and loads unit', () => {
      cy.openPlayer();
      addPostMessageStub();
      cy.loadUnit('../downloads/response-progress.json');
    });

    it('reports COMPLETE while the field is filled and NONE once it is cleared again', () => {
      cy.get('aspect-text-field input').type('abc');
      expectLastResponseProgress('COMPLETE');

      cy.get('aspect-text-field input').clear();
      expectLastResponseProgress('NONE');
    });

    /* The read-only slider beside the field is required too, but nobody can answer it: its write
       protection disables its control, which held the progress at SOME for good (#1735). A stub of its
       own, as Cypress keeps the alias of the one made in `before` for the first test only; what counts
       here is reported after the typing. */
    it('reports COMPLETE with the read-only required slider unanswered (#1735)', () => {
      addPostMessageStub();
      cy.get('aspect-slider input[type="range"]').should('be.disabled');
      cy.get('aspect-text-field input').type('abc');
      expectLastResponseProgress('COMPLETE');
    });

    /* The host denies the navigation with its reasons in capitals (#1623). Only missing responses show
       the "input required" messages; a presentation still incomplete leaves the fields as they are.
       Loaded again, so that the field is empty and nobody has touched it yet. */
    it('shows the required field as missing only when the host denies for incomplete responses', () => {
      cy.loadUnit('../downloads/response-progress.json');
      cy.get('aspect-text-field mat-error').should('not.exist');

      sendNavigationDenied('PRESENTATION_INCOMPLETE');
      // What is checked is that nothing changes, so it takes a fixed wait: a posted message is delivered
      // in a task of its own.
      cy.wait(300);
      cy.get('aspect-text-field mat-error').should('not.exist');

      sendNavigationDenied('RESPONSES_INCOMPLETE');
      cy.get('aspect-text-field mat-error').should('be.visible');
    });
  });
});

function sendNavigationDenied(reason: 'PRESENTATION_INCOMPLETE' | 'RESPONSES_INCOMPLETE'): void {
  cy.window().then(window => {
    window.postMessage({ type: 'vopNavigationDeniedNotification', sessionId: 'dev', reason: [reason] }, '*');
  });
}

/* The stub collects every state changed notification the player sent, so what counts is the last one
   carrying a responseProgress. Asserted inside `should`, which retries: the notification follows the
   input with a delay of its own. */
function expectLastResponseProgress(expected: string): void {
  cy.get('@postMessage').should(stub => {
    const calls = (stub as unknown as {
      args: { unitState?: { responseProgress?: string } }[][]
    }).args;
    const reported = calls
      .map(call => call[0]?.unitState?.responseProgress)
      .filter(progress => progress !== undefined);
    expect(reported[reported.length - 1]).to.equal(expected);
  });
}
