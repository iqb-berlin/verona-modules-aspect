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

  // MathLive took the whole ln with any character of its index, and at the start of a filled index
  describe('in the index of ln (#1795)', () => {
    it('should delete only the character before the caret in the index of ln', () => {
      insertAndType('\\ln_{\\placeholder{}}', '2', '3');
      deleteTakingLog();
      expect(field.getValue()).toBe('\\ln_2');
      field.insert('5');
      expect(field.getValue()).toBe('\\ln_{25}');
    });

    // The empty index goes with the next Backspace, see EmptyScriptDeletion
    it('should leave ln with an empty index when the last character goes', () => {
      insertAndType('\\ln_{\\placeholder{}}', '2');
      deleteTakingLog();
      expect(field.getValue()).toBe('\\ln_{}');
    });

    it('should leave ln as it is and put the caret before it from the start of its filled index', () => {
      field.setValue('\\ln_{23}');
      // 0 is the start of the field, 1 the start of the index
      field.position = 1;
      expect(LogScriptDeletion.leaveScriptAtStart(field)).toBe(true);
      expect(field.getValue()).toBe('\\ln_{23}');
      field.insert('5');
      expect(field.getValue()).toBe('5\\ln_{23}');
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

    // As with a freshly inserted log; with something selected, see SelectedScriptDeletion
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
});
