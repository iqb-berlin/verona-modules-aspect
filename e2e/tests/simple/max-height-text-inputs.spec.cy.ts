const MAX_HEIGHT = 200;

const frame = (id: string): string => `[data-element-id="${id}"]`;

/** The input area of the element ends inside its frame, and so above the element below, and scrolls what
    does not fit there. */
function expectToScrollInsideItsFrame(id: string, inputArea: string): void {
  cy.get(frame(id)).should($frame => {
    const frameBox = $frame[0].getBoundingClientRect();
    const area = $frame.find(inputArea)[0];
    expect(frameBox.height, 'frame').to.be.at.most(MAX_HEIGHT);
    expect(area.getBoundingClientRect().bottom, 'input area').to.be.at.most(frameBox.bottom);
    expect(area.scrollHeight, 'scrolled content').to.be.greaterThan(area.clientHeight);
  });
}

/* With a maximum height the element's frame stopped there, but the input area set its own height -- from its
   content or its rows -- and ran out of the frame over the elements below (#1753). Each field here grows with
   its content, up to a maximum height of 200 px. The math field has its lines from the unit: Enter starts a
   line only in text mode. */
describe('Text inputs with a maximum height (#1753)', { testIsolation: false }, () => {
  before('opens a player and loads the unit', () => {
    cy.openPlayer();
    cy.loadUnit('max-height-text-inputs.json');
  });

  it('scrolls a text area that grows with its content inside its frame', () => {
    const lines = Array.from({ length: 15 }, (_, index) => `Zeile ${index + 1}`);
    cy.get(`${frame('text-area_limited')} textarea`).type(lines.join('{enter}'), { delay: 0 });

    expectToScrollInsideItsFrame('text-area_limited', 'textarea');
  });

  it('scrolls a multi-line math field that grows with its content inside its frame', () => {
    cy.get(`${frame('math-field_limited')} math-field`).shadow().find('.ML__text').should('have.length.at.least', 1);

    expectToScrollInsideItsFrame('math-field_limited', 'math-field');
  });

  it('scrolls a formula area that grows with its content inside its frame', () => {
    cy.get(`${frame('text-area-math_limited')} .text-area`).click();
    cy.focused().type('Ein Wort nach dem anderen '.repeat(40), { delay: 0 });

    expectToScrollInsideItsFrame('text-area-math_limited', '.text-area');
  });
});
