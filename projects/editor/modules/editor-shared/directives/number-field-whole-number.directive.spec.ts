import { FormControl } from '@angular/forms';
import { NumberFieldWholeNumberDirective } from './number-field-whole-number.directive';

/**
 * The contract only: what the validator answers for a value. That a refused fraction is put back and named under the
 * box is in the directive spec next door, under "saying why".
 */
describe('NumberFieldWholeNumberDirective', () => {
  const validate = (value: number | null) => new NumberFieldWholeNumberDirective().validate(new FormControl(value));

  it('should refuse a fraction (#1958)', () => {
    expect(validate(0.5)).toEqual({ wholeNumber: true });
  });

  it('should take a whole number, a negative one as well', () => {
    expect(validate(3)).toBeNull();
    expect(validate(-2)).toBeNull();
  });

  it('should leave an empty box to required', () => {
    expect(validate(null)).toBeNull();
  });
});
