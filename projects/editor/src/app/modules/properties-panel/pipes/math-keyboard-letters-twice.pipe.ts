import { Pipe, PipeTransform } from '@angular/core';
import { MathKeyboardPreset, TEXT_MATH_KEYBOARD_PRESETS } from 'common/models/input-element-interfaces';

/**
 * Whether more than one layout of letters is selected, the Latin and the German ones (#1691). Both are
 * tabs named „abc“ in the Formelfeld and the Formelbereich alike, whether the input mode can be switched
 * or not, so the editor warns; it does not stop the author.
 *
 * A selection whose fields disagree on the presets (`null`) gets no warning, as in
 * `MathKeyboardPresetsIncompletePipe`.
 */
@Pipe({
  name: 'mathKeyboardLettersTwice',
  standalone: false
})
export class MathKeyboardLettersTwicePipe implements PipeTransform {
  transform(presets: MathKeyboardPreset[] | null | undefined): boolean {
    if (!presets) return false;
    return presets.filter(preset => TEXT_MATH_KEYBOARD_PRESETS.includes(preset)).length > 1;
  }
}
