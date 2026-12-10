import {
  addElementHover, addNewSection, addPostMessageStub, KeycapDefinition, keycapWith, pressKeycap, setPreferencesElement,
  setCheckbox, VISIBLE_KEYBOARD_LAYER
} from '../util';

/** A node of the page as the DevTools protocol describes it (`DOM.Node`), as far as the tests read it. */
interface ProtocolNode {
  nodeId: number;
  attributes?: string[];
  children?: ProtocolNode[];
  shadowRoots?: ProtocolNode[];
  contentDocument?: ProtocolNode;
}

/** A font Chromium drew characters of a node in, and how many (`CSS.PlatformFontUsage`). */
interface DrawnFont {
  familyName: string;
  isCustomFont: boolean;
  glyphCount: number;
}

/**
 * The fonts Chromium drew the text mode of the math field with the attribute `marker` in, read from its DevTools
 * protocol: what a page can measure, a width, tells the font only where it differs enough from the others (#1821).
 * Chromium only, which is what the pipeline runs: Electron.
 */
function fontsDrawnInTextMode(marker: string): Cypress.Chainable<DrawnFont[]> {
  const send = <T>(command: string, params: object = {}): Promise<T> => Cypress.automation(
    'remote:debugger:protocol', { command, params }
  ) as Promise<T>;
  const attribute = (node: ProtocolNode, name: string): string | undefined => {
    const attributes = node.attributes ?? [];
    const index = attributes.findIndex((entry, position) => position % 2 === 0 && entry === name);
    return index < 0 ? undefined : attributes[index + 1];
  };
  const textModeNodes = (node: ProtocolNode, inField: boolean): number[] => {
    const inside = inField || attribute(node, marker) !== undefined;
    const own = inside && (attribute(node, 'class') ?? '').split(/\s+/).includes('ML__text') ? [node.nodeId] : [];
    const below = [...node.children ?? [], ...node.shadowRoots ?? [],
      ...node.contentDocument ? [node.contentDocument] : []];
    return [...own, ...below.flatMap(child => textModeNodes(child, inside))];
  };
  // CSS.enable takes about four seconds, longer than a command waits by default.
  return cy.then({ timeout: 20000 }, () => send('DOM.enable')
    .then(() => send('CSS.enable'))
    .then(() => send<{ root: ProtocolNode }>('DOM.getDocument', { depth: -1, pierce: true }))
    .then(({ root }) => Promise.all(textModeNodes(root, false)
      .map(nodeId => send<{ fonts: DrawnFont[] }>('CSS.getPlatformFontsForNode', { nodeId })))
    )
    .then(results => results.flatMap(result => result.fonts))
    // Switched off again whatever happened, without an error of its own in place of the real one
    .finally(() => send('CSS.disable').catch(() => null).then(() => send('DOM.disable')).catch(() => null)));
}

describe('Math-field element', { testIsolation: false }, () => {
  context('editor', () => {
    before('opens an editor', () => {
      cy.openEditor();
    });
    it('creates a common math-field', () => {
      addElementHover('Formel', 'Feld');
      setPreferencesElement('Standard Formel Feld', {});
    });

    it('creates a readonly math-field', () => {
      addElementHover('Formel', 'Feld');
      setPreferencesElement('Formel Feld mit Schreibschutz', { readOnly: true });
    });

    it('creates a required math-field ', () => {
      addElementHover('Formel', 'Feld');
      setPreferencesElement('Formel Feld mit Pflichtfeld', { required: true });
    });

    it('creates a math-field with a preset', () => {
      addElementHover('Formel', 'Feld');
      setCheckbox('Eingabemodus änderbar', true);
      setCheckbox('Mehrzeilig', true);
      cy.get('aspect-preset-value-properties').contains('mat-label', 'Vorbelegung')
        .closest('aspect-preset-value-properties').find('math-field')
        .shadow()
        .find('.ML__content')
        .click()
        .type('abc');
      setPreferencesElement('Formel Feld mit Vorbelegung', { id: 'math-field-preset' });
    });

    it('creates a math-field with an union and overline formel preset', () => {
      addNewSection();
      addElementHover('Formel', 'Feld');
      setCheckbox('Eingabemodus änderbar');
      cy.get('aspect-element-properties').contains('mat-button-toggle', 'Formel')
        .click();
      cy.get('aspect-element-properties').contains('mat-label', 'Vorbelegung')
        .closest('aspect-preset-value-properties').find('math-field')
        .shadow()
        .find('.ML__content')
        .click()
        .type('\\overline{{}S\\cup M{}}{enter}');
      setPreferencesElement('Formel Feld mit Union Vorbelegung', { id: 'field-preset-union' });
    });

    it('creates a math-field with a preset ending in text', () => {
      addElementHover('Formel', 'Feld');
      setCheckbox('Eingabemodus änderbar', true);
      cy.get('aspect-preset-value-properties').contains('button', 'code').click();
      // In one input event: the properties panel renders anew on every change of the model.
      cy.get('aspect-preset-value-properties').find('input')
        .invoke('val', 'y\\text{ Antwort}')
        .trigger('input');
      setPreferencesElement('Formel Feld mit Text am Ende', { id: 'math-field-text-preset' });
    });

    after('saves an unit definition', () => {
      cy.saveUnit('e2e/downloads/math-field.json');
    });
  });

  context('player', () => {
    before('opens a player, and loads the previously saved json file', () => {
      cy.openPlayer();
      cy.loadUnit('../downloads/math-field.json');
    });

    it('checks the common math-field is editable ', () => {
      cy.contains('aspect-element-group-selection', 'Standard Formel Feld').within(() => {
        cy.get('math-field').shadow().find('.ML__content').click()
          .type('1+x=2');
        cy.get('math-field').shadow().find('.ML__latex').should('contain', '1');
        cy.get('math-field').shadow().find('.ML__latex').should('contain', '+');
        cy.get('math-field').shadow().find('.ML__latex').should('contain', '2');
        cy.get('math-field').shadow().find('.ML__latex').should('not.contain', '7');
      });
    });

    it('checks that the readonly math-field can not be edited', () => {
      cy.contains('aspect-element-group-selection', 'Formel Feld mit Schreibschutz').within(() => {
        cy.get('math-field').shadow().find('.ML__content').click()
          .type('x+y=4');
        cy.get('math-field').shadow().find('.ML__latex').should('not.contain', 'x');
        cy.get('math-field').shadow().find('.ML__latex').should('not.contain', '+');
        cy.get('math-field').shadow().find('.ML__latex').should('not.contain', 'y');
      });
    });

    it('checks that the required math-field shows the error message if it is not fill in', () => {
      cy.contains('aspect-element-group-selection', 'Formel Feld mit Pflichtfeld').click();
      cy.clickOutside();
      cy.contains('aspect-element-group-selection', 'Formel Feld mit Pflichtfeld')
        .find('mat-error').should('exist');
    });

    it('checks that the math-field has a preset value', () => {
      cy.contains('aspect-element-group-selection', 'Formel Feld mit Vorbelegung').within(() => {
        cy.get('math-field').shadow().find('.ML__latex').should('contain', 'a');
        cy.get('math-field').shadow().find('.ML__latex').should('contain', 'b');
        cy.get('math-field').shadow().find('.ML__latex').should('contain', 'c');
      });
    });

    it('checks that the math-field has an union and overline formel value', () => {
      cy.contains('aspect-element-group-selection', 'Formel Feld mit Union Vorbelegung').within(() => {
        cy.get('math-field').shadow().find('.ML__latex').should('not.contain', 'o');
        cy.get('math-field').shadow().find('.ML__latex').should('not.contain', 'v');
      });
    });

    it('checks that focusing and blurring the math field toggles the virtual math keyboard service', () => {
      cy.contains('aspect-element-group-selection', 'Standard Formel Feld').within(() => {
        cy.get('math-field').shadow().find('.ML__content').click();
      });
      cy.get('.math-keyboard-container').should('exist');
      cy.clickOutside();
    });

    it('checks that the math-field keeps its width and scrolls internally on long unbroken input (#1076)', () => {
      cy.contains('aspect-element-group-selection', 'Standard Formel Feld').find('math-field').then($mathField => {
        const initialWidth = $mathField[0].getBoundingClientRect().width;
        cy.wrap($mathField).shadow().find('.ML__content').click()
          .type('abcdefghijklmnopqrstuvwxyz'.repeat(3));
        cy.wrap($mathField).should($el => {
          const rect = $el[0].getBoundingClientRect();
          const viewportWidth = $el[0].ownerDocument.documentElement.clientWidth;
          expect(rect.width).to.be.at.most(initialWidth + 1);
          expect(rect.right).to.be.at.most(viewportWidth);
        });
        cy.wrap($mathField).shadow().find('.ML__content').should($content => {
          expect($content[0].scrollWidth).to.be.greaterThan($content[0].clientWidth);
        });
      });
      cy.clickOutside();
    });

    /* „Mehrzeilig“ is for text: Return starts a new line in text mode, and none in formula mode (#1696).
       The key goes to MathLive's own input element in the shadow root, which has the focus once the switch
       has handed it back; typed into the content, Cypress would click it first and move the cursor. */
    it('checks that Return starts a new line in text mode only in a math-field with „Mehrzeilig“ (#1696)', () => {
      cy.contains('aspect-element-group-selection', 'Formel Feld mit Vorbelegung').within(() => {
        cy.get('math-field').shadow().find('.ML__content').click()
          .type('{end}{enter}d');
        cy.get('math-field').should($el => {
          const field = $el[0] as HTMLElement & { getValue(): string };
          expect(field.getValue()).to.equal('abcd');
        });
        cy.contains('mat-button-toggle', 'Text').find('button').click({ force: true });
        cy.get('math-field').shadow().find('[part=keyboard-sink]').type('{enter}e', { force: true });
        cy.get('math-field').should($el => {
          const field = $el[0] as HTMLElement & { getValue(): string };
          expect(field.getValue()).to.equal('\\displaylines{abcd\\\\ \\text{e}}');
        });
      });
      cy.clickOutside();
    });

    // Every math field was multi-line with #1648; only those with the option are (#1696).
    it('checks that Enter starts no new line in a math-field without „Mehrzeilig“ (#1696)', () => {
      cy.contains('aspect-element-group-selection', 'Formel Feld mit Pflichtfeld').find('math-field')
        .then($mathField => {
          cy.wrap($mathField).shadow().find('.ML__content').click()
            .type('a{enter}b');
          cy.wrap($mathField).should($el => {
            const field = $el[0] as HTMLElement & { getValue(): string };
            expect(field.getValue()).to.equal('ab');
          });
        });
      cy.clickOutside();
    });

    /* Text in text mode is set in the font of the rest of the unit, not in the system font of the device,
       which MathLive takes unless told otherwise (#1746). The test asks Chromium which font it drew the text
       in. The width of the text cannot tell: the system font differs from device to device, and on Ubuntu
       it sets the word within a pixel of its width in NunitoSans (#1821). The field with the union preset
       stands in formula mode, so that pressing „Text“ switches the mode and hands the focus back. */
    it('sets text in text mode in NunitoSans (#1746)', { browser: { family: 'chromium' } }, () => {
      cy.contains('aspect-element-group-selection', 'Formel Feld mit Union Vorbelegung').within(() => {
        cy.get('math-field').shadow().find('.ML__content').click()
          .type('{end}');
        cy.contains('mat-button-toggle', 'Text').find('button').click({ force: true });
        cy.get('math-field').shadow().find('[part=keyboard-sink]').type('Gesamtpreis', { force: true });
      });
      cy.document().then(doc => doc.fonts.load('20px NunitoSans', 'Gesamtpreis'));
      let text = '';
      cy.contains('aspect-element-group-selection', 'Formel Feld mit Union Vorbelegung').find('math-field')
        .should($field => {
          text = Array.from($field[0].shadowRoot?.querySelectorAll('.ML__text') ?? [])
            .map(character => character.textContent).join('');
          expect(text).to.contain('Gesamtpreis');
        })
        .invoke('attr', 'data-font-check', '');
      fontsDrawnInTextMode('data-font-check').then(fonts => {
        const others = fonts.filter(font => !(font.isCustomFont && font.familyName.startsWith('Nunito Sans')));
        expect([...new Set(others.map(font => font.familyName))], 'fonts other than NunitoSans').to.deep.equal([]);
        expect(fonts.reduce((count, font) => count + font.glyphCount, 0), 'characters drawn')
          .to.equal(text.length);
      });
      cy.contains('aspect-element-group-selection', 'Formel Feld mit Union Vorbelegung').find('math-field')
        .invoke('removeAttr', 'data-font-check');
      cy.clickOutside();
    });

    /* Emptied, the root used to lose its box and to drop by about 5px, as MathLive lays out an empty part
       lower than one with a box in it (#760). */
    it('keeps the root sign where it was when the content of the root is deleted (#760)', () => {
      cy.contains('aspect-element-group-selection', 'Standard Formel Feld').find('math-field')
        .then($mathField => {
          const field = $mathField[0] as HTMLElement & { getValue(): string; setValue(value: string): void };
          field.setValue('');
          cy.wrap($mathField).shadow().find('.ML__content').click();
          pressKeycap(keycapWith('the root key', definition => definition.latex === '\\sqrt{#0}'));
          // From the top of the field, so that a scroll of the page between the readings does not count
          const signFromFieldTop = (fieldElement: HTMLElement): number => {
            const sign = fieldElement.shadowRoot?.querySelector('.ML__sqrt-sign') as HTMLElement;
            return sign.getBoundingClientRect().top - fieldElement.getBoundingClientRect().top;
          };
          cy.wrap($mathField).shadow().find('.ML__sqrt-sign').then(() => {
            const freshTop = signFromFieldTop($mathField[0]);
            pressKeycap(keycapWith('the key 2', definition => definition.latex === '2'));
            cy.wrap($mathField).should($el => {
              expect(($el[0] as typeof field).getValue()).to.equal('\\sqrt2');
            });
            pressKeycap(keycapWith('the backspace key', ({ command }) => String(command).includes('deleteBackward')));
            cy.wrap($mathField).should($el => {
              expect(($el[0] as typeof field).getValue()).to.equal('\\sqrt{\\placeholder{}}');
              expect(signFromFieldTop($el[0]), 'top of the root sign').to.be.closeTo(freshTop, 0.5);
            });
          });
        });
      cy.clickOutside();
    });

    /* Emptied, an overline stayed in the field without being drawn, and of |x| the next deletion left a
       single bar; neither could be deleted any further (#1715). One key for each way the box is recognised:
       by the command of the structure, and as a pair of \left…\right brackets. */
    it('gives an emptied overline and |x| their box back and deletes them on the next Backspace (#1715)', () => {
      const keys: { name: string, matches: (definition: KeycapDefinition) => boolean, emptied: string }[] = [
        {
          name: 'the overline key',
          matches: definition => definition.insert === '\\overline{#@}',
          emptied: '\\overline{\\placeholder{}}'
        },
        {
          name: 'the |x| key',
          matches: definition => definition.latex === '\\left\\vert#0\\right\\vert',
          emptied: '\\left\\vert\\placeholder{}\\right\\vert'
        }
      ];
      cy.contains('aspect-element-group-selection', 'Standard Formel Feld').find('math-field')
        .then($mathField => {
          const field = $mathField[0] as HTMLElement & { getValue(): string; setValue(value: string): void };
          const pressBackspace = () => pressKeycap(
            keycapWith('the backspace key', ({ command }) => String(command).includes('deleteBackward'))
          );
          const expectValue = (value: string) => cy.wrap($mathField).should($el => {
            expect(($el[0] as typeof field).getValue()).to.equal(value);
          });
          keys.forEach(key => {
            cy.then(() => field.setValue(''));
            cy.wrap($mathField).shadow().find('.ML__content').click();
            pressKeycap(keycapWith(key.name, key.matches));
            pressKeycap(keycapWith('the key 2', definition => definition.latex === '2'));
            pressBackspace();
            expectValue(key.emptied);
            pressBackspace();
            expectValue('');
          });
        });
      cy.clickOutside();
    });

    /* With its left bar deleted before its content, |x| left a single bar that no Backspace inside it took
       (#1715). */
    it('deletes the bar of an |x| whose left bar went first with the next Backspace (#1715)', () => {
      cy.contains('aspect-element-group-selection', 'Standard Formel Feld').find('math-field')
        .then($mathField => {
          const field = $mathField[0] as HTMLElement & { getValue(): string; setValue(value: string): void };
          const press = (name: string, command: string) => pressKeycap(
            keycapWith(name, definition => String(definition.command).includes(command))
          );
          const expectValue = (value: string) => cy.wrap($mathField).should($el => {
            expect(($el[0] as typeof field).getValue()).to.equal(value);
          });
          field.setValue('');
          cy.wrap($mathField).shadow().find('.ML__content').click();
          pressKeycap(keycapWith('the |x| key', definition => definition.latex === '\\left\\vert#0\\right\\vert'));
          pressKeycap(keycapWith('the key 2', definition => definition.latex === '2'));
          press('the arrow key to the left', 'moveToPreviousChar');
          press('the backspace key', 'deleteBackward');
          expectValue('\\left.2\\right\\vert');
          press('the arrow key to the right', 'moveToNextChar');
          press('the backspace key', 'deleteBackward');
          expectValue('\\left.\\right\\vert');
          press('the backspace key', 'deleteBackward');
          expectValue('');
        });
      cy.clickOutside();
    });

    /* Backspace after a character in the base of log deleted the whole log, base and all, and left only its
       bracket (#1757). */
    it('deletes the characters of the base of log one by one and gives the base its box back (#1757)', () => {
      cy.contains('aspect-element-group-selection', 'Standard Formel Feld').find('math-field')
        .then($mathField => {
          const field = $mathField[0] as HTMLElement & { getValue(): string; setValue(value: string): void };
          const pressBackspace = () => pressKeycap(
            keycapWith('the backspace key', ({ command }) => String(command).includes('deleteBackward'))
          );
          const expectValue = (value: string) => cy.wrap($mathField).should($el => {
            expect(($el[0] as typeof field).getValue()).to.equal(value);
          });
          field.setValue('');
          cy.wrap($mathField).shadow().find('.ML__content').click();
          cy.get(`${VISIBLE_KEYBOARD_LAYER} [data-layer]`).contains('∞π%')
            .trigger('pointerdown', { button: 0 });
          pressKeycap(cy.get(`${VISIBLE_KEYBOARD_LAYER} .shift[id]`));
          pressKeycap(keycapWith('the log key', definition => definition.latex === '\\log'));
          expectValue('\\log_{\\placeholder{}}\\left(\\placeholder{}\\right)');
          cy.get(`${VISIBLE_KEYBOARD_LAYER} [data-layer]`).contains('123')
            .trigger('pointerdown', { button: 0 });
          pressKeycap(keycapWith('the key 2', definition => definition.latex === '2'));
          pressKeycap(keycapWith('the key 3', definition => definition.latex === '3'));
          pressBackspace();
          expectValue('\\log_2\\left(\\placeholder{}\\right)');
          pressBackspace();
          expectValue('\\log_{\\placeholder{}}\\left(\\placeholder{}\\right)');
        });
      cy.clickOutside();
    });

    /* Backspace at the start of a filled base of log, Backspace, Delete or a cut with all of the base selected,
       and Alt+Backspace or Alt+Delete whose word was all of the base deleted the whole log, base and all, and
       left only its bracket (#1768). Now they do what they do in a numerator. The box of an empty base still
       takes the log with it, as on a freshly inserted one. */
    it('keeps the log on deleting at the start of its base or all of its base (#1768)', () => {
      cy.contains('aspect-element-group-selection', 'Standard Formel Feld').find('math-field')
        .then($mathField => {
          type Field = HTMLElement & {
            getValue(): string;
            setValue(value: string): void;
            position: number;
            selection: { ranges: [number, number][] };
          };
          const field = $mathField[0] as Field;
          const pressBackspace = () => pressKeycap(
            keycapWith('the backspace key', ({ command }) => String(command).includes('deleteBackward'))
          );
          const typeKeys = (keys: string) => cy.wrap($mathField).shadow().find('[part=keyboard-sink]')
            .type(keys, { force: true });
          const expectValue = (value: string) => cy.wrap($mathField).should($el => {
            expect(($el[0] as Field).getValue()).to.equal(value);
          });
          // 0 is the start of the field, 1 the start of the base, 2 and 3 behind its characters
          const setLog = (caret: number) => cy.then(() => {
            field.setValue('\\log_{23}\\left(8\\right)');
            field.position = caret;
          });
          // The keyboard opens on „123“, with the digits and Backspace
          cy.wrap($mathField).shadow().find('.ML__content').click();

          setLog(1);
          pressBackspace();
          expectValue('\\log_{23}\\left(8\\right)');
          pressKeycap(keycapWith('the key 5', definition => definition.latex === '5'));
          expectValue('5\\log_{23}\\left(8\\right)');

          setLog(3);
          typeKeys('{shift}{leftarrow}{leftarrow}');
          pressBackspace();
          expectValue('\\log_{\\placeholder{}}\\left(8\\right)');
          pressKeycap(keycapWith('the key 5', definition => definition.latex === '5'));
          expectValue('\\log_5\\left(8\\right)');

          setLog(3);
          typeKeys('{shift}{leftarrow}{leftarrow}');
          typeKeys('{del}');
          expectValue('\\log_{\\placeholder{}}\\left(8\\right)');

          // A cut as Ctrl+X or the menu hands it to MathLive, which copies into the event
          setLog(3);
          typeKeys('{shift}{leftarrow}{leftarrow}');
          cy.wrap($mathField).shadow().find('[part=keyboard-sink]').then($sink => {
            const cut = new ClipboardEvent('cut', { clipboardData: new DataTransfer(), bubbles: true, composed: true });
            $sink[0].dispatchEvent(cut);
            expect(cut.clipboardData?.getData('application/x-latex')).to.equal('23');
          });
          expectValue('\\log_{\\placeholder{}}\\left(8\\right)');

          // The word Alt+Backspace and Alt+Delete delete, „23“, is all of the base
          setLog(3);
          typeKeys('{alt}{backspace}');
          expectValue('\\log_{\\placeholder{}}\\left(8\\right)');
          setLog(1);
          typeKeys('{alt}{del}');
          expectValue('\\log_{\\placeholder{}}\\left(8\\right)');

          /* A base that is a fraction, selected as with the mouse: MathLive lists the parts of the fraction
             before the fraction itself, 1 is the start of the base and 6 behind the fraction */
          cy.then(() => {
            field.setValue('\\log_{\\frac{1}{2}}\\left(8\\right)');
            field.selection = { ranges: [[6, 1]] };
          });
          pressBackspace();
          expectValue('\\log_{\\placeholder{}}\\left(8\\right)');

          pressBackspace();
          expectValue('\\left(8\\right)');
        });
      cy.clickOutside();
    });

    /* A dead key, such as ^ or ´, starts a composition, and MathLive deleted the selection it starts over with
       its rules for deletion: a selection that was all of a part took the whole structure with it -- all of
       the base of log the whole log, the box a key selects after inserting its structure the root, the bars,
       the log, and the fraction dissolved (#1772). Now the composed character replaces the selection, as a
       typed one does. The composition is sent as a browser sends a dead key to MathLive's own input element;
       one called off ends without a character. */
    it('keeps the structure when a dead key is pressed over all of a part (#1772)', () => {
      cy.contains('aspect-element-group-selection', 'Standard Formel Feld').find('math-field')
        .then($mathField => {
          type Field = HTMLElement & { getValue(): string; setValue(value: string): void; position: number };
          const field = $mathField[0] as Field;
          const compose = (data: string) => cy.wrap($mathField).shadow().find('[part=keyboard-sink]').then($sink => {
            ['compositionstart', 'compositionupdate', 'compositionend'].forEach(type => {
              $sink[0].dispatchEvent(new CompositionEvent(type, {
                data: type === 'compositionstart' ? '' : data, bubbles: true, composed: true
              }));
            });
          });
          const typeKeys = (keys: string) => cy.wrap($mathField).shadow().find('[part=keyboard-sink]')
            .type(keys, { force: true });
          const expectValue = (value: string) => cy.wrap($mathField).should($el => {
            expect(($el[0] as Field).getValue()).to.equal(value);
          });
          const openLayer = (name: string) => cy.get(`${VISIBLE_KEYBOARD_LAYER} [data-layer]`).contains(name)
            .trigger('pointerdown', { button: 0 });
          // 0 is the start of the field, 1 the start of the base, 3 behind its 3
          const setLog = () => cy.then(() => {
            field.setValue('\\log_{23}\\left(8\\right)');
            field.position = 3;
          });
          // The keyboard opens on „123“, with √, |x| and the fraction
          cy.wrap($mathField).shadow().find('.ML__content').click();

          setLog();
          typeKeys('{shift}{leftarrow}{leftarrow}');
          compose('^');
          expectValue('\\log_{^{}}\\left(8\\right)');

          // Part of the base, which MathLive never widened
          setLog();
          typeKeys('{shift}{leftarrow}');
          compose('^');
          expectValue('\\log_{2^{}}\\left(8\\right)');

          setLog();
          typeKeys('{shift}{leftarrow}{leftarrow}');
          compose('');
          expectValue('\\log_{\\placeholder{}}\\left(8\\right)');

          const keys: { name: string, matches: (definition: KeycapDefinition) => boolean, composed: string }[] = [
            { name: 'the root key', matches: definition => definition.latex === '\\sqrt{#0}', composed: '\\sqrt{é}' },
            {
              name: 'the |x| key',
              matches: definition => definition.latex === '\\left\\vert#0\\right\\vert',
              composed: '\\left\\verté\\right\\vert'
            },
            {
              name: 'the fraction key',
              matches: definition => definition.insert === '\\frac{#@}{#?}',
              composed: '\\frac{é}{\\placeholder{}}'
            }
          ];
          keys.forEach(key => {
            cy.then(() => field.setValue(''));
            pressKeycap(keycapWith(key.name, key.matches));
            compose('é');
            expectValue(key.composed);
          });

          // Shift + log on „∞π%“ inserts the log with a base, its box selected
          cy.then(() => field.setValue(''));
          openLayer('∞π%');
          pressKeycap(cy.get(`${VISIBLE_KEYBOARD_LAYER} .shift[id]`));
          pressKeycap(keycapWith('the log key', definition => definition.latex === '\\log'));
          compose('é');
          expectValue('\\log_{é}\\left(\\placeholder{}\\right)');
          openLayer('123');
        });
      cy.clickOutside();
    });

    /* With the caret at the start of the base, the Backspace puts it before the log, behind text. MathLive
       sets the mode for a caret it moves, but not while it announces the Backspace, so the field stayed in
       formula mode and the next letter went into the formula (#1768). */
    it('switches to text mode on Backspace at the start of a log base behind text (#1768)', () => {
      cy.contains('aspect-element-group-selection', 'Formel Feld mit Union Vorbelegung').within(() => {
        cy.get('math-field').shadow().find('.ML__content').click();
        cy.get('math-field').then($mathField => {
          const field = $mathField[0] as HTMLElement & { setValue(value: string): void; position: number };
          field.setValue('\\text{ab}\\log_{2}\\left(8\\right)');
          // 0 is the start of the field, 1 and 2 behind a and b, 3 the start of the base
          field.position = 3;
        });
        cy.get('mat-button-toggle.mat-button-toggle-checked').should('have.text', 'Formel');
        cy.get('math-field').shadow().find('[part=keyboard-sink]').type('{backspace}', { force: true });
        cy.get('mat-button-toggle.mat-button-toggle-checked').should('have.text', 'Text');
        cy.get('math-field').shadow().find('[part=keyboard-sink]').type('c', { force: true });
        cy.get('math-field').should($el => {
          const field = $el[0] as HTMLElement & { getValue(): string };
          expect(field.getValue()).to.equal('\\text{abc}\\log_2\\left(8\\right)');
        });
      });
      cy.clickOutside();
    });

    it('keeps letters and signs typed on a physical keyboard as they were typed (#760)', () => {
      cy.contains('aspect-element-group-selection', 'Standard Formel Feld').find('math-field')
        .then($mathField => {
          const field = $mathField[0] as HTMLElement & { getValue(): string; setValue(value: string): void };
          field.setValue('');
          cy.wrap($mathField).shadow().find('.ML__content').click()
            .type('nn5mm<=3*4');
          cy.wrap($mathField).should($el => {
            expect(($el[0] as typeof field).getValue()).to.equal('nn5mm<=3\\cdot4');
          });
        });
      cy.clickOutside();
    });

    /* The regular font draws + and − with thinner strokes than the digits, so on a screen of normal pixel
       density the two keys looked grey and blurred beside the black digit keys. × and ÷ came in the system
       font, far smaller than + and − (#760). */
    it('draws +, −, × and ÷ on the formula keys from the bold font and the digits from the regular one (#760)', () => {
      cy.contains('aspect-element-group-selection', 'Standard Formel Feld').find('math-field')
        .shadow().find('.ML__content').click();
      // Both weights loaded, so that a canvas measures a character in the font it names
      cy.document().then(doc => Promise.all(['400', '700']
        .map(weight => doc.fonts.load(`${weight} 20px KaTeX_Main`, '+−×÷1'))));
      cy.get<HTMLElement>(`${VISIBLE_KEYBOARD_LAYER} .MLK__keycap .ML__cmr`).should($glyphs => {
        const doc = $glyphs[0].ownerDocument;
        const glyph = (character: string): HTMLElement => Array.from($glyphs)
          .find(span => span.textContent === character) as HTMLElement;
        const context = doc.createElement('canvas').getContext('2d') as CanvasRenderingContext2D;
        // The width of a character in KaTeX_Main of the given weight, at the size the key draws it
        const advance = (character: string, weight: string): number => {
          const size = (doc.defaultView as Window).getComputedStyle(glyph(character)).fontSize;
          context.font = `${weight} ${size} KaTeX_Main`;
          return context.measureText(character).width;
        };
        ['+', '−', '×', '÷'].forEach(sign => {
          expect(glyph(sign), `${sign} typeset like the digits`).to.not.equal(undefined);
          expect(glyph(sign).getBoundingClientRect().width, sign).to.be.closeTo(advance(sign, '700'), 0.1);
        });
        expect(glyph('1').getBoundingClientRect().width, '1').to.be.closeTo(advance('1', '400'), 0.1);
      });
      cy.clickOutside();
    });
  });

  /* In the paging mode concat-scroll a page is part of the document already when its fields are set up,
     and MathLive announced the preset as input: the player reported the untouched field as changed
     (#1734). VALUE_CHANGED is final, so the first assertion fails on its own, the second names the cause. */
  context('player in the paging mode concat-scroll', () => {
    before('opens a player, and loads the saved unit scrolled together', () => {
      cy.openPlayer();
      addPostMessageStub();
      cy.loadUnitWithOptions('../downloads/math-field.json', { pagingMode: 'concat-scroll' });
    });

    it('reports the untouched math-field with a preset as displayed, not as changed (#1734)', () => {
      const presetCode = (status: string) => Cypress.sinon.match.has(
        'unitState',
        Cypress.sinon.match.has(
          'dataParts',
          Cypress.sinon.match.has('elementCodes', Cypress.sinon.match(`"status":"${status}","value":"abc"`))
        )
      );
      cy.contains('aspect-element-group-selection', 'Formel Feld mit Vorbelegung').scrollIntoView();
      cy.get('@postMessage').should('be.calledWithMatch', presetCode('DISPLAYED'));
      cy.get('@postMessage').should('not.be.calledWithMatch', presetCode('VALUE_CHANGED'));
    });
  });

  /* A preset that ends in text puts the field into text mode while it is set up. Set up after the mode switch
     was first checked, the field changed the mode under it, which Angular reports in development mode. The player
     shows no dialog for it, only the console does (#1726). */
  context('player in the paging mode concat-scroll, with a preset that ends in text', () => {
    const unit = {
      type: 'aspect-unit-definition',
      version: '4.14.0',
      stateVariables: [],
      pages: [{
        sections: [{
          elements: [{
            type: 'math-field',
            id: 'math-field_text',
            alias: 'math-field_text',
            label: 'Formel Feld mit Text am Ende',
            value: 'y\\text{ Antwort}',
            enableModeSwitch: true,
            position: { gridRow: 1, gridColumn: 1 }
          }]
        }]
      }]
    };

    it('shows text on the mode switch without an error (#1726)', () => {
      cy.openPlayer();
      cy.window().then(window => cy.spy(window.console, 'error').as('consoleError'));
      cy.sendStartCommand({ unitDefinition: JSON.stringify(unit), playerConfig: { pagingMode: 'concat-scroll' } });

      cy.contains('aspect-math-field', 'Formel Feld mit Text am Ende')
        .find('mat-button-toggle.mat-button-toggle-checked')
        .should('have.text', 'Text');
      const ng0100 = Cypress.sinon.match.has('message', Cypress.sinon.match(/NG0100/));
      cy.get('@consoleError').should('not.have.been.calledWithMatch', ng0100);
    });
  });

  /* In the paging mode separate a page joins the document only after its fields are set up. MathLive put
     the preset into the field without taking the mode from the cursor, and a field whose preset ends in
     text stood in formula mode until the cursor was moved (#1727). */
  context('player in the paging mode separate', () => {
    before('opens a player, and loads the saved unit page by page', () => {
      cy.openPlayer();
      cy.loadUnitWithOptions('../downloads/math-field.json', { pagingMode: 'separate' });
    });

    it('shows the mode switch of an untouched preset ending in text on Text (#1727)', () => {
      cy.contains('aspect-element-group-selection', 'Formel Feld mit Text am Ende')
        .find('mat-button-toggle.mat-button-toggle-checked')
        .should('contain.text', 'Text');
    });
  });
});
