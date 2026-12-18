import { FormControl } from '@angular/forms';
import { NumberFieldWholeNumberDirective } from './number-field-whole-number.directive';

/**
 * The contract only: what the validator answers for a value. That a refused fraction is put back and named under the
 * box is in the directive spec next door, under "saying why".
 */
describe('NumberFieldWholeNumberDirective', () => {
  /* Set as ngModel sets it: the constructor would turn undefined into null. */
  const validate = (value: number | null | undefined) => {
    const control = new FormControl<number | null | undefined>(null);
    control.setValue(value);
    return new NumberFieldWholeNumberDirective().validate(control);
  };

  it('should refuse a fraction (#1958)', () => {
    expect(validate(0.5)).toEqual({ wholeNumber: true });
  });

  it('should take a whole number, a negative one as well', () => {
    expect(validate(3)).toBeNull();
    expect(validate(-2)).toBeNull();
  });

  it('should leave an empty box and a missing value to required', () => {
    expect(validate(null)).toBeNull();
    expect(validate(undefined)).toBeNull();
  });
});
