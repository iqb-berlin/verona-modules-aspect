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
     takes the log as with a freshly inserted one; at the start of the base, which also takes the log, with
     what is in the base, as before #1757; after a root or a fraction, which it goes into; in the argument;
     with something selected; in an exponent of log or ln, which MathLive deletes with the log, as before. */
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
    ['in the exponent of a log', () => insertAndType('\\log_5^{\\placeholder{}}', '2')],
    ['in the exponent of ln', () => insertAndType('\\ln^{\\placeholder{}}', '2')],
    ['in a root', () => insertAndType('\\sqrt{\\placeholder{}}', '2')]
  ])('should leave the Backspace %s to MathLive', (_, setUp) => {
    setUp();
    const value = field.getValue();
    expect(LogScriptDeletion.deleteCharacterTakingLog(field)).toBe(false);
    expect(field.getValue()).toBe(value);
  });
});
