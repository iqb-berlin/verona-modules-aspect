import { addElementHover } from '../util';

/* MathLive colours the formula keyboard dark when the device is in dark mode, with a background of
   rgb(21, 21, 21); on an iPad in dark mode it showed black beside the light player. With `theme="light"`
   around it, it looks the same on every device (#1824). Its rule for dark mode also sets three of its
   public settings, which took the borders of the action keys and the light hover along when only the
   background was put right; so every setting of the keyboard is compared with light mode. */

const LIGHT_BACKGROUND = 'rgb(202, 207, 215)';
const KEYBOARD = '.ML__keyboard';

/**
 * Tells the browser to report the given colour scheme to the page, or with `null` what the device says
 * again. Chromium only (the DevTools protocol), which is what the pipeline runs: Electron.
 */
function emulateColorScheme(scheme: 'dark' | 'light' | null): void {
  cy.then(() => Cypress.automation('remote:debugger:protocol', {
    command: 'Emulation.setEmulatedMedia',
    params: { features: scheme ? [{ name: 'prefers-color-scheme', value: scheme }] : [] }
  }));
  cy.window().should(win => {
    if (scheme) {
      expect(win.matchMedia(`(prefers-color-scheme: ${scheme})`).matches, `${scheme} mode reported to the page`)
        .to.equal(true);
    }
  });
}

/**
 * The custom properties that the page's style rules for the keyboard declare -- MathLive's colours, for
 * light mode, dark mode and its themes, are all among them -- with the values the browser computes for the
 * keyboard. Taken from the rules, because the computed style of Electron, which the pipeline runs, does not
 * list custom properties.
 */
function keyboardSettings(): Cypress.Chainable<Record<string, string>> {
  return cy.get(KEYBOARD).then($keyboard => {
    const doc = $keyboard[0].ownerDocument;
    const names = new Set<string>();
    const collect = (rules: CSSRuleList): void => {
      Array.from(rules).forEach(rule => {
        if (rule instanceof (doc.defaultView as Window & typeof globalThis).CSSStyleRule &&
          rule.selectorText.includes(KEYBOARD)) {
          Array.from(rule.style).filter(name => name.startsWith('--')).forEach(name => names.add(name));
        } else if ('cssRules' in rule) {
          collect((rule as CSSGroupingRule).cssRules);
        }
      });
    };
    // MathLive adds its own styles as an adopted style sheet, which `styleSheets` does not list
    [...Array.from(doc.styleSheets), ...doc.adoptedStyleSheets].forEach(sheet => collect(sheet.cssRules));
    const style = (doc.defaultView as Window).getComputedStyle($keyboard[0]);
    const settings: Record<string, string> = {};
    names.forEach(name => { settings[name] = style.getPropertyValue(name).trim(); });
    return settings;
  });
}

/** Waits for the open keyboard in dark mode and checks it is light and has every setting of light mode. */
function expectLightKeyboard(): void {
  cy.get(`${KEYBOARD} .MLK__layer.is-visible .MLK__keycap`).should('contain', '7');
  cy.get(`${KEYBOARD} .MLK__backdrop`).should('have.css', 'background-color', LIGHT_BACKGROUND);
  keyboardSettings().then(dark => {
    emulateColorScheme('light');
    keyboardSettings().then(light => {
      const names = Array.from(new Set([...Object.keys(dark), ...Object.keys(light)]));
      // MathLive declares some 30 colours for the keyboard; none found would make the comparison empty
      expect(names, 'settings of the keyboard').to.have.length.above(20);
      const differing = names.filter(name => dark[name] !== light[name])
        .map(name => `${name}: ${dark[name]} in dark mode, ${light[name]} in light mode`);
      expect(differing, 'settings of the keyboard that differ from light mode').to.deep.equal([]);
    });
  });
}

describe('Formula keyboard on a device in dark mode (#1824)', () => {
  beforeEach('reports dark mode to the page', () => {
    emulateColorScheme('dark');
  });

  afterEach('reports what the device says again', () => {
    emulateColorScheme(null);
  });

  context('player', () => {
    beforeEach('opens the unit', () => {
      cy.openPlayer();
      cy.loadUnit('math-keyboard-light.json');
    });

    it('shows a light keyboard for a formula field', () => {
      cy.get('[data-element-id="math-field_light"] math-field').shadow().find('.ML__content').click();
      expectLightKeyboard();
    });

    it('shows a light keyboard for a formula in a formula area', () => {
      cy.get('[data-element-id="text-area-math_light"]').within(() => {
        cy.get('button:contains("Formel einfügen")').click({ force: true });
        cy.get('math-field').last().shadow().find('.ML__content').click();
      });
      expectLightKeyboard();
    });
  });

  context('editor', () => {
    beforeEach('opens an editor', () => {
      cy.viewport(1300, 900);
      cy.openEditor();
      /* The formula keyboard opened in the panel pads the body, the page gets a scrollbar, and the browser
         Cypress drives crashes while the widths are worked out anew (#1744). With the scrollbar's place
         reserved no width changes. */
      cy.document().then(doc => doc.documentElement.style.setProperty('scrollbar-gutter', 'stable'));
    });

    it('shows a light keyboard for the preset of a formula field', () => {
      addElementHover('Formel', 'Feld');
      cy.get('aspect-preset-value-properties aspect-math-input math-field').shadow().find('.ML__content').click();
      expectLightKeyboard();
    });
  });
});
