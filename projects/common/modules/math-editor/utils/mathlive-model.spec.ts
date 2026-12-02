import { MathfieldElement } from 'mathlive';
import { MathliveModel } from './mathlive-model';

describe('MathliveModel', () => {
  let field: MathfieldElement;

  beforeEach(() => {
    field = new MathfieldElement();
  });

  afterEach(() => {
    field.remove();
  });

  it('should reach the model of a field on the page, with the caret\'s offset', () => {
    document.body.appendChild(field);
    field.setValue('ab');
    field.position = 1;
    const model = MathliveModel.of(field);
    expect(model?.position).toBe(1);
    expect(model?.at(1)?.parent?.type).toBe('root');
  });

  // The repairs of a deletion do nothing then, rather than fail
  it('should give no model for a field MathLive has not built', () => {
    expect(MathliveModel.of(field)).toBeUndefined();
  });

  // As after an update of MathLive that renamed a method the repairs call
  it('should give no model where a method read here is missing', () => {
    const withoutOffsetOf = { _mathfield: { model: { position: 0, at: () => undefined } } };
    expect(MathliveModel.of(withoutOffsetOf as unknown as MathfieldElement)).toBeUndefined();
  });

  it('should reach the internals of a field on the page', () => {
    document.body.appendChild(field);
    expect(MathliveModel.internalsOf(field)).toBeDefined();
  });

  // The log deletion then deletes without them, rather than fail (#1757)
  it('should give no internals where a method used is missing', () => {
    const withoutSelection = { _mathfield: { stopRecording: () => {}, startRecording: () => {} } };
    expect(MathliveModel.internalsOf(withoutSelection as unknown as MathfieldElement)).toBeUndefined();
  });
});
