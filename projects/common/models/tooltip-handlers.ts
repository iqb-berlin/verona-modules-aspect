/**
 * The event handlers the rich text editor's tooltip extension writes onto every `<tooltip>` it
 * stores. They turn pointer events on the marked word into the events `TooltipEventTooltipDirective`
 * listens for.
 *
 * These exact strings sit in every unit authored since 2023, and the display keeps a handler only if it
 * matches one of them character for character (`StoredHtml`, #1805). Do not change a value: that
 * would strip the tooltip from every stored unit. A new version of a handler is added beside the old
 * one, and both stay accepted.
 */
export const TOOLTIP_HANDLERS = {
  onpointerdown: 'this.dispatchEvent(new CustomEvent("pointerDownTooltip",' +
    '{bubbles: true, detail: {tooltipText: this.getAttribute("data-tooltip-text"),' +
    'tooltipPosition: this.getAttribute("data-tooltip-position")}}))',
  onpointerenter: 'this.dispatchEvent(new CustomEvent("pointerEnterTooltip",' +
    '{bubbles: true, detail: {tooltipText: this.getAttribute("data-tooltip-text"),' +
    'tooltipPosition: this.getAttribute("data-tooltip-position")}}))',
  onpointerleave: 'this.dispatchEvent(new CustomEvent("pointerLeaveTooltip", {bubbles: true, detail: {}}))',
  onmouseleave: 'this.dispatchEvent(new CustomEvent("mouseLeaveTooltip", {bubbles: true, detail: {}}))'
} as const;
