import { MathfieldElement } from 'mathlive';
import { LogScriptDeletion } from './log-script-deletion';

/* MathLive builds its model when the field joins the page. Asked here outside a Backspace, the class
   deletes as it does inside one. Undo after the deletion, which belongs to the Backspace it replaces, is
   tested where the Backspace is cancelled, in `MathInputComponent`. */
describe('LogScriptDeletion (#1757)', () => {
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

  const deleteTakingLog = (): void => {
    expect(LogScriptDeletion.deleteCharacterTakingLog(field)).toBe(true);
  };

  it('should delete only the character before the caret in the base', () => {
    insertAndType(LOG_WITH_BASE, '2', '3');
    deleteTakingLog();
    expect(field.getValue()).toBe('\\log_2\\left(\\placeholder{}\\right)');
  });

  it('should leave the caret where Backspace would, behind the character before', () => {
    insertAndType(LOG_WITH_BASE, '2', '3');
    deleteTakingLog();
    field.insert('5');
    expect(field.getValue()).toBe('\\log_{25}\\left(\\placeholder{}\\right)');
  });

  // The box comes back from EmptyBoxRestorer, after the deletion
  it('should leave the log with an empty base when the last character goes', () => {
    insertAndType(LOG_WITH_BASE, '2');
    deleteTakingLog();
    expect(field.getValue()).toBe('\\log_{}\\left(\\placeholder{}\\right)');
  });

  it('should delete only the character before the caret in the middle of the base', () => {
    insertAndType(LOG_WITH_BASE, '2', '3');
    field.executeCommand('moveToPreviousChar');
    deleteTakingLog();
    expect(field.getValue()).toBe('\\log_3\\left(\\placeholder{}\\right)');
  });

  // Delete from before the x took the exponent with it; Backspace in a root leaves it, as here
  it('should leave the exponent that follows the character, as Backspace does', () => {
    insertAndType(LOG_WITH_BASE, 'x');
    field.insert('#@^2');
    // Behind the x: 0 is the start of the field, 1 the start of the base
    field.position = 2;
    deleteTakingLog();
    expect(field.getValue()).toBe('\\log_{^2}\\left(\\placeholder{}\\right)');
  });

  it('should delete a character of a base before a filled argument', () => {
    insertAndType(LOG_WITH_BASE, '2');
    field.executeCommand('moveToNextPlaceholder');
    field.insert('8');
    // Behind the 2: 0 is the start of the field, 1 the start of the base
    field.position = 2;
    deleteTakingLog();
    expect(field.getValue()).toBe('\\log_{}\\left(8\\right)');
  });

  /* A Backspace that is not after a character of the base goes ahead as MathLive does it: on the box, which
     takes the log as with a freshly inserted one; at the start of the base, see `leaveScriptAtStart` (#1768);
     after a root or a fraction, which it goes into; in the argument; with something selected; in the
     exponent of sin, which MathLive's rule for log does not reach. */
  it.each([
    ['on the box in the base', () => insertAndType(LOG_WITH_BASE)],
    ['at the start of the base', () => {
      insertAndType(LOG_WITH_BASE, '2');
      field.executeCommand('moveToPreviousChar');
    }],
    ['in the argument', () => {
      insertAndType(LOG_WITH_BASE, '2');
      field.executeCommand('moveToNextPlaceholder');
      field.insert('8');
    }],
    ['with the character selected', () => {
      insertAndType(LOG_WITH_BASE, '2');
      field.executeCommand('extendSelectionBackward');
    }],
    ['after a root in the base', () => {
      insertAndType(LOG_WITH_BASE);
      insertAndType('\\sqrt{\\placeholder{}}', '2');
      field.executeCommand('moveToNextChar');
    }],
    ['after a fraction in the base', () => {
      insertAndType(LOG_WITH_BASE);
      insertAndType('\\frac{1}{\\placeholder{}}', '2');
      field.executeCommand('moveToNextChar');
    }],
    ['in the exponent of sin', () => insertAndType('\\sin^{\\placeholder{}}', '2')],
    ['in a root', () => insertAndType('\\sqrt{\\placeholder{}}', '2')]
  ])('should leave the Backspace %s to MathLive', (_, setUp) => {
    setUp();
    const value = field.getValue();
    expect(LogScriptDeletion.deleteCharacterTakingLog(field)).toBe(false);
    expect(field.getValue()).toBe(value);
  });

  // MathLive took the whole function with any character of its exponent
  describe('in the exponent of log and ln (#1782)', () => {
    it.each([
      ['ln', '\\ln'],
      ['a log', '\\log'],
      ['a log with a base', '\\log_4']
    ])('should delete only the character before the caret in the exponent of %s', (_, functionLatex) => {
      insertAndType(`${functionLatex}^{\\placeholder{}}`, '2', '3');
      deleteTakingLog();
      expect(field.getValue()).toBe(`${functionLatex}^2`);
      field.insert('5');
      expect(field.getValue()).toBe(`${functionLatex}^{25}`);
    });

    // The empty exponent goes with the next Backspace, see EmptyScriptDeletion
    it('should leave ln with an empty exponent when the last character goes', () => {
      insertAndType('\\ln^{\\placeholder{}}', '2');
      deleteTakingLog();
      expect(field.getValue()).toBe('\\ln^{}');
    });
  });

  describe('at the start of a filled base (#1768)', () => {
    // MathLive took the whole log with its base, leaving the bracket
    it.each([
      ['alone in the field', ''],
      ['behind other content', '3+']
    ])('should leave the log as it is and put the caret before it, %s', (_, before) => {
      field.insert(before);
      insertAndType(LOG_WITH_BASE, '2', '3');
      field.executeCommand('moveToPreviousChar');
      field.executeCommand('moveToPreviousChar');
      const value = field.getValue();
      expect(LogScriptDeletion.leaveScriptAtStart(field)).toBe(true);
      expect(field.getValue()).toBe(value);
      field.insert('5');
      expect(field.getValue()).toBe(`${before}5\\log_{23}\\left(\\placeholder{}\\right)`);
    });

    // As with a freshly inserted log; with something selected, see deleteSelectedBase
    it.each([
      ['on the box of the base', () => insertAndType(LOG_WITH_BASE)],
      ['before the box of the base', () => {
        insertAndType(LOG_WITH_BASE);
        // 0 is the start of the field, 1 the start of the base
        field.position = 1;
      }],
      ['after a character of the base', () => insertAndType(LOG_WITH_BASE, '2')],
      ['between two characters of the base', () => {
        insertAndType(LOG_WITH_BASE, '2', '3');
        field.executeCommand('moveToPreviousChar');
      }],
      ['at the start of the argument', () => {
        insertAndType(LOG_WITH_BASE, '2');
        field.executeCommand('moveToNextPlaceholder');
        field.insert('8');
        field.executeCommand('moveToPreviousChar');
      }],
      ['at the start of a numerator', () => {
        insertAndType('\\frac{\\placeholder{}}{\\placeholder{}}', '2');
        field.executeCommand('moveToPreviousChar');
      }],
      ['with the base selected', () => {
        insertAndType(LOG_WITH_BASE, '2');
        field.executeCommand('extendSelectionBackward');
      }]
    ])('should leave the Backspace %s to the other rules', (_, setUp) => {
      setUp();
      const position = field.position;
      expect(LogScriptDeletion.leaveScriptAtStart(field)).toBe(false);
      expect(field.position).toBe(position);
    });
  });

  // MathLive took the whole function with its exponent
  describe('at the start of a filled exponent (#1782)', () => {
    it.each([
      ['before ln', '', '\\ln', '5\\ln^{23}'],
      ['before ln behind other content', '3+', '\\ln', '3+5\\ln^{23}'],
      ['before a log', '', '\\log', '5\\log^{23}'],
      // Where MathLive puts it from the exponent of a function with a subscript, as \sin_a^2
      ['at the end of the base of a log', '', '\\log_4', '\\log_{45}^{23}']
    ])('should leave the function as it is and put the caret %s', (_, before, functionLatex, expected) => {
      field.insert(before);
      insertAndType(`${functionLatex}^{\\placeholder{}}`, '2', '3');
      field.executeCommand('moveToPreviousChar');
      field.executeCommand('moveToPreviousChar');
      const value = field.getValue();
      expect(LogScriptDeletion.leaveScriptAtStart(field)).toBe(true);
      expect(field.getValue()).toBe(value);
      field.insert('5');
      expect(field.getValue()).toBe(expected);
    });

    // An empty exponent is EmptyScriptDeletion's; the exponent of sin is MathLive's, which keeps the function
    it.each([
      ['in an empty exponent', () => {
        insertAndType('\\ln^{\\placeholder{}}', '2');
        deleteTakingLog();
      }],
      ['at the start of the exponent of sin', () => {
        insertAndType('\\sin^{\\placeholder{}}', '2');
        field.executeCommand('moveToPreviousChar');
      }]
    ])('should leave the Backspace %s to the other rules', (_, setUp) => {
      setUp();
      const position = field.position;
      expect(LogScriptDeletion.leaveScriptAtStart(field)).toBe(false);
      expect(field.position).toBe(position);
    });
  });

  describe('with all of the base selected (#1768)', () => {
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
      expect(LogScriptDeletion.deleteSelectedBase(field)).toBe(true);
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
      expect(LogScriptDeletion.deleteSelectedBase(field)).toBe(true);
      expect(field.getValue()).toBe('\\log_{\\placeholder{}}\\left(\\placeholder{}\\right)');
    });

    // The cut goes ahead; the box behind the selection keeps MathLive from widening it to the whole log
    it('should put the box in behind a selection to be cut', () => {
      selectBase('2', '3');
      expect(LogScriptDeletion.keepBaseOfCut(field)).toBe(true);
      expect(field.getValue()).toBe('\\log_{23\\placeholder{}}\\left(8\\right)');
      expect(field.getValue(field.selection)).toBe('23');
    });

    it('should put the box in behind a fraction that is all of the base, to be cut', () => {
      field.setValue('\\log_{\\frac{1}{2}}\\left(8\\right)');
      // 1 the start of the base, 6 behind the fraction
      field.selection = { ranges: [[6, 1]] };
      expect(LogScriptDeletion.keepBaseOfCut(field)).toBe(true);
      expect(field.getValue()).toBe('\\log_{\\frac{1}{2}\\placeholder{}}\\left(8\\right)');
      expect(field.getValue(field.selection)).toBe('\\frac{1}{2}');
    });

    it('should leave a cut of part of the base to MathLive', () => {
      selectBase('2', '3');
      field.selection = { ranges: [[3, 2]] };
      expect(LogScriptDeletion.keepBaseOfCut(field)).toBe(false);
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
      expect(LogScriptDeletion.deleteSelectedBase(field)).toBe(false);
      expect(field.getValue()).toBe(value);
    });
  });

  describe('with a word that is all of the base (#1768)', () => {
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
      expect(LogScriptDeletion.deleteWordTakingBase(field, backward)).toBe(true);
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
      expect(LogScriptDeletion.deleteSelectedBase(field)).toBe(true);
      expect(field.getValue()).toBe('\\log_{\\placeholder{}}\\left(8\\right)');
    });

    // The range MathLive gives here starts in the denominator; a box went into it
    it('should leave a selection that starts inside a fraction of the base to MathLive', () => {
      field.setValue(LOG_FRACTION);
      field.selection = { ranges: [[5, 6]] };
      expect(LogScriptDeletion.deleteSelectedBase(field)).toBe(false);
      expect(field.getValue()).toBe(LOG_FRACTION);
    });

    it('should leave Alt+Backspace behind a fraction ending the base to MathLive', () => {
      setLog(LOG_FRACTION, 6);
      expect(LogScriptDeletion.deleteWordTakingBase(field, true)).toBe(false);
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
      expect(LogScriptDeletion.deleteWordTakingBase(field, backward)).toBe(false);
      expect(field.getValue()).toBe(value);
      expect(field.selectionIsCollapsed).toBe(true);
      expect(field.position).toBe(caret);
    });

    it('should leave a word deletion with something selected to MathLive', () => {
      setLog(LOG_23, 3);
      field.selection = { ranges: [[3, 1]] };
      expect(LogScriptDeletion.deleteWordTakingBase(field, true)).toBe(false);
      expect(field.getValue()).toBe(LOG_23);
      expect(field.getValue(field.selection)).toBe('23');
    });
  });
});
