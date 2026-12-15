import { convertLatexToMarkup, VirtualKeyboardKeycap, VirtualKeyboardLayout } from 'mathlive';

/**
 * The shifted variant of a Greek letter key: inserts `insert` and shows the capital letter with its name
 * below it, like the lowercase key. MathLive draws a keycap's `aside` only for the unshifted key, so the
 * name has to be part of the label. The letter is typeset from `insert` with MathLive's public
 * `convertLatexToMarkup`, so the key always shows the letter it inserts; how that letter is shaped in the
 * formula is up to the formula field. This is not the internal renderer MathLive uses for a shift given as
 * plain LaTeX; `letterShapeStyle: 'tex'` keeps the capital on the key upright whatever the locale.
 *
 * The same label also fills the small shift hint (`MLK__shift`) in the corner of the lowercase key;
 * `common-styles.css` hides the `greek-capital-name` there, so the hint shows only the letter.
 */
const greekCapital = (insert: string, name: string): Partial<VirtualKeyboardKeycap> => ({
  insert,
  label: `${convertLatexToMarkup(insert, { letterShapeStyle: 'tex' })}<aside class="greek-capital-name">${name}</aside>`
});

/** The label of the ÷ key, typeset by MathLive like the labels of the + and − keys beside it, so that it
    comes in their font and is drawn bold with them (`.MLK__keycap .ML__cmr` in common-styles.css). As
    plain text it came in the system font, which draws it far smaller than + and − (#760). The key inserts
    `\colon`, not this sign. */
const DIVIDE_LABEL = convertLatexToMarkup('\\div');

/** The label of the × key, typeset like `DIVIDE_LABEL` and for the same reason. The key inserts `\cdot`. */
const TIMES_LABEL = convertLatexToMarkup('\\times');

/** The key that starts a new line in a multi-line math field (#1696). `commit` is what MathLive does for
    Return on a physical keyboard; inside `\displaylines`, where a multi-line field keeps its value, that
    starts a new line. The key is shown in text mode only: MathLive marks its keyboard with the mode of the
    field after every change, and hides an `if-text-mode` key in formula mode itself. */
export const ENTER_KEY: Partial<VirtualKeyboardKeycap> = {
  class: 'action if-text-mode',
  command: 'performWithFeedback(commit)',
  label: '<svg class=svg-glyph><use xlink:href=#svg-commit /></svg>'
};

/** The layouts written out key by key; `FORMULA_KEYBOARD_PRESETS` adds the one built from them. */
const LAYOUTS: Record<string, VirtualKeyboardLayout> = {
  iqbPhysics: {
    label: '123',
    labelClass: 'MLK__tex-math',
    rows: [
      [
        {
          latex: '<',
          shift: '\\le'
        },
        {
          latex: '>',
          shift: '\\ge'
        },
        '[separator-5]',
        {
          latex: '7'
        },
        {
          latex: '8'
        },
        {
          latex: '9'
        },
        {
          label: DIVIDE_LABEL,
          latex: '\\colon'
        },
        '[separator-5]',
        {
          class: 'tall-label',
          latex: '\\frac{#?}{#?}',
          insert: '\\frac{#@}{#?}'
        },
        {
          latex: '#?^2',
          insert: '#@^2'
        },
        {
          latex: '#?^#?',
          insert: '#@^#?'
        }
      ],
      [
        {
          latex: '=',
          shift: '\\ne'
        },
        {
          latex: '\\pm',
          shift: '\\leftrightarrow'
        },
        '[separator-5]',
        {
          latex: '4'
        },
        {
          latex: '5'
        },
        {
          latex: '6'
        },
        {
          label: TIMES_LABEL,
          latex: '\\cdot'
        },
        '[separator-5]',
        {
          latex: '\\sqrt{#0}'
        },
        {
          latex: '\\overline{#?}',
          insert: '\\overline{#@}',
          shift: '\\left\\vert#0\\right\\vert'
        },
        {
          latex: '\\overrightarrow{#?}',
          insert: '\\overrightarrow{#@}',
          shift: {
            latex: '\\exp',
            insert: '\\exp\\left(#0\\right)'
          }
        }
      ],
      [
        {
          latex: '(',
          shift: '\\rightarrow'
        },
        {
          latex: ')',
          shift: '\\leftarrow'
        },
        '[separator-5]',
        {
          latex: '1'
        },
        {
          latex: '2'
        },
        {
          latex: '3'
        },
        {
          latex: '-'
        },
        '[separator-5]',
        {
          latex: '\\exponentialE',
          shift: '\\sin'
        },
        {
          latex: '\\pi',
          shift: '\\cos'
        },
        {
          latex: '\\infty',
          shift: '\\tan'
        }
      ],
      [
        { label: '[shift]', width: 2.0 },
        '[separator-5]',
        {
          label: '‐',
          latex: '-'
        },
        {
          latex: '0'
        },
        {
          latex: ','
        },
        {
          latex: '+'
        },
        '[separator-5]',
        {
          class: 'action',
          label: '<svg class=svg-glyph><use xlink:href=#svg-arrow-left /></svg>',
          command: 'performWithFeedback(moveToPreviousChar)'
        },
        {
          class: 'action',
          label: '<svg class=svg-glyph><use xlink:href=#svg-arrow-right /></svg>',
          command: 'performWithFeedback(moveToNextChar)'
        },
        {
          class: 'action bottom right',
          width: 1.0,
          command: 'performWithFeedback(deleteBackward)',
          label: '<svg class=svg-glyph><use xlink:href=#svg-delete-backward /></svg>'
        }
      ]
    ]
  },
  iqbNumeric: {
    label: '123',
    labelClass: 'MLK__tex-math',
    rows: [
      [
        {
          label: '<',
          latex: '<'
        },
        {
          label: '>',
          latex: '>'
        },
        '[separator-5]',
        {
          latex: '7'
        },
        {
          latex: '8'
        },
        {
          latex: '9'
        },
        {
          label: DIVIDE_LABEL,
          latex: '\\colon'
        },
        '[separator-5]',
        {
          class: 'tall-label',
          latex: '\\frac{#?}{#?}',
          insert: '\\frac{#@}{#?}'
        },
        {
          latex: '#?^2',
          insert: '#@^2'
        },
        {
          latex: '#?^#?',
          insert: '#@^#?'
        }
      ],
      [
        {
          label: '≤',
          latex: '\\le'
        },
        {
          label: '≥',
          latex: '\\ge'
        },
        '[separator-5]',
        {
          latex: '4'
        },
        {
          latex: '5'
        },
        {
          latex: '6'
        },
        {
          label: TIMES_LABEL,
          latex: '\\cdot'
        },
        '[separator-5]',
        { latex: '#?\\degree', insert: '#@\\degree' },
        {
          latex: '\\sqrt{#0}'
        },
        {
          latex: '\\sqrt[#0]{#?}'
        }
      ],
      [
        {
          latex: '('
        },
        {
          latex: ')'
        },
        '[separator-5]',
        {
          latex: '1'
        },
        {
          latex: '2'
        },
        {
          latex: '3'
        },
        {
          latex: '-'
        },
        '[separator-5]',
        {
          latex: '\\overline{#?}',
          insert: '\\overline{#@}'
        },
        '\\left\\vert#0\\right\\vert',
        {
          class: 'action bottom right',
          width: 1.0,
          command: 'performWithFeedback(deleteBackward)',
          label: '<svg class=svg-glyph><use xlink:href=#svg-delete-backward /></svg>'
        }
      ],
      [
        { label: '=', latex: '=' },
        { label: '≠', latex: '\\ne' },
        '[separator-5]',
        {
          label: '‐',
          latex: '-'
        },
        {
          latex: '0'
        },
        {
          latex: ','
        },
        { latex: '+' },
        '[separator-15]',
        {
          class: 'action',
          label: '<svg class=svg-glyph><use xlink:href=#svg-arrow-left /></svg>',
          command: 'performWithFeedback(moveToPreviousChar)'
        },
        {
          class: 'action',
          label: '<svg class=svg-glyph><use xlink:href=#svg-arrow-right /></svg>',
          command: 'performWithFeedback(moveToNextChar)'
        }
      ]
    ]
  },
  iqbSymbols: {
    label: '∞π%',
    labelClass: 'MLK__tex',
    rows: [
      [
        {
          latex: '\\sin',
          shift: '\\sin^{-1}'
        },
        '\\ln',
        '\\mathbb{N}',
        {
          latex: '\\rightarrow',
          shift: '\\Rightarrow'
        },
        '\\sphericalangle',
        { latex: '\\in', shift: '\\notin' },
        {
          latex: '\\overrightarrow{#?}',
          insert: '\\overrightarrow{#@}',
          shift: {
            latex: '\\overleftarrow{#?}',
            insert: '\\overleftarrow{#@}'
          }
        },
        '\\cup',
        {
          class: 'small',
          latex: '\\lim_{#?}',
          shift: '\\lim_{x\\to\\infty}'
        },
        '\\approx'
      ],
      [
        {
          latex: '\\cos',
          shift: '\\cos^{-1}'
        },
        {
          latex: '\\log',
          shift: {
            // shows only the box for the base, as #1011 asks for a "log mit Eintrag rechts darunter";
            // the brackets for the argument are inserted but left off the label, as agreed in the ticket
            latex: '\\log_{#?}',
            insert: '\\log_{#?}\\left(#0\\right)'
          }
        },
        '\\mathbb{Z}',
        '\\mapsto',
        {
          latex: '\\land',
          shift: '\\lor'
        },
        { latex: '\\ni', shift: '\\not\\owns' },
        {
          latex: '\\overline{#?}',
          insert: '\\overline{#@}',
          shift: {
            latex: '\\underline{#?}',
            insert: '\\underline{#@}'
          }
        },
        '\\cap',
        {
          latex: '\\int^{{#?}}_{#?}\\!#?\\,\\mathrm{d}x',
          class: 'small tall-label'
        },
        '\\%'
      ],
      [
        {
          latex: '\\tan',
          shift: '\\tan^{-1}'
        },
        {
          latex: '\\exp',
          insert: '\\exp\\left(#0\\right)'
        },
        '\\mathbb{Q}',
        '\\lrArr',
        { latex: '\\vert', shift: '!' },
        '\\lnot',
        {
          latex: '#?^{\\prime}',
          insert: '#@^{\\prime}',
          shift: {
            latex: '#?^{\\doubleprime}',
            insert: '#@^{\\doubleprime}'
          }
        },
        {
          latex: '\\subset',
          shift: '\\subseteq'
        },
        {
          latex: '\\mathrm{d}',
          shift: '\\partial'
        },
        {
          latex: '\\pm',
          class: 'big-op'
        }
      ],
      [
        { label: '[shift]', width: 2.0 },
        '\\mathbb{R}',
        {
          latex: '\\exponentialE',
          shift: '\\imaginaryI'
        },
        { latex: '\\pi', shift: '\\tau' },
        {
          latex: '\\infty',
          shift: '\\Colon'
        },
        '\\left\\vert#0\\right\\vert',
        {
          class: 'action',
          label: '<svg class=svg-glyph><use xlink:href=#svg-arrow-left /></svg>',
          command: 'performWithFeedback(moveToPreviousChar)'
        },
        {
          class: 'action',
          label: '<svg class=svg-glyph><use xlink:href=#svg-arrow-right /></svg>',
          command: 'performWithFeedback(moveToNextChar)'
        },
        {
          class: 'action bottom right',
          width: 1.0,
          command: 'performWithFeedback(deleteBackward)',
          label: '<svg class=svg-glyph><use xlink:href=#svg-delete-backward /></svg>'
        }
      ]
    ]
  },
  iqbText: {
    label: 'abc',
    labelClass: 'MLK__tex-math',
    layers: [
      {
        rows: [
          [
            {
              label: 'q',
              class: 'hide-shift',
              shift: {
                label: 'Q'
              }
            },
            {
              label: 'w',
              class: 'hide-shift',
              shift: {
                label: 'W'
              }
            },
            {
              label: 'e',
              class: 'hide-shift',
              shift: {
                label: 'E'
              }
            },
            {
              label: 'r',
              class: 'hide-shift',
              shift: {
                label: 'R'
              }
            },
            {
              label: 't',
              class: 'hide-shift',
              shift: {
                label: 'T'
              }
            },
            {
              label: 'z',
              class: 'hide-shift',
              shift: {
                label: 'Z'
              }
            },
            {
              label: 'u',
              class: 'hide-shift',
              shift: {
                label: 'U'
              }
            },
            {
              label: 'i',
              class: 'hide-shift',
              shift: {
                label: 'I'
              }
            },
            {
              label: 'o',
              class: 'hide-shift',
              shift: {
                label: 'O'
              }
            },
            {
              label: 'p',
              class: 'hide-shift',
              shift: {
                label: 'P'
              }
            }
          ],
          [
            {
              class: 'separator',
              width: 0.5
            },
            {
              label: 'a',
              class: 'hide-shift',
              shift: {
                label: 'A'
              }
            },
            {
              label: 's',
              class: 'hide-shift',
              shift: {
                label: 'S'
              }
            },
            {
              label: 'd',
              class: 'hide-shift',
              shift: {
                label: 'D'
              }
            },
            {
              label: 'f',
              class: 'hide-shift',
              shift: {
                label: 'F'
              }
            },
            {
              label: 'g',
              class: 'hide-shift',
              shift: {
                label: 'G'
              }
            },
            {
              label: 'h',
              class: 'hide-shift',
              shift: {
                label: 'H'
              }
            },
            {
              label: 'j',
              class: 'hide-shift',
              shift: {
                label: 'J'
              }
            },
            {
              label: 'k',
              class: 'hide-shift',
              shift: {
                label: 'K'
              }
            },
            {
              label: 'l',
              class: 'hide-shift',
              shift: {
                label: 'L'
              }
            },
            {
              class: 'separator',
              width: 0.5
            }
          ],
          [
            {
              class: 'shift bottom left',
              width: 1.5,
              label: '<span class=caps-lock-indicator></span><svg class=svg-glyph><use xlink:href=#svg-shift /></svg>'
            },
            {
              label: 'y',
              class: 'hide-shift',
              shift: {
                label: 'Y'
              }
            },
            {
              label: 'x',
              class: 'hide-shift',
              shift: {
                label: 'X'
              }
            },
            {
              label: 'c',
              class: 'hide-shift',
              shift: {
                label: 'C'
              }
            },
            {
              label: 'v',
              class: 'hide-shift',
              shift: {
                label: 'V'
              }
            },
            {
              label: 'b',
              class: 'hide-shift',
              shift: {
                label: 'B'
              }
            },
            {
              label: 'n',
              class: 'hide-shift',
              shift: {
                label: 'N'
              }
            },
            {
              label: 'm',
              class: 'hide-shift',
              shift: {
                label: 'M'
              }
            },
            {
              class: 'action bottom right',
              width: 1.5,
              command: 'performWithFeedback(deleteBackward)',
              label: '<svg class=svg-glyph><use xlink:href=#svg-delete-backward /></svg>'
            }
          ],
          [
            /* The punctuation keys of the letters, and their shifts, carry a label only: MathLive types such
               a key as if typed on a physical keyboard, in the mode the field is in. Written as `shift: ';'`
               or with `insertDecimalSeparator`, MathLive inserted them as a formula, and a full stop in
               text mode put the field into formula mode (#1692). */
            {
              label: ',',
              shift: { label: ';' }
            },
            {
              label: '.',
              shift: { label: ':' },
              class: 'big-op'
            },
            {
              label: ' ',
              width: 5
            },
            {
              class: 'action',
              label: '<svg class=svg-glyph><use xlink:href=#svg-arrow-left /></svg>',
              command: 'performWithFeedback(moveToPreviousChar)'
            },
            {
              class: 'action',
              label: '<svg class=svg-glyph><use xlink:href=#svg-arrow-right /></svg>',
              command: 'performWithFeedback(moveToNextChar)'
            }
          ]
        ],
        id: 'ML__layer_rotn9'
      }
    ]
  },
  iqbGreek: {
    label: '&alpha;&beta;&gamma;',
    labelClass: 'MLK__tex-math',
    rows: [
      [
        {
          label: '<i>&#x03c6;</i>',
          class: 'MLK__tex',
          insert: '\\varphi',
          aside: 'phi var.',
          shift: greekCapital('\\Phi', 'Phi')
        },
        {
          label: '<i>&#x03c2;</i>',
          class: 'MLK__tex',
          insert: '\\varsigma',
          aside: 'sigma var.',
          shift: greekCapital('\\Sigma', 'Sigma')
        },
        {
          label: '<i>&#x03f5;</i>',
          class: 'MLK__tex',
          insert: '\\epsilon',
          aside: 'epsilon',
          shift: greekCapital('\\char"395', 'Epsilon')
        },
        {
          label: '<i>&rho;</i>',
          class: 'MLK__tex',
          insert: '\\rho',
          aside: 'rho',
          shift: greekCapital('\\char"3A1', 'Rho')
        },
        {
          label: '<i>&tau;</i>',
          class: 'MLK__tex',
          insert: '\\tau',
          aside: 'tau',
          shift: greekCapital('\\char"3A4', 'Tau')
        },
        {
          label: '<i>&upsilon;</i>',
          class: 'MLK__tex',
          insert: '\\upsilon',
          aside: 'upsilon',
          shift: greekCapital('\\Upsilon', 'Upsilon')
        },
        {
          label: '<i>&theta;</i>',
          class: 'MLK__tex',
          insert: '\\theta',
          aside: 'theta',
          shift: greekCapital('\\Theta', 'Theta')
        },
        {
          label: '<i>&iota;</i>',
          class: 'MLK__tex',
          insert: '\\iota',
          aside: 'iota',
          shift: greekCapital('\\char"399', 'Iota')
        },
        {
          label: '<i>&omicron;</i>',
          class: 'MLK__tex',
          insert: '\\omicron',
          aside: 'omicron',
          shift: greekCapital('\\char"39F', 'Omicron')
        },
        {
          label: '<i>&pi;</i>',
          class: 'MLK__tex',
          insert: '\\pi',
          aside: 'pi',
          shift: greekCapital('\\Pi', 'Pi')
        }
      ],
      [
        '[separator-5]',
        {
          label: '<i>&alpha;</i>',
          class: 'MLK__tex',
          insert: '\\alpha',
          aside: 'alpha',
          shift: greekCapital('\\char"391', 'Alpha')
        },
        {
          label: '<i>&sigma;</i>',
          class: 'MLK__tex',
          insert: '\\sigma',
          aside: 'sigma',
          shift: greekCapital('\\Sigma', 'Sigma')
        },
        {
          label: '<i>&delta;</i>',
          class: 'MLK__tex',
          insert: '\\delta',
          aside: 'delta',
          shift: greekCapital('\\Delta', 'Delta')
        },
        {
          latex: '\\phi',
          class: 'MLK__tex',
          insert: '\\phi',
          aside: 'phi',
          shift: greekCapital('\\Phi', 'Phi')
        },
        {
          label: '<i>&gamma;</i>',
          class: 'MLK__tex',
          insert: '\\gamma',
          aside: 'gamma',
          shift: greekCapital('\\Gamma', 'Gamma')
        },
        {
          label: '<i>&eta;</i>',
          class: 'MLK__tex',
          insert: '\\eta',
          aside: 'eta',
          shift: greekCapital('\\char"397', 'Eta')
        },
        {
          label: '<i>&xi;</i>',
          class: 'MLK__tex',
          insert: '\\xi',
          aside: 'xi',
          shift: greekCapital('\\Xi', 'Xi')
        },
        {
          label: '<i>&kappa;</i>',
          class: 'MLK__tex',
          insert: '\\kappa',
          aside: 'kappa',
          shift: greekCapital('\\char"39A', 'Kappa')
        },
        {
          label: '<i>&lambda;</i>',
          class: 'MLK__tex',
          insert: '\\lambda',
          aside: 'lambda',
          shift: greekCapital('\\Lambda', 'Lambda')
        },
        '[separator-5]'
      ],
      [
        '[shift]',
        {
          label: '<i>&zeta;</i>',
          class: 'MLK__tex',
          insert: '\\zeta',
          aside: 'zeta',
          shift: greekCapital('\\char"396', 'Zeta')
        },
        {
          label: '<i>&chi;</i>',
          class: 'MLK__tex',
          insert: '\\chi',
          aside: 'chi',
          shift: greekCapital('\\char"3A7', 'Chi')
        },
        {
          label: '<i>&psi;</i>',
          class: 'MLK__tex',
          insert: '\\psi',
          aside: 'psi',
          shift: greekCapital('\\Psi', 'Psi')
        },
        {
          label: '<i>&omega;</i>',
          class: 'MLK__tex',
          insert: '\\omega',
          aside: 'omega',
          shift: greekCapital('\\Omega', 'Omega')
        },
        {
          label: '<i>&beta;</i>',
          class: 'MLK__tex',
          insert: '\\beta',
          aside: 'beta',
          shift: greekCapital('\\char"392', 'Beta')
        },
        {
          label: '<i>&nu;</i>',
          class: 'MLK__tex',
          insert: '\\nu',
          aside: 'nu',
          shift: greekCapital('\\char"39D', 'Nu')
        },
        {
          label: '<i>&mu;</i>',
          class: 'MLK__tex',
          insert: '\\mu',
          aside: 'mu',
          shift: greekCapital('\\char"39C', 'Mu')
        },
        {
          class: 'action bottom right',
          width: 1.0,
          command: 'performWithFeedback(deleteBackward)',
          label: '<svg class=svg-glyph><use xlink:href=#svg-delete-backward /></svg>'
        }
      ],
      [
        '[separator]',
        {
          label: '<i>&#x03b5;</i>',
          class: 'MLK__tex',
          insert: '\\varepsilon',
          aside: 'epsilon var.'
        },
        {
          label: '<i>&#x03d1;</i>',
          class: 'MLK__tex',
          insert: '\\vartheta',
          aside: 'theta var.'
        },
        {
          label: '<i>&#x3f0;</i>',
          class: 'MLK__tex',
          insert: '\\varkappa',
          aside: 'kappa var.'
        },
        {
          label: '<i>&#x03d6;</i>',
          class: 'MLK__tex',
          insert: '\\varpi',
          aside: 'pi var.'
        },
        {
          label: '<i>&#x03f1;</i>',
          class: 'MLK__tex',
          insert: '\\varrho',
          aside: 'rho var.'
        },

        {
          class: 'action',
          label: '<svg class=svg-glyph><use xlink:href=#svg-arrow-left /></svg>',
          command: 'performWithFeedback(moveToPreviousChar)'
        },
        {
          class: 'action',
          label: '<svg class=svg-glyph><use xlink:href=#svg-arrow-right /></svg>',
          command: 'performWithFeedback(moveToNextChar)'
        }
      ]
    ]
  }
};

/** A key of the German letters in the shape of those of `iqbText`: the letter, and its capital under Shift. */
const germanLetter = (letter: string): Partial<VirtualKeyboardKeycap> => ({
  label: letter,
  class: 'hide-shift',
  shift: { label: letter.toUpperCase() }
});

/** ß has ẞ, the capital sharp S, under Shift. MathLive turns whatever it types while Shift is on into
    capitals with `toUpperCase`, which makes `SS` of ß, with or without a shift layer of its own; ẞ it
    leaves as it is. */
const SHARP_S: Partial<VirtualKeyboardKeycap> = { label: 'ß', class: 'hide-shift', shift: { label: 'ẞ' } };

/**
 * The German letters (#1691): the Latin letters with ü after p, ö and ä after l and ß after m, where a
 * German tablet keyboard has them. The three rows of letters grow to eleven keys; ö and ä take the place of
 * the half keys that centre the middle row of the Latin letters. The bottom row stays as it is.
 *
 * Built from the Latin letters rather than written out, so that a change to them reaches the German letters
 * as well. Every row is a new array, so the Latin letters stay as they are; the keys in them are the Latin
 * ones, which MathLive does not change. The layer gets an id of its own: MathLive finds a layer by its id,
 * and keeps the one it is given.
 */
const germanLetters = (latin: VirtualKeyboardLayout): VirtualKeyboardLayout => {
  const [layer] = 'layers' in latin ? latin.layers : [];
  if (typeof layer !== 'object' || !layer.rows) return latin;
  const [top, middle, bottom, ...rest] = layer.rows;
  return {
    ...latin,
    layers: [{
      ...layer,
      id: 'ML__layer_german',
      rows: [
        [...top, germanLetter('ü')],
        [
          ...middle.filter(key => typeof key === 'string' || key.class !== 'separator'),
          germanLetter('ö'),
          germanLetter('ä')
        ],
        [...bottom.slice(0, -1), SHARP_S, ...bottom.slice(-1)],
        ...rest.map(row => [...row])
      ]
    }]
  };
};

export const FORMULA_KEYBOARD_PRESETS: Record<string, VirtualKeyboardLayout> = {
  ...LAYOUTS,
  iqbGerman: germanLetters(LAYOUTS.iqbText)
};
