import type { PlayerConfigOptions } from '../../support/index';
import { addPostMessageStub } from '../util';

type NavigationTargets = PlayerConfigOptions['enabledNavigationTargets'];

const BUTTON_LABELS = ['Auf der Seite', 'Im Lückentext'];

function navigationButtons(): Cypress.Chainable<JQuery<HTMLElement>> {
  return cy.get('aspect-button').filter((_, button) => BUTTON_LABELS.includes((button.textContent || '').trim()));
}

function expectButtons(visible: boolean): void {
  BUTTON_LABELS.forEach(label => {
    cy.contains('aspect-button', label).should(visible ? 'be.visible' : 'not.be.visible');
  });
}

function sendNavigationTargets(enabledNavigationTargets: NavigationTargets): void {
  cy.window().then(win => {
    win.postMessage({
      type: 'vopPlayerConfigChangedNotification',
      playerConfig: { enabledNavigationTargets }
    }, '*');
  });
}

/* A button for unit navigation is offered only while the host allows its target. The same button
   is placed on the page and in a cloze: the children of a cloze are hidden in code rather than in a
   template and once followed the opposite rule (#1583). */
describe('Enabled navigation targets', () => {
  it('follows the targets the host sends at the start and while the unit runs', () => {
    cy.openPlayer();
    cy.loadUnitWithOptions('unit-navigation-targets.json', { enabledNavigationTargets: ['PREVIOUS'] });
    navigationButtons().should('have.length', BUTTON_LABELS.length);
    expectButtons(false);

    sendNavigationTargets(['NEXT']);
    expectButtons(true);

    sendNavigationTargets([]);
    expectButtons(false);

    sendNavigationTargets(undefined);
    expectButtons(true);
  });

  /* Units name the target in small letters, the host gets it in capitals (#1623). The button in a cloze
     sends its request through other code than the one on the page, which `button.spec` covers. */
  it('asks the host for NEXT from the button in a cloze', () => {
    cy.openPlayer();
    cy.loadUnitWithOptions('unit-navigation-targets.json', { enabledNavigationTargets: ['NEXT'] });
    addPostMessageStub();
    cy.contains('aspect-button', 'Im Lückentext').find('button').click();
    expectNavigationRequest('NEXT');
  });

  /* The button at the end of the last page shows once the unit has been seen completely and the host
     allows NEXT; both are told in capitals since #1623. */
  it('offers the button at the end of the last page only while NEXT is allowed, and asks for NEXT', () => {
    cy.openPlayer();
    cy.loadUnitWithOptions('unit-navigation-targets.json', { enabledNavigationTargets: ['PREVIOUS'] });
    navigationButtons().should('have.length', BUTTON_LABELS.length);
    cy.get('aspect-unit-nav-next').should('not.exist');

    sendNavigationTargets(['NEXT']);
    cy.get('aspect-unit-nav-next').should('be.visible');

    // Once it has shown, the unit counts as seen: what hides it now is the host alone.
    sendNavigationTargets([]);
    cy.get('aspect-unit-nav-next').should('not.exist');
    sendNavigationTargets(['NEXT']);
    cy.get('aspect-unit-nav-next').should('be.visible');

    addPostMessageStub();
    cy.get('aspect-unit-nav-next .svg-container').click();
    expectNavigationRequest('NEXT');
  });
});

function expectNavigationRequest(target: string): void {
  cy.get('@postMessage').should('be.calledWithMatch', Cypress.sinon.match({
    type: 'vopUnitNavigationRequestedNotification',
    target
  }));
}
