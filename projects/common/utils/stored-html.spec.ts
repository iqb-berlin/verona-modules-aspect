import baseline from 'editor/modules/rich-text-editor/rich-text-roundtrip.baseline.json';
import { TOOLTIP_HANDLERS } from 'common/models/tooltip-handlers';
import { MathFormulaMarkup } from './math-formula-markup';
import { StoredHtml } from './stored-html';

/** What the browser makes of a piece of HTML once it is displayed: what `element.innerHTML` gives. */
const displayed = (html: string): string => {
  const holder = document.createElement('div');
  holder.innerHTML = html;
  return holder.innerHTML;
};

const attribute = (value: string): string => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

describe('StoredHtml', () => {
  /* Marking offsets of stored answers are measured against the displayed text, so anything the filter
     takes from a text the editor wrote would move them -- and would take something from the reader. */
  describe('what the editor writes', () => {
    const texts = Object.entries((baseline as { texts: Record<string, Record<string, string>> }).texts)
      .flatMap(([group, entries]) => Object.values(entries).map(html => ({ group, html })));

    it('should display every text of the rich text baseline as before (#1805)', () => {
      const changed = texts
        .filter(({ html }) => StoredHtml.forDisplay(html) !== displayed(MathFormulaMarkup.refreshInStoredHtml(html)))
        .map(({ group }) => group);

      expect(texts.length).toBeGreaterThan(100);
      expect(changed).toEqual([]);
    });

    it('should leave the markup MathLive lays out as it is (#1805)', () => {
      const changed = [
        '\\frac{1}{2}', '\\sqrt[3]{x}', '\\vec{v}', '\\overline{BC}', 'x^{2}_{i}', '\\textcolor{red}{x}',
        '\\begin{pmatrix}a & b\\\\ c & d\\end{pmatrix}', '\\href{https://www.iqb.de}{Link}', '\\text{Wort}'
      ].filter(latex => {
        const markup = MathFormulaMarkup.fromLatex(latex);
        return StoredHtml.sanitize(markup) !== displayed(markup);
      });

      expect(changed).toEqual([]);
    });
  });

  describe('the handlers a tooltip stores', () => {
    const tooltip = (attributes: string, tag = 'tooltip'): string => `<p><${tag} ${attributes} ` +
      `data-tooltip-text="Hinweis" data-tooltip-position="above">Wort</${tag}></p>`;
    const exact = `onpointerdown="${attribute(TOOLTIP_HANDLERS.onpointerdown)}"`;

    it('should keep a handler that matches what the editor writes, so that the tooltip opens', () => {
      const holder = document.createElement('div');
      holder.innerHTML = StoredHtml.sanitize(tooltip(exact));
      let detail: unknown = null;
      holder.addEventListener('pointerDownTooltip', event => { detail = (event as CustomEvent).detail; });

      holder.querySelector('tooltip')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));

      expect(detail).toEqual({ tooltipText: 'Hinweis', tooltipPosition: 'above' });
    });

    it('should drop a handler that differs from it in any way (#1805)', () => {
      const changed = `onpointerdown="${attribute(`${TOOLTIP_HANDLERS.onpointerdown};alert(1)`)}"`;
      const renamed = `onclick="${attribute(TOOLTIP_HANDLERS.onpointerdown)}"`;

      expect(StoredHtml.sanitize(tooltip(changed))).not.toContain('onpointerdown');
      expect(StoredHtml.sanitize(tooltip(renamed))).not.toContain('onclick');
      expect(StoredHtml.sanitize(tooltip(exact, 'span'))).not.toContain('onpointerdown');
    });
  });

  /* DOMPurify trims every attribute value it keeps. Older units carry `style="font-size: "` hundreds
     of times and tooltip texts that end in a space; trimmed, the text would be shorter than what the
     page displayed until now, and a mark stored before would come back that many characters early. */
  it('should keep the space around an attribute value', () => {
    const html = '<p><span style="font-size: ">Wort</span> <tooltip data-tooltip-text="Hinweis. ">Wort</tooltip>' +
      '<aspect-anchor class=" " data-anchor-id="a1">Wort</aspect-anchor>' +
      '<svg viewBox=" 0 0 10 10 "><path d=" M0 0 "></path></svg></p>';

    expect(StoredHtml.sanitize(html)).toBe(displayed(html));
  });

  /* DOMPurify drops any attribute whose value holds `-->` or `]>`. A plain-text tooltip from before
     tooltips were formatted can hold such an arrow, and so can the LaTeX of a formula. */
  describe('text in an attribute with an arrow or a bracket in it', () => {
    const valuesIn = (html: string, selector: string, name: string): (string | null)[] => {
      const holder = document.createElement('div');
      holder.innerHTML = StoredHtml.sanitize(html);
      return [...holder.querySelectorAll(selector)].map(element => element.getAttribute(name));
    };

    it('should keep the text of a plain tooltip', () => {
      const html = ['Ursache --> Wirkung', 'siehe [1]> oben']
        .map(text => `<p><tooltip data-tooltip-text="${attribute(text)}">Wort</tooltip></p>`).join('');

      expect(valuesIn(html, 'tooltip', 'data-tooltip-text')).toEqual(['Ursache --> Wirkung', 'siehe [1]> oben']);
    });

    it('should keep the LaTeX and the stored markup of a formula', () => {
      const html = '<p><aspect-nodeview-math-formula formula="[0;1]>x" formulahtml="a --> b">' +
        '<span>x</span></aspect-nodeview-math-formula></p>';

      expect(valuesIn(html, 'aspect-nodeview-math-formula', 'formula')).toEqual(['[0;1]>x']);
      expect(valuesIn(html, 'aspect-nodeview-math-formula', 'formulahtml')).toEqual(['a --> b']);
    });
  });

  /* Checked on the DOM the page builds from the result, not on the string: the `noscript` and namespace
     attacks are harmless as a string and only turn into an element when the browser parses them again
     in a document that runs scripts. */
  describe('markup that would run code (#1805)', () => {
    const HIT = 'window.__hit=1';
    const ATTACKS = [
      `<img src="x" onerror="${HIT}">`,
      `<p>a</p><script>${HIT}</script>`,
      `<a href="javascript:${HIT}">x</a>`,
      `<a href=" JaVaScRiPt:${HIT}">x</a>`,
      `<iframe srcdoc="<script>${HIT}</script>"></iframe>`,
      `<noscript><p title="</noscript><img src=x onerror=${HIT}>"></p></noscript>`,
      `<svg><style><img src=x onerror="${HIT}"></style></svg>`,
      `<aspect-anchor onfocus="${HIT}" tabindex="1" autofocus>a</aspect-anchor>`,
      `<aspect-nodeview-math-formula onanimationstart="${HIT}">x</aspect-nodeview-math-formula>`,
      `<tooltip onpointerdown="${HIT}">x</tooltip>`,
      `<noscript><tooltip data-tooltip-text="</noscript><img src=x onerror=${HIT}>">x</tooltip></noscript>`,
      `<details open ontoggle="${HIT}"><summary>a</summary></details>`,
      `<svg><a xlink:href="javascript:${HIT}"><text>x</text></a></svg>`,
      `<object data="data:text/html,<script>${HIT}</script>"></object>`,
      `<embed src="data:text/html,<script>${HIT}</script>">`,
      `<video><source onerror="${HIT}"></video>`,
      `<svg onload="${HIT}"></svg>`,
      `<input autofocus onfocus="${HIT}">`,
      '<base href="https://evil.example/">',
      '<meta http-equiv="refresh" content="0;url=https://evil.example/">'
    ];
    /* Harmless as they stand: the `img` is text inside a `style`. They are aimed at a filter, and turn
       into an element when a filter rearranges them and the page parses the result again. */
    const FILTER_ATTACKS = [
      `<math><mtext><table><mglyph><style><img src=x onerror="${HIT}">`,
      `<form><math><mtext></form><form><mglyph><style></math><img src=x onerror="${HIT}">`
    ];
    const FORBIDDEN_ELEMENTS = 'script, iframe, object, embed, base, meta, frame, frameset';
    const URL_ATTRIBUTES = ['href', 'src', 'xlink:href', 'action', 'formaction', 'data'];

    /** What in the page built from `html` could run code: a handler, a frame or script, a script URL. */
    const dangerous = (html: string): string[] => {
      const holder = document.createElement('div');
      holder.innerHTML = html;
      return [...holder.querySelectorAll('*')].flatMap(element => [
        ...(element.matches(FORBIDDEN_ELEMENTS) ? [element.localName] : []),
        ...[...element.attributes]
          .filter(({ name, value }) => name.startsWith('on') || name === 'srcdoc' ||
            (URL_ATTRIBUTES.includes(name) && /^javascript:/i.test(value.replace(/\s/g, ''))))
          .map(({ name }) => `${element.localName}[${name}]`)
      ]);
    };

    it('should leave none of it in the page', () => {
      /* Each of these would run code as it stands, so a clean result below is the filter's doing. */
      expect(ATTACKS.filter(attack => dangerous(attack).length === 0)).toEqual([]);

      const left = [...ATTACKS, ...FILTER_ATTACKS]
        .map(attack => ({ attack, found: dangerous(StoredHtml.sanitize(attack)) }))
        .filter(({ found }) => found.length > 0);

      expect(left).toEqual([]);
    });
  });

  /* A formula stored without LaTeX keeps its old KaTeX markup, which carries the TeX source in an
     `annotation`. DOMPurify does not know that element and would keep only its text. */
  it('should drop the TeX source a stored KaTeX formula carries beside its MathML', () => {
    const katex = '<span class="katex"><math><semantics><mrow><mi>x</mi></mrow>' +
      '<annotation encoding="application/x-tex">\\overline{x}</annotation></semantics></math></span>';
    const holder = document.createElement('div');
    holder.innerHTML = StoredHtml.sanitize(katex);

    expect(holder.querySelector('math')).toBeTruthy();
    expect(holder.textContent).toBe('x');
  });
});
