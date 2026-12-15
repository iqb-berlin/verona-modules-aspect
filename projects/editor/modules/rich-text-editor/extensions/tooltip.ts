import { Mark, mergeAttributes } from '@tiptap/core';
import { TooltipPosition } from 'common/models/ui-element-interfaces';
import { TOOLTIP_HANDLERS } from 'common/models/tooltip-handlers';

export interface TooltipExtensionOptions {
  HTMLAttributes: {
    onpointerdown: string;
    onpointerenter: string;
    onpointerleave: string;
    onmouseleave: string;
    style: string;
  }
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    tooltip: {
      setTooltip: (attributes?: {
        tooltipText: string,
        tooltipPosition: TooltipPosition,
      }) => ReturnType,
      unsetTooltip: () => ReturnType,
    }
  }
}

export const Tooltip = Mark.create<TooltipExtensionOptions>({
  get name() { return 'tooltip'; },

  addAttributes() {
    return {
      tooltipText: {
        default: '',
        parseHTML: element => element.getAttribute('data-tooltip-text'),
        renderHTML: attributes => {
          if (!attributes.tooltipText) {
            return {};
          }
          return {
            'data-tooltip-text': attributes.tooltipText
          };
        }
      },
      tooltipPosition: {
        default: 'below',
        parseHTML: element => element.getAttribute('data-tooltip-position'),
        renderHTML: attributes => {
          if (!attributes.tooltipPosition) {
            return {};
          }
          return {
            'data-tooltip-position': attributes.tooltipPosition
          };
        }
      }
    };
  },

  addOptions() {
    return {
      HTMLAttributes: {
        ...TOOLTIP_HANDLERS,
        style: 'cursor: pointer;'
      }
    };
  },

  parseHTML() {
    return [
      {
        tag: 'tooltip'
      }
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['tooltip', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes), 0];
  },

  addCommands() {
    return {
      setTooltip: attributes => ({ commands }) => commands
        .setMark(this.name, attributes),
      unsetTooltip: () => ({ commands }) => commands.unsetMark(this.name)
    };
  }
});
