const FIELD = 'math-field_read-only';
const AREA = 'text-area-math_read-only';
const EDITABLE = 'math-field_editable';

/** The answer the read-only Formelbereich is resumed with: it has no preset of its own. */
const AREA_VALUE = JSON.stringify([{ type: 'text', value: 'ab ' }, { type: 'math', value: 'x+234' }]);

interface ElementCode { id: string; status: string; value: string }

/** The element codes of the player's last report to the host. */
function collectReports(): { codes: ElementCode[] } {
  const reported: { codes: ElementCode[] } = { codes: [] };
  cy.window().then(win => {
    const collect = ({ source, data }: MessageEvent): void => {
      const elementCodes = data?.unitState?.dataParts?.elementCodes;
      if (source !== win || data?.type !== 'vopStateChangedNotification' || !elementCodes) return;
      reported.codes = JSON.parse(elementCodes);
    };
    win.parent.addEventListener('message', collect);
    win.addEventListener('pagehide', () => win.parent.removeEventListener('message', collect));
  });
  return reported;
}

/** The math field of the element, as MathLive renders it. */
const mathFieldOf = (id: string) => cy.get(`[data-element-id="${id}"] math-field`).first();

/** A dead key, such as ^ or ´, as the browser sends it to MathLive's own input element: a composition. */
function pressDeadKey(id: string, composed: string): void {
  mathFieldOf(id).shadow().find('[part=keyboard-sink]').then($sink => {
    ['compositionstart', 'compositionupdate', 'compositionend'].forEach(type => {
      $sink[0].dispatchEvent(new CompositionEvent(type, {
        data: type === 'compositionstart' ? '' : composed, bubbles: true, composed: true
      }));
    });
  });
}

type Field = HTMLElement & { getValue(range?: unknown): string; selection: unknown };

function selectByDoubleClick(id: string): void {
  // On the 3 of x+234: the content of the formula area ends a few pixels after the 4, so its edge is no place to aim
  mathFieldOf(id).shadow().find('.ML__content span')
    .filter((_, span) => span.children.length === 0 && span.textContent === '3')
    .dblclick();
  mathFieldOf(id).should($field => {
    const field = $field[0] as Field;
    expect(field.getValue(field.selection)).to.equal('234');
  });
}

function selectAll(id: string): void {
  mathFieldOf(id).shadow().find('.ML__content').click();
  mathFieldOf(id).shadow().find('[part=keyboard-sink]').type('{ctrl}a', { force: true });
  mathFieldOf(id).should($field => {
    const field = $field[0] as Field;
    expect(field.getValue(field.selection)).to.equal('x+234');
  });
}

/** Opens the player with the unit, the formula area resumed with its answer, and collects its reports. */
function openUnit(): { codes: ElementCode[] } {
  cy.openPlayer();
  const reported = collectReports();
  cy.fixture('math-read-only-dead-key.json').then(unit => {
    cy.sendStartCommand({
      unitDefinition: JSON.stringify(unit),
      unitState: {
        dataParts: { elementCodes: JSON.stringify([{ id: AREA, status: 'VALUE_CHANGED', value: AREA_VALUE }]) }
      }
    });
  });
  mathFieldOf(AREA).should($field => {
    expect(($field[0] as Field).getValue()).to.equal('x+234');
  });
  return reported;
}

/** Once the editable field's answer has arrived, the same report holds what the read-only ones answer. */
function expectNothingReportedIn(reported: { codes: ElementCode[] }): void {
  cy.clickOutside();
  mathFieldOf(EDITABLE).shadow().find('.ML__content').click()
    .type('1');
  cy.clickOutside();
  cy.wrap(reported).should(({ codes }) => {
    expect(codes.find(code => code.id === EDITABLE)?.value).to.equal('1');
    const field = codes.find(code => code.id === FIELD);
    expect(field?.status).to.not.equal('VALUE_CHANGED');
    expect(field?.value).to.equal('x+234');
    expect(codes.find(code => code.id === AREA)?.value).to.equal(AREA_VALUE);
  });
}

/** One composition event, as the browser sends it to MathLive's own input element. */
function dispatchComposition(id: string, type: string, data: string): void {
  mathFieldOf(id).shadow().find('[part=keyboard-sink]').then($sink => {
    $sink[0].dispatchEvent(new CompositionEvent(type, { data, bubbles: true, composed: true }));
  });
}

/** Two frames later, MathLive has drawn what a composition update gave it. */
function waitForDrawing(): void {
  cy.window().then(win => new Cypress.Promise(resolve => {
    win.requestAnimationFrame(() => win.requestAnimationFrame(resolve));
  }));
}

/* A dead key starts a composition, and MathLive deleted the selection it started over without asking whether
   the field may be changed. In a read-only Formelfeld or Formelbereich, what was selected by a double click or
   Ctrl+A went, and the player reported the rest as the answer (#1774). */
describe('Read-only math field and formula area, dead key over a selection (#1774)', () => {
  let reported: { codes: ElementCode[] };

  beforeEach('opens a player with the answer of the formula area', () => {
    reported = openUnit();
  });

  const expectNothingReported = (): void => expectNothingReportedIn(reported);

  [
    { name: 'Formelfeld', id: FIELD },
    { name: 'Formelbereich', id: AREA }
  ].forEach(({ name, id }) => {
    it(`keeps a read-only ${name} as it is when a dead key is pressed over a part selected by double click`, () => {
      selectByDoubleClick(id);
      pressDeadKey(id, '^');
      mathFieldOf(id).should($field => {
        expect(($field[0] as Field).getValue()).to.equal('x+234');
      });
      expectNothingReported();
    });

    it(`keeps a read-only ${name} as it is when a dead key is pressed over all of it, selected by Ctrl+A`, () => {
      selectAll(id);
      pressDeadKey(id, 'é');
      mathFieldOf(id).should($field => {
        expect(($field[0] as Field).getValue()).to.equal('x+234');
      });
      expectNothingReported();
    });
  });
});

/* While a dead key waits for the next key, or an IME for its text to be taken, MathLive drew the waiting
   character at the caret of a read-only Formelfeld or Formelbereich: x+234´ (#1777). Value and report
   stayed as they were. The editable field shows that the drawing is seen. */
describe('Read-only math field and formula area, waiting composition (#1777)', () => {
  let reported: { codes: ElementCode[] };

  beforeEach('opens a player with the answer of the formula area', () => {
    reported = openUnit();
  });

  [
    { name: 'Formelfeld', id: FIELD },
    { name: 'Formelbereich', id: AREA }
  ].forEach(({ name, id }) => {
    [
      { way: 'a dead key', waiting: '´', composed: 'é' },
      { way: 'an IME', waiting: 'にほ', composed: '日本' }
    ].forEach(({ way, waiting, composed }) => {
      it(`draws nothing in a read-only ${name} while ${way} waits, and keeps it as it is`, () => {
        mathFieldOf(id).shadow().find('.ML__content').click();
        dispatchComposition(id, 'compositionstart', '');
        dispatchComposition(id, 'compositionupdate', waiting);
        waitForDrawing();
        mathFieldOf(id).shadow().find('.ML__composition').should('not.exist');
        dispatchComposition(id, 'compositionend', composed);
        mathFieldOf(id).should($field => {
          expect(($field[0] as Field).getValue()).to.equal('x+234');
        });
        expectNothingReportedIn(reported);
      });
    });
  });

  it('draws the waiting character in an editable Formelfeld', () => {
    mathFieldOf(EDITABLE).shadow().find('.ML__content').click();
    dispatchComposition(EDITABLE, 'compositionstart', '');
    dispatchComposition(EDITABLE, 'compositionupdate', '´');
    waitForDrawing();
    mathFieldOf(EDITABLE).shadow().find('.ML__composition').should('have.text', '´');
    dispatchComposition(EDITABLE, 'compositionend', '');
  });
});
