import { MathfieldElement } from 'mathlive';
import { SelectedScriptDeletion } from './selected-script-deletion';

/* MathLive builds its model when the field joins the page. Asked here outside a deletion, the class deletes
   as it does inside one. The box the base of a log gets back, and undo, belong to the deletion that is
   cancelled, and are tested in `MathInputComponent`. */
describe('SelectedScriptDeletion', () => {
  const LOG_WITH_BASE = '\\log_{\\placeholder{}}\\left(\\placeholder{}\\right)';
  let field: MathfieldElement;

  beforeEach(() => {
    field = new MathfieldElement();
    document.body.appendChild(field);
  });

  afterEach(() => {
    field.remove();
  });

  const insertAndType = (structure: string, ...characters: string[]): void => {
    field.insert(structure, { selectionMode: 'placeholder' });
    characters.forEach(character => field.insert(character));
  };

  describe('with all of the base of a log selected (#1768)', () => {
    const selectBase = (...characters: string[]): void => {
      insertAndType(LOG_WITH_BASE, ...characters);
      field.executeCommand('moveToNextPlaceholder');
      field.insert('8');
      // 0 is the start of the field, 1 the start of the base, then one offset for each character
      field.selection = { ranges: [[1 + characters.length, 1]] };
    };

    // MathLive widened the selection to the whole log, leaving the bracket
    it.each([['2'], ['2', '3']])('should give the base its box back instead of %s', (...characters) => {
      selectBase(...characters);
      expect(SelectedScriptDeletion.deleteSelectedScript(field)).toBe(true);
      expect(field.getValue()).toBe('\\log_{\\placeholder{}}\\left(8\\right)');
      // Selected, as the box of a freshly inserted log
      expect(field.getValue(field.selection)).toBe('\\placeholder{}');
      field.insert('5');
      expect(field.getValue()).toBe('\\log_5\\left(8\\right)');
    });

    it('should take an exponent in the base with the selection', () => {
      insertAndType(LOG_WITH_BASE, 'x');
      field.insert('#@^2');
      // From behind the exponent, the end of the base, back to its start: 1 is behind the start of the field
      field.selection = { ranges: [[field.position, 1]] };
      expect(SelectedScriptDeletion.deleteSelectedScript(field)).toBe(true);
      expect(field.getValue()).toBe('\\log_{\\placeholder{}}\\left(\\placeholder{}\\right)');
    });

    // The cut goes ahead; the box behind the selection keeps MathLive from widening it to the whole log
    it('should put the box in behind a selection to be cut', () => {
      selectBase('2', '3');
      expect(SelectedScriptDeletion.keepScriptOfCut(field)).toBe(true);
      expect(field.getValue()).toBe('\\log_{23\\placeholder{}}\\left(8\\right)');
      expect(field.getValue(field.selection)).toBe('23');
    });

    it('should put the box in behind a fraction that is all of the base, to be cut', () => {
      field.setValue('\\log_{\\frac{1}{2}}\\left(8\\right)');
      // 1 the start of the base, 6 behind the fraction
      field.selection = { ranges: [[6, 1]] };
      expect(SelectedScriptDeletion.keepScriptOfCut(field)).toBe(true);
      expect(field.getValue()).toBe('\\log_{\\frac{1}{2}\\placeholder{}}\\left(8\\right)');
      expect(field.getValue(field.selection)).toBe('\\frac{1}{2}');
    });

    it('should leave a cut of part of the base to MathLive', () => {
      selectBase('2', '3');
      field.selection = { ranges: [[3, 2]] };
      expect(SelectedScriptDeletion.keepScriptOfCut(field)).toBe(false);
      expect(field.getValue()).toBe('\\log_{23}\\left(8\\right)');
    });

    /* Part of the base, which MathLive deletes alone; the box alone, which takes the log as with a freshly
       inserted one; more than the base; nothing selected */
    it.each([
      ['the end of the base', () => {
        selectBase('2', '3');
        field.selection = { ranges: [[3, 2]] };
      }],
      ['the start of the base', () => {
        selectBase('2', '3');
        field.selection = { ranges: [[2, 1]] };
      }],
      ['the base and the argument', () => {
        selectBase('2');
        field.selection = { ranges: [[field.lastOffset, 1]] };
      }],
      ['the box of the base', () => insertAndType(LOG_WITH_BASE)],
      ['the base and what comes before', () => {
        field.insert('3');
        insertAndType(LOG_WITH_BASE, '2');
        field.selection = { ranges: [[0, 3]] };
      }],
      ['the whole log', () => {
        selectBase('2');
        field.executeCommand('selectAll');
      }],
      ['nothing', () => insertAndType(LOG_WITH_BASE, '2')],
      ['all of a numerator', () => {
        insertAndType('\\frac{\\placeholder{}}{\\placeholder{}}', '2');
        field.selection = { ranges: [[2, 1]] };
      }]
    ])('should leave a deletion with %s selected to MathLive', (_, setUp) => {
      setUp();
      const value = field.getValue();
      expect(SelectedScriptDeletion.deleteSelectedScript(field)).toBe(false);
      expect(field.getValue()).toBe(value);
    });
  });

  describe('with a word that is all of the base of a log (#1768)', () => {
    const LOG_23 = '\\log_{23}\\left(8\\right)';

    const setLog = (value: string, caret: number): void => {
      field.setValue(value);
      field.position = caret;
    };

    // MathLive widened the word, as a selection, to the whole log
    it.each([
      ['Alt+Backspace behind it', 3, true],
      ['Alt+Delete before it', 1, false]
    ])('should give the base its box back on %s', (_, caret, backward) => {
      // 0 is the start of the field, 1 the start of the base, 2 and 3 behind its characters
      setLog(LOG_23, caret);
      expect(SelectedScriptDeletion.deleteWordTakingScript(field, backward)).toBe(true);
      expect(field.getValue()).toBe('\\log_{\\placeholder{}}\\left(8\\right)');
      expect(field.getValue(field.selection)).toBe('\\placeholder{}');
    });

    /* Offsets of a base with a fraction: 1 the start of the base, 2 and 4 the starts of numerator and
       denominator, 3 behind the 1, 5 behind the 2, 6 behind the fraction. MathLive lists the atoms of a
       structure before the structure itself. */
    const LOG_FRACTION = '\\log_{\\frac{1}{2}}\\left(8\\right)';

    // MathLive widened a selection that is all of a base beginning with a structure (#1768)
    it.each([
      ['a fraction', LOG_FRACTION, 6],
      ['a root', '\\log_{\\sqrt{2}}\\left(8\\right)', 4]
    ])('should give a base that is %s, all selected, its box back', (_, value, end) => {
      field.setValue(value);
      field.selection = { ranges: [[end, 1]] };
      expect(SelectedScriptDeletion.deleteSelectedScript(field)).toBe(true);
      expect(field.getValue()).toBe('\\log_{\\placeholder{}}\\left(8\\right)');
    });

    // The range MathLive gives here starts in the denominator; a box went into it
    it('should leave a selection that starts inside a fraction of the base to MathLive', () => {
      field.setValue(LOG_FRACTION);
      field.selection = { ranges: [[5, 6]] };
      expect(SelectedScriptDeletion.deleteSelectedScript(field)).toBe(false);
      expect(field.getValue()).toBe(LOG_FRACTION);
    });

    /* The word is the box of a base whose log has an exponent with content: MathLive left the base empty
       without its box; it goes, and the log with its exponent stays (#1800) */
    it.each([
      ['Alt+Backspace behind the box', 2, true],
      ['Alt+Delete before the box', 1, false]
    ])('should take out the box of a base with an exponent on %s (#1800)', (_, caret, backward) => {
      setLog('\\log_{\\placeholder{}}^{23}\\left(8\\right)', caret);
      expect(SelectedScriptDeletion.deleteWordTakingScript(field, backward)).toBe(true);
      expect(field.getValue()).toBe('\\log^{23}\\left(8\\right)');
      field.insert('5');
      expect(field.getValue()).toBe('5\\log^{23}\\left(8\\right)');
    });

    it('should leave Alt+Backspace behind a fraction ending the base to MathLive', () => {
      setLog(LOG_FRACTION, 6);
      expect(SelectedScriptDeletion.deleteWordTakingScript(field, true)).toBe(false);
      expect(field.getValue()).toBe(LOG_FRACTION);
    });

    // MathLive deletes these words as it would, and finds the caret where it was
    it.each([
      ['part of the base', '\\log_{23}\\left(8\\right)', 2, true],
      ['the end of a base with a sign', '\\log_{x+23}\\left(8\\right)', 5, true],
      ['a word in the argument', '\\log_{2}\\left(83\\right)', 5, true],
      ['a word before the log', '23\\log_{4}\\left(8\\right)', 2, true]
    ])('should leave a word that is %s to MathLive', (_, value, caret, backward) => {
      setLog(value, caret);
      expect(SelectedScriptDeletion.deleteWordTakingScript(field, backward)).toBe(false);
      expect(field.getValue()).toBe(value);
      expect(field.selectionIsCollapsed).toBe(true);
      expect(field.position).toBe(caret);
    });

    it('should leave a word deletion with something selected to MathLive', () => {
      setLog(LOG_23, 3);
      field.selection = { ranges: [[3, 1]] };
      expect(SelectedScriptDeletion.deleteWordTakingScript(field, true)).toBe(false);
      expect(field.getValue()).toBe(LOG_23);
      expect(field.getValue(field.selection)).toBe('23');
    });
  });

  /* MathLive widened a selection that is all of the only script of a function to the whole function: ln,
     log and sin went, lim and the integral too (#1795). 1 is the start of the script, `end` behind it. */
  describe('with all of another script of a function selected (#1795)', () => {
    const SCRIPTS: [string, string, number, string, string][] = [
      ['the exponent of ln', '\\ln^{23}', 3, '\\ln^{}', '\\ln^5'],
      ['the exponent of a log', '\\log^{23}\\left(8\\right)', 3, '\\log^{}\\left(8\\right)', '\\log^5\\left(8\\right)'],
      ['the exponent of sin', '\\sin^{23}+7', 3, '\\sin^{}+7', '\\sin^5+7'],
      ['the exponent -1 of sin', '\\sin^{-1}', 3, '\\sin^{}', '\\sin^5'],
      ['the index of ln', '\\ln_{23}', 3, '\\ln_{}', '\\ln_5'],
      ['the limit of lim', '\\lim_{x\\to0}', 4, '\\lim_{}', '\\lim_5'],
      ['the only limit of an integral', '\\int^{b}x\\,\\mathrm{d}x', 2, '\\int^{}x\\,\\mathrm{d}x',
        '\\int^5x\\,\\mathrm{d}x']
    ];

    // Empty, as after deleting its characters one by one: the next Backspace takes it out of the function
    it.each(SCRIPTS)('should leave %s empty with the caret in it', (_, value, end, emptied, typed) => {
      field.setValue(value);
      field.selection = { ranges: [[end, 1]] };
      expect(SelectedScriptDeletion.deleteSelectedScript(field)).toBe(true);
      expect(field.getValue()).toBe(emptied);
      field.insert('5');
      expect(field.getValue()).toBe(typed);
    });

    it.each([
      ['Alt+Backspace behind the exponent of ln', '\\ln^{23}', 3, true, '\\ln^{}'],
      ['Alt+Delete before the exponent of ln', '\\ln^{23}', 1, false, '\\ln^{}'],
      ['Alt+Backspace behind the index of ln', '\\ln_{23}', 3, true, '\\ln_{}'],
      ['Alt+Backspace behind the exponent of sin', '\\sin^{23}', 3, true, '\\sin^{}']
    ])('should leave the script empty on %s', (_, value, caret, backward, emptied) => {
      field.setValue(value);
      field.position = caret;
      expect(SelectedScriptDeletion.deleteWordTakingScript(field, backward)).toBe(true);
      expect(field.getValue()).toBe(emptied);
    });

    it('should put a box in behind an exponent to be cut', () => {
      field.setValue('\\ln^{23}');
      field.selection = { ranges: [[3, 1]] };
      expect(SelectedScriptDeletion.keepScriptOfCut(field)).toBe(true);
      expect(field.getValue()).toBe('\\ln^{23\\placeholder{}}');
      expect(field.getValue(field.selection)).toBe('23');
    });

    // As MathLive leaves the field once the cut is done: the caret before the box
    it.each([
      ['an exponent of ln', '\\ln^{\\placeholder{}}', '\\ln^{}', '\\ln^5'],
      ['the limit of lim', '\\lim_{\\placeholder{}}', '\\lim_{}', '\\lim_5']
    ])('should take the box out of %s once the cut is done', (_, value, emptied, typed) => {
      field.setValue(value);
      field.position = 1;
      SelectedScriptDeletion.removeBoxOfCut(field);
      expect(field.getValue()).toBe(emptied);
      field.insert('5');
      expect(field.getValue()).toBe(typed);
    });

    it.each([
      ['the box of the base of a log, which it keeps', '\\log_{\\placeholder{}}\\left(8\\right)', 1],
      ['a box in a numerator', '\\frac{\\placeholder{}}{4}', 1],
      ['a box behind a character of an exponent', '\\ln^{2\\placeholder{}}', 2],
      ['a box before a character of an exponent', '\\ln^{\\placeholder{}2}', 1]
    ])('should leave %s where it is', (_, value, caret) => {
      field.setValue(value);
      field.position = caret;
      SelectedScriptDeletion.removeBoxOfCut(field);
      expect(field.getValue()).toBe(value);
    });

    // The box alone takes the function, as on a freshly inserted lim (#1715); x² is no function
    it.each<[string, string, [number, number]]>([
      ['part of the exponent of ln', '\\ln^{23}', [3, 2]],
      ['the box of the limit of lim', '\\lim_{\\placeholder{}}', [2, 1]],
      ['the exponent of x', 'x^{23}', [3, 1]]
    ])('should leave a deletion with %s selected to MathLive', (_, value, range) => {
      field.setValue(value);
      field.selection = { ranges: [range] };
      expect(SelectedScriptDeletion.deleteSelectedScript(field)).toBe(false);
      expect(field.getValue()).toBe(value);
    });
  });
});
