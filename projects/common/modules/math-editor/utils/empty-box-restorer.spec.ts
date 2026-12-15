import { MathfieldElement } from 'mathlive';
import { EmptyBoxRestorer } from './empty-box-restorer';

/* MathLive builds its model when the field joins the page. Each test inserts a structure with one box
   selected, types into the box and deletes, as a user does on the keyboard; a deletion counts the boxes
   before it and then asks for the box, as `MathInputComponent` does. */
describe('EmptyBoxRestorer (#760)', () => {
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

  const deleteBackward = (): void => {
    const boxesBefore = EmptyBoxRestorer.countBoxes(field);
    field.executeCommand('deleteBackward');
    EmptyBoxRestorer.restore(field, boxesBefore);
  };

  it('should put the box back into an emptied root', () => {
    insertAndType('\\sqrt{\\placeholder{}}', '2');
    deleteBackward();
    expect(field.getValue()).toBe('\\sqrt{\\placeholder{}}');
  });

  it('should leave the box selected, so that the next character replaces it', () => {
    insertAndType('\\sqrt{\\placeholder{}}', '2');
    deleteBackward();
    field.insert('3');
    expect(field.getValue()).toBe('\\sqrt3');
  });

  it('should let the next deletion remove the root, as with a freshly inserted one', () => {
    insertAndType('\\sqrt{\\placeholder{}}', '2');
    deleteBackward();
    deleteBackward();
    expect(field.getValue()).toBe('');
  });

  /* MathLive deletes the box of a root with an index alone. Put back, it came back on every deletion, and
     the root could not be deleted at all. */
  it('should not put the box back where the deletion removed the box itself', () => {
    insertAndType('\\sqrt[3]{\\placeholder{}}', '5');
    deleteBackward();
    expect(field.getValue()).toBe('\\sqrt[3]{\\placeholder{}}');
    deleteBackward();
    expect(field.getValue()).toBe('\\sqrt[3]{}');
    deleteBackward();
    expect(field.getValue()).toBe('');
  });

  // MathLive takes an emptied index out of the root, which is then a square root
  it('should leave an emptied index of a root to MathLive', () => {
    insertAndType('\\sqrt[\\placeholder{}]{5}', '3');
    deleteBackward();
    expect(field.getValue()).toBe('\\sqrt5');
  });

  it('should put the box back into an emptied numerator', () => {
    insertAndType('\\frac{\\placeholder{}}{4}', '1');
    deleteBackward();
    expect(field.getValue()).toBe('\\frac{\\placeholder{}}{4}');
  });

  // Without its box, an emptied numerator stayed in place however often it was deleted
  it('should let the next deletion remove the fraction of an emptied numerator', () => {
    insertAndType('\\frac{\\placeholder{}}{4}', '1');
    deleteBackward();
    deleteBackward();
    expect(field.getValue()).toBe('4');
  });

  it('should put the box back into an emptied denominator', () => {
    insertAndType('\\frac{3}{\\placeholder{}}', '4');
    deleteBackward();
    expect(field.getValue()).toBe('\\frac{3}{\\placeholder{}}');
  });

  /* Without the box, overline, underline and vector arrows stayed however often they were deleted, and of
     |x| and the bracket of exp() a single bar or bracket stayed. Of a freshly inserted exp(), the deletion
     of the box leaves exp. */
  it.each([
    ['overline', '\\overline{\\placeholder{}}', ''],
    ['underline', '\\underline{\\placeholder{}}', ''],
    ['vector arrow to the right', '\\overrightarrow{\\placeholder{}}', ''],
    ['vector arrow to the left', '\\overleftarrow{\\placeholder{}}', ''],
    ['|x|', '\\left\\vert\\placeholder{}\\right\\vert', ''],
    ['bracket of exp()', '\\exp\\left(\\placeholder{}\\right)', '\\exp'],
    ['bracket of log with a base', '\\log_2\\left(\\placeholder{}\\right)', '\\log_2']
  ])('should give an emptied %s its box back, then delete it as a fresh one (#1715)', (_, structure, afterNext) => {
    insertAndType(structure, 'x');
    deleteBackward();
    expect(field.getValue()).toBe(structure);
    deleteBackward();
    expect(field.getValue()).toBe(afterNext);
  });

  /* Backspace in the base of a log reaches the restorer as Delete from before the character, see
     `LogScriptDeletion`. */
  it('should put the box back into an emptied base of a log (#1757)', () => {
    insertAndType('\\log_{\\placeholder{}}\\left(\\placeholder{}\\right)', '2');
    field.executeCommand('moveToPreviousChar');
    const boxesBefore = EmptyBoxRestorer.countBoxes(field);
    field.executeCommand('deleteForward');
    EmptyBoxRestorer.restore(field, boxesBefore);
    expect(field.getValue()).toBe('\\log_{\\placeholder{}}\\left(\\placeholder{}\\right)');
  });

  /* MathLive makes brackets typed on a physical keyboard `\left…\right` brackets as well, like those of the
     keys. They stay as MathLive leaves them, as before #1715. Emptied from inside, as here, the next deletion
     leaves a single closing bracket, which stays. */
  it.each([
    ['a bracket', '', '(x)', '\\left(\\right)'],
    ['a bar', '', '|x|', '\\left|\\right|']
  ])('should leave %s typed on a keyboard without a box (#1715)', (_, before, typed, emptied) => {
    if (before) field.insert(before);
    [...typed].forEach(character => field.executeCommand(['typedText', character, { simulateKeystroke: true }]));
    field.executeCommand('moveToPreviousChar');
    deleteBackward();
    expect(field.getValue()).toBe(emptied);
  });

  /* A bracket right after log counts as the key's, also typed after a plain log: once base and exponent are
     deleted, the bracket of the key cannot be told from it (#1800) */
  it('should give a bracket typed after a plain log its box back (#1800)', () => {
    field.insert('\\log');
    [...'(x)'].forEach(character => field.executeCommand(['typedText', character, { simulateKeystroke: true }]));
    field.executeCommand('moveToPreviousChar');
    deleteBackward();
    expect(field.getValue()).toBe('\\log\\left(\\placeholder{}\\right)');
  });

  /* Backspace after |x| takes its right bar first. Emptied, a half bracket gets no box; MathLive deletes it on
     the next deletion, as it does any bracket that lost its right side. */
  it('should give a bracket of a key that lost a side no box (#1715)', () => {
    insertAndType('\\left\\vert\\placeholder{}\\right\\vert', '2');
    field.executeCommand('moveToNextChar');
    deleteBackward();
    deleteBackward();
    expect(field.getValue()).toBe('\\left\\vert\\right.');
    deleteBackward();
    expect(field.getValue()).toBe('');
  });

  // An emptied exponent goes away on the next deletion; a box would keep it
  it('should leave an emptied exponent as it is', () => {
    insertAndType('3^{\\placeholder{}}', '2');
    field.executeCommand('deleteBackward');
    const emptied = field.getValue();
    EmptyBoxRestorer.restore(field, 0);
    expect(field.getValue()).toBe(emptied);
  });

  it('should leave a root that still holds a character as it is', () => {
    insertAndType('\\sqrt{\\placeholder{}}', '2', '5');
    deleteBackward();
    expect(field.getValue()).toBe('\\sqrt2');
  });

  it('should leave a deletion outside of a structure as it is', () => {
    field.insert('ab');
    deleteBackward();
    expect(field.getValue()).toBe('a');
  });

  it('should leave a field alone that MathLive has not built', () => {
    const detached = new MathfieldElement();
    expect(() => EmptyBoxRestorer.restore(detached, 0)).not.toThrow();
    expect(detached.getValue()).toBe('');
  });
});
