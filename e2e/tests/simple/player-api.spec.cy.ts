import { addPostMessageStub } from '../util';

/* What the player tells its host follows the player API 7.0 (#1623). The values it reads and reports in
   capitals are covered where they take effect: paging mode, print mode, navigation targets, response
   progress, the reasons of a denied navigation and the unit navigation of a button. */
describe('player API 7.0', () => {
  it('sends its metadata as the text of its metadata block, with spec version 7.0', () => {
    const readyNotifications: { metadata?: unknown }[] = [];
    cy.on('window:before:load', (window: Window) => {
      window.parent.addEventListener('message', (event: MessageEvent<unknown>) => {
        const { data } = event;
        if (event.source === window && typeof data === 'object' && data !== null &&
          'type' in data && data.type === 'vopReadyNotification') {
          readyNotifications.push(data);
        }
      });
    });
    cy.openPlayer();
    cy.wrap(readyNotifications).should('have.length', 1).then(() => {
      const { metadata } = readyNotifications[0];
      expect(metadata).to.be.a('string');
      expect(JSON.parse(metadata as string)).to.include({ id: 'iqb-player-aspect', specVersion: '7.0' });
    });
  });

  it('stamps its state with the date and time as text', () => {
    cy.openPlayer();
    addPostMessageStub();
    cy.loadUnit('paging-mode.json');
    cy.get('@postMessage').should('be.calledWithMatch', Cypress.sinon.match({
      type: 'vopStateChangedNotification',
      timeStamp: Cypress.sinon.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/)
    }));
  });

  it('reports its presentation progress in capitals', () => {
    cy.openPlayer();
    addPostMessageStub();
    cy.loadUnit('paging-mode.json');
    cy.get('@postMessage').should('be.calledWithMatch', Cypress.sinon.match({
      type: 'vopStateChangedNotification',
      unitState: Cypress.sinon.match({ presentationProgress: Cypress.sinon.match(/^(NONE|SOME|COMPLETE)$/) })
    }));
  });

  it('reports no change of the window focus', () => {
    cy.openPlayer();
    addPostMessageStub();
    cy.loadUnit('paging-mode.json');
    cy.window().then(window => {
      window.dispatchEvent(new Event('blur'));
      window.dispatchEvent(new Event('focus'));
    });
    // What is checked is that nothing arrives, so it takes a fixed wait: a posted message is delivered
    // in a task of its own.
    cy.wait(300);
    cy.get('@postMessage').should('not.be.calledWithMatch', Cypress.sinon.match({
      type: 'vopWindowFocusChangedNotification'
    }));
  });
});
