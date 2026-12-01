import { MathfieldElement } from 'mathlive';
import { EmptyKeyBracketRemover } from './empty-key-bracket-remover';

/* MathLive builds its model when the field joins the page. A deletion asks before it whether the caret is in
   an empty key bracket and removes it after it, as `MathInputComponent` does. */
describe('EmptyKeyBracketRemover (#1715)', () => {
  let field: MathfieldElement;

  beforeEach(() => {
    field = new MathfieldElement();
    document.body.appendChild(field);
  });

  afterEach(() => {
    field.remove();
  });

  const deleteOne = (direction: 'backward' | 'forward' = 'backward'): void => {
    const bracket = EmptyKeyBracketRemover.emptyKeyBracketAt(field);
    field.executeCommand(direction === 'forward' ? 'deleteForward' : 'deleteBackward');
    if (bracket) EmptyKeyBracketRemover.remove(field, bracket, direction === 'forward');
  };

  /* The key, a character, ←, Backspace: the left side goes first. Deleting the character then leaves the
     right side, which further deletions inside it never took. Left is a bar of |x|, and of exp() a bracket,
     told as the key's by what comes before it. */
  it.each([
    ['|x|', '\\left\\vert\\placeholder{}\\right\\vert', '\\left.\\right\\vert', ''],
    ['bracket of exp()', '\\exp\\left(\\placeholder{}\\right)', '\\exp\\left.\\right)', '\\exp']
  ])('should delete the side left of an emptied %s on the next deletion', (_, structure, emptied, deleted) => {
    field.insert(structure, { selectionMode: 'placeholder' });
    field.insert('2');
    field.executeCommand('moveToPreviousChar');
    deleteOne();
    field.executeCommand('moveToNextChar');
    deleteOne();
    expect(field.getValue()).toBe(emptied);
    deleteOne();
    expect(field.getValue()).toBe(deleted);
  });

  it('should put the caret where the bracket was', () => {
    field.setValue('a\\left\\vert\\right\\vert b');
    field.position = 2;
    deleteOne();
    field.insert('c');
    expect(field.getValue()).toBe('acb');
  });

  // Delete takes the right side; repeated from the side it took, the deletion has to go forward as well
  it('should delete an empty key bracket on Delete', () => {
    field.setValue('a\\left\\vert\\right\\vert b');
    field.position = 2;
    deleteOne('forward');
    expect(field.getValue()).toBe('ab');
  });

  /* Delete in an inner |x| that lost its left bar: MathLive deletes it as a whole itself, and the caret is in
     the outer |x|, empty now. That one was not empty before the deletion and keeps its bars. */
  it('should leave the bracket around one that MathLive deleted itself', () => {
    field.insert('\\left\\vert\\placeholder{}\\right\\vert', { selectionMode: 'placeholder' });
    field.insert('\\left\\vert\\placeholder{}\\right\\vert', { selectionMode: 'placeholder' });
    field.insert('2');
    field.executeCommand('moveToPreviousChar');
    deleteOne();
    field.executeCommand('moveToNextChar');
    deleteOne();
    expect(field.getValue()).toBe('\\left\\vert\\left.\\right\\vert\\right\\vert');
    deleteOne('forward');
    expect(field.getValue()).toBe('\\left\\vert\\right\\vert');
  });

  // Typed, a bar is `|`, not the `\vert` of the key; it stays as MathLive leaves it, as before #1715
  it('should leave a bar typed on a keyboard as MathLive leaves it', () => {
    [...'|x|'].forEach(character => field.executeCommand(['typedText', character, { simulateKeystroke: true }]));
    field.executeCommand('moveToPreviousChar');
    deleteOne();
    deleteOne();
    expect(field.getValue()).toBe('\\left.\\right|');
  });
});
