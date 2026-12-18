import { Directive, forwardRef } from '@angular/core';
import {
  AbstractControl, NG_VALIDATORS, ValidationErrors, Validator
} from '@angular/forms';

/**
 * Refuses a fraction in a box whose value counts something or names a place in a grid (#1958, #1967).
 *
 * A number input takes `2.5` as readily as `2`, and neither `min` nor `max` says anything against it. Where the
 * property is a count, the fraction goes wrong further on: the periodic table reads its maximum with `parseInt`, so
 * 0.5 meant "look only" while the editor announced a variable with a value (#1958); a grid count of 2.5 handed
 * `Array()` a fraction and threw; a grid position of 2.5 is CSS the browser discards (#1967).
 *
 * Opted into per field with `aspectWholeNumber`, next to `min` and `max`, because what a box counts is the field's
 * business: a width or a step may well be 2.5. A validator rather than a check in `NumberFieldDirective`, so that
 * the red border, the reason under the box and the refusal on leaving it all read the same answer - and a directive
 * of its own for the reason `NumberFieldBadInputDirective` gives.
 */
@Directive({
  selector: 'input[type=number][ngModel][aspectNumberField][aspectWholeNumber]',
  standalone: false,
  providers: [{
    provide: NG_VALIDATORS,
    useExisting: forwardRef(() => NumberFieldWholeNumberDirective),
    multi: true
  }]
})
export class NumberFieldWholeNumberDirective implements Validator {
  /**
   * An empty box is `required`'s to answer for; text the browser could not read arrives as null as well, and a
   * property the model does not hold as undefined.
   */
  // eslint-disable-next-line class-methods-use-this
  validate(control: AbstractControl): ValidationErrors | null {
    const value = control.value as number | null | undefined;
    return value !== null && value !== undefined && !Number.isInteger(value) ? { wholeNumber: true } : null;
  }
}
