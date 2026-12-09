import DOMPurify, { Config } from 'dompurify';
import { TOOLTIP_HANDLERS } from 'common/models/tooltip-handlers';
import { MathFormulaMarkup } from 'common/utils/math-formula-markup';

/**
 * Rich text as a unit stores it, made safe to display.
 *
 * A unit's rich text is HTML from a file anyone can edit, and it is displayed as markup. Without a
 * filter, a handler or a script in it would run in the editor and the player (#1805). DOMPurify does
 * the filtering because the attacks that matter defeat hand-written filters: markup the parser
 * rearranges after the check (`<noscript>`, `<svg>`/`<math>` namespaces).
 *
 * What the editor writes passes unchanged. On top of DOMPurify's defaults that means:
 * - `aspect-*` elements (anchors, formulas, markings) with any attribute except a handler,
 * - `<tooltip>`, with exactly the handlers of `TOOLTIP_HANDLERS`,
 * - `indent` and `indentsize` on paragraphs and `short` on rules,
 * - the text of a tooltip and the LaTeX and markup of a formula also where they hold `-->` or `]>`
 *   (see `TEXT_ATTRIBUTES`),
 * - the space around an attribute value, which DOMPurify trims: older units carry
 *   `style="font-size: "` and tooltip texts ending in a space, and a shorter text would move every
 *   mark stored behind them.
 * `annotation` is dropped together with its content. Otherwise the TeX source a KaTeX formula carries
 * there would show beside the formula.
 *
 * The output is the browser's own serialization of what is left. A text that loses nothing is
 * therefore exactly what `element.innerHTML` gives once it is displayed, and marking offsets depend
 * on that (see `ElementModelElementCodeMappingService.markingBase`).
 */
export class StoredHtml {
  private static readonly CONFIG: Config = {
    ADD_TAGS: ['tooltip'],
    ADD_ATTR: ['indent', 'indentsize', 'short'],
    ADD_FORBID_CONTENTS: ['annotation'],
    CUSTOM_ELEMENT_HANDLING: {
      tagNameCheck: /^aspect-/,
      attributeNameCheck: /^(?!on)[a-z][a-z0-9-]*$/,
      allowCustomizedBuiltInElements: false
    }
  };

  /**
   * Attributes that hold text, by the element that carries them. DOMPurify drops any attribute whose
   * value holds `-->`, `]>` or a closing raw-text tag, and no hook can keep it: the check runs after
   * `forceKeepAttr` is read. A plain-text tooltip from before tooltips were formatted can hold an arrow
   * such as `Ursache --> Wirkung`, and the LaTeX of a formula can hold `[0;1]>x`, so these are put back
   * after the check.
   */
  private static readonly TEXT_ATTRIBUTES: ReadonlyMap<string, readonly string[]> = new Map([
    ['TOOLTIP', ['data-tooltip-text']],
    ['ASPECT-NODEVIEW-MATH-FORMULA', ['formula', 'formulahtml']]
  ]);

  /**
   * What is not put back: a value that could close a raw-text element, which is the part of
   * DOMPurify's check that guards against markup the parser rearranges. With this configuration
   * DOMPurify drops every raw-text element such an element could sit in, so this is the second line,
   * not the first. A tooltip's text is shown through `SafeResourceHTMLPipe` again.
   */
  private static readonly RAW_TEXT_CLOSE = /<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i;

  /** An instance of its own, so that the hooks below do not reach anyone else's DOMPurify. */
  private static readonly purifier = StoredHtml.createPurifier();

  /**
   * What a stored rich text displays as: its formulas rebuilt from their LaTeX (#1105), then
   * filtered. Everything that displays a stored text, or measures against what it displays, goes
   * through here.
   */
  static forDisplay(text: string): string {
    return StoredHtml.sanitize(MathFormulaMarkup.refreshInStoredHtml(text));
  }

  static sanitize(html: string): string {
    return StoredHtml.purifier.sanitize(html, StoredHtml.CONFIG);
  }

  /**
   * DOMPurify checks a value trimmed and writes it back trimmed. What is put back afterwards is only
   * what it did not object to: the stored value of an attribute it kept, where the two differ in the
   * space around them alone, and the text of a `TEXT_ATTRIBUTES` attribute it dropped.
   *
   * DOMPurify hands the hook the attribute's name in lower case. An SVG attribute such as `viewBox`
   * keeps its case, and `getAttribute` matches it exactly there, so the attribute is looked up by
   * its lowered name and kept under its own.
   */
  private static createPurifier(): ReturnType<typeof DOMPurify> {
    const purifier = DOMPurify(window);
    const stored = new WeakMap<Element, Map<string, { value: string, ifDropped: boolean }>>();
    purifier.addHook('uponSanitizeAttribute', (node, data) => {
      if (node.nodeName === 'TOOLTIP' && StoredHtml.isTooltipHandler(data.attrName, data.attrValue)) {
        data.forceKeepAttr = true;
        return;
      }
      const attribute = [...node.attributes].find(({ name }) => name.toLowerCase() === data.attrName);
      if (!attribute) return;
      const { name, value } = attribute;
      const ifDropped = !!StoredHtml.TEXT_ATTRIBUTES.get(node.nodeName)?.includes(data.attrName) &&
        !StoredHtml.RAW_TEXT_CLOSE.test(value);
      if (ifDropped || value !== data.attrValue) {
        if (!stored.has(node)) stored.set(node, new Map());
        stored.get(node)?.set(name, { value, ifDropped });
      }
    });
    purifier.addHook('afterSanitizeAttributes', node => {
      stored.get(node)?.forEach(({ value, ifDropped }, name) => {
        const kept = node.getAttribute(name);
        if (kept === null ? ifDropped : kept !== value && kept === value.trim()) node.setAttribute(name, value);
      });
    });
    return purifier;
  }

  private static isTooltipHandler(name: string, value: string): boolean {
    return Object.prototype.hasOwnProperty.call(TOOLTIP_HANDLERS, name) &&
      TOOLTIP_HANDLERS[name as keyof typeof TOOLTIP_HANDLERS] === value;
  }
}
