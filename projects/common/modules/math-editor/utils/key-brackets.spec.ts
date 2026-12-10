import { MathfieldElement } from 'mathlive';
import { KeyBrackets } from './key-brackets';
import { MathliveModel, ModelAtom } from './mathlive-model';

/* Each value is set as the keys insert it, or as MathLive makes a bracket typed on a keyboard; the bracket
   is the last atom of the field. */
describe('KeyBrackets (#1715)', () => {
  let field: MathfieldElement;

  beforeEach(() => {
    field = new MathfieldElement();
    document.body.appendChild(field);
  });

  afterEach(() => {
    field.remove();
  });

  const lastBracket = (value: string): ModelAtom => {
    field.setValue(value);
    field.position = field.lastOffset;
    const model = MathliveModel.of(field);
    const bracket = model?.at(model.position);
    if (bracket?.type !== 'leftright') throw new Error(`no bracket at the end of ${value}`);
    return bracket;
  };

  it.each([
    ['the bars of |x|', '\\left\\vert 2\\right\\vert', true],
    ['a bar typed on a keyboard', '\\left|2\\right|', false],
    ['the bracket of exp()', '\\exp\\left(2\\right)', true],
    ['the bracket of log with a base', '\\log_3\\left(2\\right)', true],
    // Left so once base and exponent are deleted, and typed so after a plain log: the same value (#1800)
    ['the bracket of log without base or exponent', '\\log\\left(2\\right)', true],
    ['a bracket typed after other letters', 'exp\\left(2\\right)', false]
  ])('should tell %s', (_, value, isKeys) => {
    const bracket = lastBracket(value);
    expect(KeyBrackets.isKeyDelimiter(bracket, bracket.leftDelim)).toBe(isKeys);
    expect(KeyBrackets.isKeyDelimiter(bracket, bracket.rightDelim)).toBe(isKeys);
  });

  // A side that is gone (`.`) is no side of a key; the other one still tells
  it('should not count a side that is gone', () => {
    const bracket = lastBracket('\\exp\\left.2\\right)');
    expect(KeyBrackets.isKeyDelimiter(bracket, bracket.leftDelim)).toBe(false);
    expect(KeyBrackets.isKeyDelimiter(bracket, bracket.rightDelim)).toBe(true);
  });
});
