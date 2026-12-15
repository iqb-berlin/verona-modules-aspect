import { MathfieldElement } from 'mathlive';
import { EmptyScriptDeletion } from './empty-script-deletion';

/* MathLive builds its model when the field joins the page. Asked here outside a Backspace, the class
   deletes as it does inside one. Undo after the deletion, which belongs to the Backspace it replaces, is
   tested where the Backspace is cancelled, in `MathInputComponent`. */
describe('EmptyScriptDeletion (#1782)', () => {
  let field: MathfieldElement;

  beforeEach(() => {
    field = new MathfieldElement();
    document.body.appendChild(field);
  });

  afterEach(() => {
    field.remove();
  });

  /** `structure` with its box filled by a 2, which is then deleted as Delete does, leaving the caret in the
      emptied part: MathLive's Backspace would take ln and log whole. */
  const emptyScriptOf = (structure: string): void => {
    field.insert(structure, { selectionMode: 'placeholder' });
    field.insert('2');
    field.executeCommand('moveToPreviousChar');
    field.executeCommand('deleteForward');
  };

  /* MathLive put the caret before the last atom of the field, here the 7, for every function; for ln and
     log it took the whole function */
  it.each([
    ['exponent of sin', '\\sin^{\\placeholder{}}', '\\sin'],
    ['exponent of ln', '\\ln^{\\placeholder{}}', '\\ln'],
    ['exponent of log', '\\log^{\\placeholder{}}', '\\log'],
    ['limit of lim', '\\lim_{\\placeholder{}}', '\\lim']
  ])('should take out the empty %s and leave the caret behind the function', (_, structure, functionLatex) => {
    emptyScriptOf(`${structure}+7`);
    expect(EmptyScriptDeletion.removeEmptyScript(field)).toBe(true);
    expect(field.getValue()).toBe(`${functionLatex}+7`);
    field.insert('5');
    expect(field.getValue()).toBe(`${functionLatex}5+7`);
  });

  // Typed with _ or stored so: without its box, the base is no box MathLive deletes with the log (#1715)
  it('should take out a base of log that is empty without its box, and keep the log', () => {
    field.setValue('\\log_{}\\left(8\\right)');
    // 0 is the start of the field, 1 the start of the empty base
    field.position = 1;
    expect(EmptyScriptDeletion.removeEmptyScript(field)).toBe(true);
    expect(field.getValue()).toBe('\\log\\left(8\\right)');
  });

  /* With the other script left, the caret goes where MathLive's Backspace puts it for sin: from an exponent to
     the end of the index or base, from an index or base before the function. Delete would put it behind the
     function, over the other script */
  it.each([
    ['exponent of a log, to the end of its base', '\\log_{a}^{}+7', 3, '\\log_{a}+7', '\\log_{a5}+7'],
    ['exponent of sin, to the end of its index', '\\sin_{a}^{}+7', 3, '\\sin_{a}+7', '\\sin_{a5}+7'],
    ['base of a log without its box, before the log', '\\log_{}^{23}\\left(8\\right)', 1,
      '\\log^{23}\\left(8\\right)', '5\\log^{23}\\left(8\\right)'],
    ['index of sin, before sin', '\\sin_{}^{2}+7', 1, '\\sin^2+7', '5\\sin^2+7']
  ])('should take out the empty %s', (_, value, position, emptied, typed) => {
    field.setValue(value);
    // 0 is the start of the field, 1 the start of the index or base, the exponent follows it
    field.position = position;
    expect(EmptyScriptDeletion.removeEmptyScript(field)).toBe(true);
    expect(field.getValue()).toBe(emptied);
    field.insert('5');
    expect(field.getValue()).toBe(typed);
  });

  /* The integral is no function in MathLive's model, but goes wrong in the same way: once its last limit was
     deleted, the caret went before the last atom of the field (#1794). With the other limit left, the caret
     goes where MathLive's Backspace put it */
  it.each([
    ['last limit of an integral, the lower one', '\\int_{}+7', 1, '\\int+7', '\\int5+7'],
    ['last limit of an integral, the upper one', '\\int^{}+7', 1, '\\int+7', '\\int5+7'],
    ['upper limit of an integral, to the end of the lower one', '\\int_{a}^{}+7', 3, '\\int_{a}+7',
      '\\int_{a5}+7'],
    ['lower limit of an integral, before the integral', '\\int_{}^{b}+7', 1, '\\int^{b}+7', '5\\int^{b}+7']
  ])('should take out the empty %s (#1794)', (_, value, position, emptied, typed) => {
    field.setValue(value);
    field.position = position;
    expect(EmptyScriptDeletion.removeEmptyScript(field)).toBe(true);
    expect(field.getValue()).toBe(emptied);
    field.insert('5');
    expect(field.getValue()).toBe(typed);
  });

  /* A box is deleted as the box of any part; a filled exponent and one of x are MathLive's, which keeps the
     function and puts the caret right */
  it.each([
    ['on the box of an exponent', () => field.insert('\\sin^{\\placeholder{}}', { selectionMode: 'placeholder' })],
    ['at the start of a filled exponent', () => {
      field.insert('\\sin^{\\placeholder{}}', { selectionMode: 'placeholder' });
      field.insert('2');
      field.executeCommand('moveToPreviousChar');
    }],
    ['in the empty exponent of x', () => emptyScriptOf('x^{\\placeholder{}}')],
    ['in an empty numerator', () => emptyScriptOf('\\frac{\\placeholder{}}{3}')],
    ['behind the function', () => {
      emptyScriptOf('\\sin^{\\placeholder{}}');
      field.executeCommand('moveToNextChar');
    }],
    ['with something selected', () => {
      emptyScriptOf('\\sin^{\\placeholder{}}+7');
      field.executeCommand('extendSelectionForward');
    }]
  ])('should leave the Backspace %s to MathLive', (_, setUp) => {
    setUp();
    const value = field.getValue();
    const position = field.position;
    expect(EmptyScriptDeletion.removeEmptyScript(field)).toBe(false);
    expect(field.getValue()).toBe(value);
    expect(field.position).toBe(position);
  });
});

/* The base of a log from its key is a box. MathLive deletes it with the whole log, as on a freshly inserted
   one (#1715); with an exponent that has content, only the base goes, and the caret before the log (#1800). */
describe('EmptyScriptDeletion, box of the base of a log (#1800)', () => {
  let field: MathfieldElement;

  beforeEach(() => {
    field = new MathfieldElement();
    document.body.appendChild(field);
  });

  afterEach(() => {
    field.remove();
  });

  // 0 is the start of the field, 1 the start of the base, 2 behind its box
  const behindBox = (value: string): void => {
    field.setValue(value);
    field.position = 2;
  };

  const boxSelected = (value: string): void => {
    field.setValue(value);
    field.selection = { ranges: [[1, 2]] };
  };

  it.each([
    ['Backspace behind the box', behindBox, true],
    ['Backspace with the box selected', boxSelected, true],
    ['Delete with the box selected', boxSelected, false],
    ['Delete before the box', (value: string) => {
      field.setValue(value);
      field.position = 1;
    }, false]
  ])('should take the base out of a log with a filled exponent on %s', (_, setUp, backward) => {
    setUp('\\log_{\\placeholder{}}^{23}\\left(8\\right)');
    expect(EmptyScriptDeletion.removeBoxedBase(field, backward)).toBe(true);
    expect(field.getValue()).toBe('\\log^{23}\\left(8\\right)');
    field.insert('5');
    expect(field.getValue()).toBe('5\\log^{23}\\left(8\\right)');
  });

  it.each([
    ['without an exponent', '\\log_{\\placeholder{}}\\left(8\\right)', behindBox, true],
    ['with an empty exponent', '\\log_{\\placeholder{}}^{}\\left(8\\right)', behindBox, true],
    ['with a box as its exponent', '\\log_{\\placeholder{}}^{\\placeholder{}}\\left(8\\right)', behindBox, true],
    ['with the base filled', '\\log_{2}^{23}\\left(8\\right)', behindBox, true],
    ['on Delete behind the box', '\\log_{\\placeholder{}}^{23}\\left(8\\right)', behindBox, false],
    ['on Backspace before the box', '\\log_{\\placeholder{}}^{23}\\left(8\\right)', (value: string) => {
      field.setValue(value);
      field.position = 1;
    }, true],
    ['with the box of an exponent selected', '\\log_{2}^{\\placeholder{}}\\left(8\\right)', (value: string) => {
      field.setValue(value);
      field.selection = { ranges: [[3, 4]] };
    }, true]
  ])('should leave the deletion to MathLive %s', (_, value, setUp, backward) => {
    setUp(value);
    const selection = field.selection;
    expect(EmptyScriptDeletion.removeBoxedBase(field, backward)).toBe(false);
    expect(field.getValue()).toBe(value);
    expect(field.selection).toEqual(selection);
  });

  // A cut goes ahead, to make its copy: it leaves the base empty without its box, which is then taken out
  it.each([
    ['the box selected', '\\log_{\\placeholder{}}^{23}\\left(8\\right)', 1, true],
    ['a caret behind the box', '\\log_{\\placeholder{}}^{23}\\left(8\\right)', 2, false],
    ['the box of a log without an exponent', '\\log_{\\placeholder{}}\\left(8\\right)', 1, false]
  ])('should tell a cut with %s', (_, value, start, selected) => {
    field.setValue(value);
    field.selection = { ranges: [[start, 2]] };
    expect(EmptyScriptDeletion.boxOfBaseIsSelected(field)).toBe(selected);
  });

  it('should take out the base a cut left empty, and leave the caret before the log', () => {
    field.setValue('\\log_{}^{23}\\left(8\\right)');
    // 1 the start of the empty base
    field.position = 1;
    EmptyScriptDeletion.removeBaseLeftByCut(field);
    expect(field.getValue()).toBe('\\log^{23}\\left(8\\right)');
    field.insert('5');
    expect(field.getValue()).toBe('5\\log^{23}\\left(8\\right)');
  });

  it.each([
    ['with an empty exponent', '\\log_{}^{}\\left(8\\right)', 1],
    ['with the caret elsewhere', '\\log_{}^{23}\\left(8\\right)', 0]
  ])('should leave a cut log alone %s', (_, value, caret) => {
    field.setValue(value);
    field.position = caret;
    EmptyScriptDeletion.removeBaseLeftByCut(field);
    expect(field.getValue()).toBe(value);
  });
});
