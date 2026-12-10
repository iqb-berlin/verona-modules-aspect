import { MathFieldElement } from 'common/models/elements/math-field';

describe('MathFieldElement', () => {
  const multilineField = (): MathFieldElement => new MathFieldElement({
    id: 'math-field_1',
    type: 'math-field',
    enableModeSwitch: true,
    multiline: true
  });

  it('should switch Mehrzeilig off with the input mode switch (#1826)', () => {
    const element = multilineField();

    element.setProperty('enableModeSwitch', false);

    expect(element.enableModeSwitch).toBe(false);
    expect(element.multiline).toBe(false);
  });

  it('should leave Mehrzeilig as it is when the input mode switch goes on (#1826)', () => {
    const element = multilineField();

    element.setProperty('enableModeSwitch', true);

    expect(element.multiline).toBe(true);
  });
});
