import unit from '../../fixtures/math-function-script-backspace.json';
import { keycapWith, pressKeycap, VISIBLE_KEYBOARD_LAYER } from '../util';

const FIELD = 'math-field_answer';
const AREA = 'text-area-math_answer';

/** The Formelbereich is resumed with an empty formula between two empty texts, which the keys then fill. */
const AREA_VALUE = JSON.stringify([
  { type: 'text', value: '' }, { type: 'math', value: '' }, { type: 'text', value: '' }
]);

type Field = HTMLElement & { getValue(): string; setValue(value: string): void; position: number };

/** What the player last reported to the host as the formula of the element: of the Formelbereich its formula. */
function collectReportedFormula(id: string): { formula: string | null } {
  const reported: { formula: string | null } = { formula: null };
  cy.window().then(win => {
    const collect = ({ source, data }: MessageEvent): void => {
      const elementCodes = data?.unitState?.dataParts?.elementCodes;
      if (source !== win || data?.type !== 'vopStateChangedNotification' || !elementCodes) return;
      const code = (JSON.parse(elementCodes) as { id: string; value: string }[]).find(entry => entry.id === id);
      if (!code) return;
      reported.formula = id === AREA ?
        (JSON.parse(code.value) as { type: string; value: string }[])
          .find(segment => segment.type === 'math')?.value ?? null :
        code.value;
    };
    win.parent.addEventListener('message', collect);
    win.addEventListener('pagehide', () => win.parent.removeEventListener('message', collect));
  });
  return reported;
}

/** The math field of the element, as MathLive renders it: of the Formelbereich its formula. */
const mathFieldOf = (id: string) => cy.get(`[data-element-id="${id}"] math-field`).first();

const typeKeys = (id: string, keys: string) => mathFieldOf(id).shadow().find('[part=keyboard-sink]')
  .type(keys, { force: true });

const expectValue = (id: string, value: string) => mathFieldOf(id).should($field => {
  expect(($field[0] as Field).getValue()).to.equal(value);
});

const showLayer = (label: string) => cy.get(`${VISIBLE_KEYBOARD_LAYER} [data-layer]`).contains(label)
  .trigger('pointerdown', { button: 0 });

const pressShift = () => pressKeycap(cy.get(`${VISIBLE_KEYBOARD_LAYER} .shift[id]`));

const pressKeyFor = (latex: string) => pressKeycap(
  keycapWith(`the key for ${latex}`, definition => definition.latex === latex)
);

/** The key of the integral, with its two limits, the integrand and dx. */
const INTEGRAL = '\\int^{{#?}}_{#?}\\!#?\\,\\mathrm{d}x';

/** Tab moves to the next box of the formula; `type` has no Tab, so its keydown is sent as MathLive reads it. */
const pressTab = (id: string) => mathFieldOf(id).shadow().find('[part=keyboard-sink]')
  .trigger('keydown', {
    key: 'Tab', code: 'Tab', keyCode: 9, force: true
  });

const pressBackspace = () => pressKeycap(
  keycapWith('the backspace key', ({ command }) => String(command).includes('deleteBackward'))
);

/* Backspace in the exponent of ln or log took the whole function with it, and at the start of a filled
   exponent as well. Once the exponent of sin, cos, tan or the limit of lim was deleted, the caret went before
   the function: a 5 typed next stood in front of it (#1782). The same went for the last limit of an integral
   (#1794). A selected exponent and the index of ln took the function with them (#1795). */
describe('Math field and formula area, Backspace in the exponent of a function (#1782)', () => {
  let reported: { formula: string | null };

  [
    { name: 'Formelfeld', id: FIELD },
    { name: 'Formelbereich', id: AREA }
  ].forEach(({ name, id }) => {
    context(name, () => {
      beforeEach('opens a player with the formula area resumed, and collects the reports', () => {
        cy.openPlayer();
        reported = collectReportedFormula(id);
        cy.sendStartCommand({
          unitDefinition: JSON.stringify(unit),
          unitState: {
            dataParts: { elementCodes: JSON.stringify([{ id: AREA, status: 'VALUE_CHANGED', value: AREA_VALUE }]) }
          }
        });
        mathFieldOf(id).shadow().find('.ML__content').click();
        showLayer('∞π%');
      });

      const typeAndReport = (value: string): void => {
        typeKeys(id, '5');
        expectValue(id, value);
        cy.clickOutside();
        cy.wrap(reported).its('formula').should('equal', value);
      };

      it('deletes the exponent of ln character by character with the Backspace key, and then the exponent', () => {
        pressKeyFor('\\ln');
        typeKeys(id, '^23');
        expectValue(id, '\\ln^{23}');
        pressBackspace();
        expectValue(id, '\\ln^2');
        pressBackspace();
        expectValue(id, '\\ln^{}');
        pressBackspace();
        expectValue(id, '\\ln');
        typeAndReport('\\ln5');
      });

      it('deletes the exponent of log character by character with a physical Backspace, and then the exponent', () => {
        pressKeyFor('\\log');
        typeKeys(id, '^23');
        expectValue(id, '\\log^{23}');
        typeKeys(id, '{backspace}');
        expectValue(id, '\\log^2');
        typeKeys(id, '{backspace}{backspace}');
        expectValue(id, '\\log');
        typeAndReport('\\log5');
      });

      it('puts the caret before ln on Backspace at the start of its filled exponent', () => {
        pressKeyFor('\\ln');
        typeKeys(id, '^23{leftarrow}{leftarrow}');
        pressBackspace();
        expectValue(id, '\\ln^{23}');
        typeAndReport('5\\ln^{23}');
      });

      it('puts the caret at the end of the base of a log on Backspace at the start of its filled exponent', () => {
        mathFieldOf(id).then($field => {
          const field = $field[0] as Field;
          field.setValue('\\log_{4}^{23}\\left(8\\right)');
          // 0 is the start of the field, 1 the start of the base, 2 behind the 4, 3 the start of the exponent
          field.position = 3;
        });
        typeKeys(id, '{backspace}');
        expectValue(id, '\\log_{4}^{23}\\left(8\\right)');
        typeAndReport('\\log_{45}^{23}\\left(8\\right)');
      });

      it('takes the empty exponent of sin⁻¹ out and leaves the caret behind sin', () => {
        // The key is found by its own definition; Shift makes it insert sin⁻¹
        pressShift();
        pressKeyFor('\\sin');
        expectValue(id, '\\sin^{-1}');
        // The first Backspace goes into the exponent, the next two delete its characters
        pressBackspace();
        pressBackspace();
        pressBackspace();
        expectValue(id, '\\sin^{}');
        pressBackspace();
        expectValue(id, '\\sin');
        typeAndReport('\\sin5');
      });

      // The caret went before the last character of the field, here before the 7
      it('takes the empty exponent of sin out and leaves the caret behind sin, with more behind it', () => {
        mathFieldOf(id).then($field => {
          const field = $field[0] as Field;
          field.setValue('\\sin^{2}+7');
          // 0 is the start of the field, 1 the start of the exponent, 2 behind the 2
          field.position = 2;
        });
        typeKeys(id, '{backspace}');
        expectValue(id, '\\sin^{}+7');
        typeKeys(id, '{backspace}');
        expectValue(id, '\\sin+7');
        typeAndReport('\\sin5+7');
      });

      // With the other script left, the caret goes before the deleted one, not over the other
      it('takes the empty exponent of a log with base out and leaves the caret at the end of the base', () => {
        mathFieldOf(id).then($field => {
          const field = $field[0] as Field;
          field.setValue('\\log_{4}^{}\\left(8\\right)');
          // 0 is the start of the field, 1 the start of the base, 2 behind the 4, 3 in the empty exponent
          field.position = 3;
        });
        typeKeys(id, '{backspace}');
        expectValue(id, '\\log_4\\left(8\\right)');
        typeAndReport('\\log_{45}\\left(8\\right)');
      });

      it('takes the empty index of sin out and leaves the caret before sin and its exponent', () => {
        mathFieldOf(id).then($field => {
          const field = $field[0] as Field;
          field.setValue('\\sin_{}^{2}+7');
          // 0 is the start of the field, 1 in the empty index
          field.position = 1;
        });
        typeKeys(id, '{backspace}');
        expectValue(id, '\\sin^2+7');
        typeAndReport('5\\sin^2+7');
      });

      it('takes the empty limit of lim out and leaves the caret behind lim', () => {
        pressKeyFor('\\lim_{#?}');
        typeKeys(id, 'x');
        expectValue(id, '\\lim_{x}');
        typeKeys(id, '{backspace}');
        expectValue(id, '\\lim_{}');
        typeKeys(id, '{backspace}');
        expectValue(id, '\\lim');
        typeAndReport('\\lim5');
      });

      // A base typed with _ has no box, which would take the log with it as on a freshly inserted one (#1715)
      it('takes an empty base of log out that has no box, and keeps the log', () => {
        pressKeyFor('\\log');
        typeKeys(id, '_');
        expectValue(id, '\\log_{}');
        typeKeys(id, '{backspace}');
        expectValue(id, '\\log');
        typeAndReport('\\log5');
      });

      /* The caret goes to the end of the base, which is empty here: it got a box there, and the next Backspace
         took the whole log */
      it('takes the empty exponent of a log out and leaves its empty base without a box', () => {
        pressKeyFor('\\log');
        typeKeys(id, '_{rightarrow}^');
        expectValue(id, '\\log_{}^{}');
        pressBackspace();
        expectValue(id, '\\log_{}');
        typeAndReport('\\log_5');
      });

      it('takes the empty exponent and then the empty base of a log out with a physical Backspace', () => {
        mathFieldOf(id).then($field => {
          const field = $field[0] as Field;
          field.setValue('\\log_{}^{}+7');
          // 0 is the start of the field, 1 the start of the empty base, 2 in the empty exponent
          field.position = 2;
        });
        typeKeys(id, '{backspace}');
        expectValue(id, '\\log_{}+7');
        typeKeys(id, '{backspace}');
        expectValue(id, '\\log+7');
        typeAndReport('\\log5+7');
      });

      /* Once the last limit of an integral was deleted, the caret went before the last character of the field:
         between d and x, or before the 7 */
      context('limits of an integral (#1794)', () => {
        it('takes the last empty limit of an integral out and leaves the caret behind the integral sign', () => {
          pressKeyFor(INTEGRAL);
          typeKeys(id, 'a');
          pressTab(id);
          typeKeys(id, 'b');
          pressTab(id);
          typeKeys(id, 'x');
          expectValue(id, '\\int_{a}^{b}\\!x\\,\\mathrm{d}x');
          // x, the negative space \!, into the upper limit, b, the upper limit, a, the lower limit
          for (let i = 0; i < 7; i++) pressBackspace();
          expectValue(id, '\\int\\,\\mathrm{d}x');
          typeAndReport('\\int5\\,\\mathrm{d}x');
        });

        it('takes the last empty limit of an integral out with a physical Backspace, with more behind it', () => {
          mathFieldOf(id).then($field => {
            const field = $field[0] as Field;
            field.setValue('\\int_{a}^{b}\\!x\\,\\mathrm{d}x+7');
            // 0 is the start of the field, 7 behind the x
            field.position = 7;
          });
          typeKeys(id, '{backspace}'.repeat(6));
          expectValue(id, '\\int_{}\\,\\mathrm{d}x+7');
          typeKeys(id, '{backspace}');
          expectValue(id, '\\int\\,\\mathrm{d}x+7');
          typeAndReport('\\int5\\,\\mathrm{d}x+7');
        });

        it('takes the last empty limit out when it is the upper one, the lower one deleted first', () => {
          mathFieldOf(id).then($field => {
            const field = $field[0] as Field;
            field.setValue('\\int^{b}x\\,\\mathrm{d}x+7');
            // 0 is the start of the field, 1 the start of the upper limit, 2 behind the b
            field.position = 2;
          });
          pressBackspace();
          expectValue(id, '\\int^{}x\\,\\mathrm{d}x+7');
          pressBackspace();
          expectValue(id, '\\int x\\,\\mathrm{d}x+7');
          typeAndReport('\\int5x\\,\\mathrm{d}x+7');
        });

        // With the other limit left, the caret stays where MathLive put it
        it('takes the empty upper limit of an integral out and leaves the caret at the end of the lower one', () => {
          mathFieldOf(id).then($field => {
            const field = $field[0] as Field;
            field.setValue('\\int_{a}^{}x\\,\\mathrm{d}x+7');
            // 0 is the start of the field, 1 the start of the lower limit, 2 behind the a, 3 in the upper limit
            field.position = 3;
          });
          typeKeys(id, '{backspace}');
          expectValue(id, '\\int_{a}x\\,\\mathrm{d}x+7');
          typeAndReport('\\int_{a5}x\\,\\mathrm{d}x+7');
        });

        it('takes the empty lower limit of an integral out and leaves the caret before the integral', () => {
          mathFieldOf(id).then($field => {
            const field = $field[0] as Field;
            field.setValue('\\int_{}^{b}x\\,\\mathrm{d}x+7');
            // 0 is the start of the field, 1 in the empty lower limit
            field.position = 1;
          });
          typeKeys(id, '{backspace}');
          expectValue(id, '\\int^{b}x\\,\\mathrm{d}x+7');
          typeAndReport('5\\int^{b}x\\,\\mathrm{d}x+7');
        });
      });

      /* A selection that was all of the exponent of a function, the index of ln, the limit of lim or the only
         limit of an integral took the whole function with it, on Backspace, Delete, a cut, and on Alt+Backspace
         or Alt+Delete whose word was all of it. A Backspace in the index of ln took the whole ln. */
      context('selected script, and the index of ln (#1795)', () => {
        const selectBack = (characters: number) => typeKeys(id, `{shift}${'{leftarrow}'.repeat(characters)}`);

        it('leaves the selected exponent of ln empty on the Backspace key', () => {
          pressKeyFor('\\ln');
          typeKeys(id, '^23');
          selectBack(2);
          pressBackspace();
          expectValue(id, '\\ln^{}');
          typeAndReport('\\ln^5');
        });

        it('leaves the selected exponent of ln empty on Delete, and takes it out with the next Backspace', () => {
          pressKeyFor('\\ln');
          typeKeys(id, '^23');
          selectBack(2);
          typeKeys(id, '{del}');
          expectValue(id, '\\ln^{}');
          typeKeys(id, '{backspace}');
          expectValue(id, '\\ln');
          typeAndReport('\\ln5');
        });

        it('leaves the exponent of ln empty that is all cut, and hands its characters on', () => {
          pressKeyFor('\\ln');
          typeKeys(id, '^23');
          selectBack(2);
          // A cut as Ctrl+X or the menu hands it to MathLive, which copies into the event
          mathFieldOf(id).shadow().find('[part=keyboard-sink]').then($sink => {
            const cut = new ClipboardEvent('cut', { clipboardData: new DataTransfer(), bubbles: true, composed: true });
            $sink[0].dispatchEvent(cut);
            expect(cut.clipboardData?.getData('application/x-latex')).to.equal('23');
          });
          expectValue(id, '\\ln^{}');
          typeAndReport('\\ln^5');
        });

        // MathLive had recorded the cut with the box that kept it from widening, which undo brought back
        it('brings back the emptied exponent of ln without a box on undo after a cut and a key', () => {
          pressKeyFor('\\ln');
          typeKeys(id, '^23');
          selectBack(2);
          mathFieldOf(id).shadow().find('[part=keyboard-sink]').then($sink => {
            $sink[0].dispatchEvent(new ClipboardEvent('cut', {
              clipboardData: new DataTransfer(), bubbles: true, composed: true
            }));
          });
          typeKeys(id, '5');
          expectValue(id, '\\ln^5');
          typeKeys(id, '{ctrl}z');
          expectValue(id, '\\ln^{}');
          typeKeys(id, '{ctrl}z');
          expectValue(id, '\\ln^{23}');
          typeKeys(id, '{rightarrow}');
          typeAndReport('\\ln^{235}');
        });

        it('leaves the exponent of ln empty on Alt+Backspace behind it', () => {
          pressKeyFor('\\ln');
          typeKeys(id, '^23{alt}{backspace}');
          expectValue(id, '\\ln^{}');
          typeAndReport('\\ln^5');
        });

        it('leaves the exponent of ln empty on Alt+Delete before it', () => {
          pressKeyFor('\\ln');
          typeKeys(id, '^23{leftarrow}{leftarrow}{alt}{del}');
          expectValue(id, '\\ln^{}');
          typeAndReport('\\ln^5');
        });

        it('leaves the selected exponent of sin empty', () => {
          pressKeyFor('\\sin');
          typeKeys(id, '^23');
          selectBack(2);
          pressBackspace();
          expectValue(id, '\\sin^{}');
          typeAndReport('\\sin^5');
        });

        it('leaves the selected exponent of log empty', () => {
          pressKeyFor('\\log');
          typeKeys(id, '^23');
          selectBack(2);
          typeKeys(id, '{backspace}');
          expectValue(id, '\\log^{}');
          typeAndReport('\\log^5');
        });

        it('leaves the selected limit of lim empty', () => {
          pressKeyFor('\\lim_{#?}');
          typeKeys(id, 'x');
          selectBack(1);
          pressBackspace();
          expectValue(id, '\\lim_{}');
          typeAndReport('\\lim_5');
        });

        it('leaves the selected only limit of an integral empty', () => {
          mathFieldOf(id).then($field => {
            const field = $field[0] as Field;
            field.setValue('\\int^{b}x\\,\\mathrm{d}x+7');
            // 0 is the start of the field, 1 the start of the upper limit, 2 behind the b
            field.position = 2;
          });
          selectBack(1);
          pressBackspace();
          expectValue(id, '\\int^{}x\\,\\mathrm{d}x+7');
          typeAndReport('\\int^5x\\,\\mathrm{d}x+7');
        });

        it('leaves the selected index of ln empty', () => {
          pressKeyFor('\\ln');
          typeKeys(id, '_23');
          selectBack(2);
          pressBackspace();
          expectValue(id, '\\ln_{}');
          typeAndReport('\\ln_5');
        });

        it('deletes the index of ln character by character, and then the index', () => {
          pressKeyFor('\\ln');
          typeKeys(id, '_23');
          expectValue(id, '\\ln_{23}');
          pressBackspace();
          expectValue(id, '\\ln_2');
          typeKeys(id, '{backspace}');
          expectValue(id, '\\ln_{}');
          pressBackspace();
          expectValue(id, '\\ln');
          typeAndReport('\\ln5');
        });

        it('puts the caret before ln on Backspace at the start of its filled index', () => {
          pressKeyFor('\\ln');
          typeKeys(id, '_23{leftarrow}{leftarrow}');
          pressBackspace();
          expectValue(id, '\\ln_{23}');
          typeAndReport('5\\ln_{23}');
        });
      });

      /* The box of the base of a log from its key went with the whole log and its exponent on Backspace,
         leaving only the bracket; with the box selected, the base was left empty. With content in the
         exponent, only the base goes now, and the caret before the log (#1800). */
      context('box of the log base with an exponent (#1800)', () => {
        const LOG_WITH_BASE = '\\log_{\\placeholder{}}\\left(\\placeholder{}\\right)';
        const LOG_WITH_EXPONENT = '\\log_{\\placeholder{}}^{23}\\left(\\placeholder{}\\right)';

        /** Shift+log, then 23 typed into an exponent: the steps of the ticket. The caret is then behind the 3. */
        const insertLogWithExponent = (): void => {
          pressShift();
          pressKeyFor('\\log');
          expectValue(id, LOG_WITH_BASE);
          typeKeys(id, '{rightarrow}^23');
          expectValue(id, LOG_WITH_EXPONENT);
        };

        it('takes out only the base on the Backspace key behind its box', () => {
          insertLogWithExponent();
          typeKeys(id, '{leftarrow}{leftarrow}');
          // At the start of the filled exponent the caret goes behind the box (#1782)
          pressBackspace();
          expectValue(id, LOG_WITH_EXPONENT);
          pressBackspace();
          expectValue(id, '\\log^{23}\\left(\\placeholder{}\\right)');
          typeAndReport('5\\log^{23}\\left(\\placeholder{}\\right)');
        });

        it('takes out only the selected box of the base on a physical Backspace', () => {
          insertLogWithExponent();
          typeKeys(id, '{leftarrow}{leftarrow}{leftarrow}');
          // Arriving at the box from the right selects it
          typeKeys(id, '{backspace}');
          expectValue(id, '\\log^{23}\\left(\\placeholder{}\\right)');
          typeAndReport('5\\log^{23}\\left(\\placeholder{}\\right)');
        });

        it('takes out only the selected box of the base on Delete', () => {
          insertLogWithExponent();
          typeKeys(id, '{leftarrow}{leftarrow}{leftarrow}{del}');
          expectValue(id, '\\log^{23}\\left(\\placeholder{}\\right)');
          typeAndReport('5\\log^{23}\\left(\\placeholder{}\\right)');
        });

        it('takes out only the base on Alt+Backspace behind its box', () => {
          insertLogWithExponent();
          typeKeys(id, '{leftarrow}{leftarrow}');
          // At the start of the filled exponent the caret goes behind the box (#1782)
          pressBackspace();
          typeKeys(id, '{alt}{backspace}');
          expectValue(id, '\\log^{23}\\left(\\placeholder{}\\right)');
          typeAndReport('5\\log^{23}\\left(\\placeholder{}\\right)');
        });

        it('takes out only the base on Delete and on Alt+Delete before its box', () => {
          ['{del}', '{alt}{del}'].forEach(keys => {
            mathFieldOf(id).then($field => {
              const field = $field[0] as Field;
              field.setValue('\\log_{\\placeholder{}}^{23}\\left(8\\right)');
              // 0 is the start of the field, 1 the start of the base, before its box
              field.position = 1;
            });
            typeKeys(id, keys);
            expectValue(id, '\\log^{23}\\left(8\\right)');
          });
          typeAndReport('5\\log^{23}\\left(8\\right)');
        });

        it('takes out only the base once its selected box is cut', () => {
          insertLogWithExponent();
          typeKeys(id, '{leftarrow}{leftarrow}{leftarrow}');
          // A cut as Ctrl+X or the menu hands it to MathLive, which copies into the event
          mathFieldOf(id).shadow().find('[part=keyboard-sink]').then($sink => {
            const cut = new ClipboardEvent('cut', { clipboardData: new DataTransfer(), bubbles: true, composed: true });
            $sink[0].dispatchEvent(cut);
          });
          expectValue(id, '\\log^{23}\\left(\\placeholder{}\\right)');
          typeAndReport('5\\log^{23}\\left(\\placeholder{}\\right)');
        });

        // The deletion that took the base out is one step for undo, which brings the box back
        it('brings the box back with one undo, after a Backspace and after a cut', () => {
          insertLogWithExponent();
          typeKeys(id, '{leftarrow}{leftarrow}');
          pressBackspace();
          pressBackspace();
          expectValue(id, '\\log^{23}\\left(\\placeholder{}\\right)');
          typeKeys(id, '{ctrl}z');
          expectValue(id, LOG_WITH_EXPONENT);
          typeKeys(id, '{leftarrow}');
          mathFieldOf(id).shadow().find('[part=keyboard-sink]').then($sink => {
            $sink[0].dispatchEvent(new ClipboardEvent('cut', {
              clipboardData: new DataTransfer(), bubbles: true, composed: true
            }));
          });
          expectValue(id, '\\log^{23}\\left(\\placeholder{}\\right)');
          typeKeys(id, '{ctrl}z');
          expectValue(id, LOG_WITH_EXPONENT);
          cy.clickOutside();
          cy.wrap(reported).its('formula').should('equal', LOG_WITH_EXPONENT);
        });

        // Emptied, the bracket of the key gets its box back, and no single bracket stays (#1715)
        it('keeps the bracket of the key once the base is gone', () => {
          mathFieldOf(id).then($field => {
            const field = $field[0] as Field;
            field.setValue('\\log_{\\placeholder{}}^{23}\\left(8\\right)');
            // 0 is the start of the field, 1 the start of the base, 2 behind its box
            field.position = 2;
          });
          pressBackspace();
          expectValue(id, '\\log^{23}\\left(8\\right)');
          typeKeys(id, '{end}{leftarrow}');
          pressBackspace();
          expectValue(id, '\\log^{23}\\left(\\placeholder{}\\right)');
          pressBackspace();
          expectValue(id, '\\log^{23}');
          typeAndReport('\\log^{23}5');
        });

        /* Base and exponent deleted, the bracket is still the key's: emptied, it gets its box back, and the next
           Backspace takes it whole; no single bracket is left */
        it('keeps the bracket of the key once base and exponent are gone', () => {
          insertLogWithExponent();
          typeKeys(id, '{leftarrow}{leftarrow}');
          pressBackspace();
          pressBackspace();
          expectValue(id, '\\log^{23}\\left(\\placeholder{}\\right)');
          mathFieldOf(id).then($field => {
            const field = $field[0] as Field;
            field.setValue('\\log^{23}\\left(8\\right)');
            // 0 is the start of the field, 1 the start of the exponent, 3 behind the 3
            field.position = 3;
          });
          // 3, 2, the empty exponent
          for (let i = 0; i < 3; i++) pressBackspace();
          expectValue(id, '\\log\\left(8\\right)');
          mathFieldOf(id).then($field => {
            // 0 is the start of the field, 1 behind the log, 2 the start of the bracket's content, 3 behind the 8
            ($field[0] as Field).position = 3;
          });
          pressBackspace();
          expectValue(id, '\\log\\left(\\placeholder{}\\right)');
          pressBackspace();
          expectValue(id, '\\log');
          typeAndReport('\\log5');
        });

        // With content, Backspace at the start of the bracket takes only its left side, as MathLive does
        it('takes only the left side of the bracket with content, and the rest once it is empty', () => {
          mathFieldOf(id).then($field => {
            const field = $field[0] as Field;
            field.setValue('\\log\\left(8\\right)');
            // 0 is the start of the field, 1 behind the log, 2 the start of the bracket's content
            field.position = 2;
          });
          pressBackspace();
          expectValue(id, '\\log\\left.8\\right)');
          typeKeys(id, '{del}');
          expectValue(id, '\\log\\left.\\right)');
          pressBackspace();
          expectValue(id, '\\log');
          typeAndReport('\\log5');
        });

        /* A bracket right after log counts as the key's, also one typed after the plain log key: it cannot be
           told from the key's bracket once base and exponent are gone */
        it('treats a bracket typed after the plain log key as the key\'s', () => {
          pressKeyFor('\\log');
          typeKeys(id, '(8)');
          expectValue(id, '\\log\\left(8\\right)');
          // Back behind the 8, which empties the bracket
          typeKeys(id, '{leftarrow}{backspace}');
          expectValue(id, '\\log\\left(\\placeholder{}\\right)');
          typeKeys(id, '{backspace}');
          expectValue(id, '\\log');
          typeAndReport('\\log5');
        });

        /* The exponent deleted first: the log is as freshly inserted, and goes whole, its bracket left as on a
           freshly inserted one (#1715) */
        it('deletes the whole log on Backspace at the box once the exponent is gone', () => {
          insertLogWithExponent();
          // 3, 2, the empty exponent; the caret is then behind the box
          for (let i = 0; i < 3; i++) pressBackspace();
          expectValue(id, LOG_WITH_BASE);
          pressBackspace();
          expectValue(id, '\\left(\\placeholder{}\\right)');
          cy.clickOutside();
          cy.wrap(reported).its('formula').should('equal', '\\left(\\placeholder{}\\right)');
        });
      });

      // MathLive's own, which put the caret right: the exponent of x is no part of a function
      it('keeps deleting the exponent of x as before', () => {
        typeKeys(id, 'x^2');
        expectValue(id, 'x^2');
        // As after sin⁻¹, the first Backspace goes into the exponent, the next deletes the 2
        typeKeys(id, '{backspace}{backspace}');
        expectValue(id, 'x^{}');
        typeKeys(id, '{backspace}');
        expectValue(id, 'x');
        typeAndReport('x5');
      });
    });
  });
});
