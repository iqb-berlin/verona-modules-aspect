import { Directive, InjectionToken } from '@angular/core';

/**
 * Whether the element stands in a dynamically positioned section. Only there does a maximum height limit
 * the text inputs (#1753): in a static section the element's box decides, and the editor neither shows nor
 * applies a maximum height left over from a dynamic layout. Asked by the elements, provided by the frame
 * around them through `DynamicallyPositionedDirective` -- in the player, in the print and in the editor --
 * since an element does not know which section it stands in.
 */
export const DYNAMIC_POSITIONING = new InjectionToken<boolean>('DYNAMIC_POSITIONING', { factory: () => false });

/** Marks the frame of an element in a dynamically positioned section, see `DYNAMIC_POSITIONING`. */
@Directive({
  selector: '[dynamicallyPositioned]',
  providers: [{ provide: DYNAMIC_POSITIONING, useValue: true }],
  standalone: false
})
export class DynamicallyPositionedDirective {}
