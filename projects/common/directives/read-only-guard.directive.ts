import {
  Directive, ElementRef, Input, NgZone, OnDestroy
} from '@angular/core';

/** The kind of control a guard stands over: each changes its value with keys of its own. */
export type GuardedControl = 'radio' | 'checkbox' | 'select';

/**
 * Keys with which each control changes its value; a select also takes any single character, for its
 * type-ahead. Everything else passes, so that a key the control does not use still scrolls the page:
 * the arrows at a checkbox, Home, End, PageUp and PageDown at an option field.
 */
const VALUE_KEYS: Record<GuardedControl, readonly string[]> = {
  radio: [' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
  checkbox: [' '],
  select: [' ', 'Enter', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown']
};

/**
 * Keeps a read-only element from changing its value by mouse, touch or keyboard. The element stays
 * focusable, so that a screen reader can still read the answer out; keys the control does not use for
 * its value pass, among them Tab, and so does anything pressed with Ctrl or Cmd.
 *
 * Angular Material changes the value at the target itself: a radio group follows the browser's own
 * arrow-key navigation through the input's `change` event, a checkbox toggles in a click handler on its
 * input before the click reaches `mat-checkbox`, and a select opens and moves on its own `keydown`.
 * `pointer-events: none` on the options, or a handler on the element, left the keyboard open or came
 * too late (#1797, #1798, #1799). This directive goes on an ancestor and listens in the capture phase,
 * which reaches it before any of those, and stops the event there.
 */
@Directive({
  selector: '[readOnlyGuard]',
  standalone: false
})
export class ReadOnlyGuardDirective implements OnDestroy {
  @Input() readOnlyGuard = false;
  @Input({ required: true }) readOnlyGuardControl!: GuardedControl;

  private readonly onClick = (event: Event): void => {
    if (!this.readOnlyGuard) return;
    event.preventDefault();
    event.stopPropagation();
  };

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (!this.readOnlyGuard || !event.key || event.ctrlKey || event.metaKey) return;
    const typeAhead = this.readOnlyGuardControl === 'select' && event.key.length === 1;
    if (typeAhead || VALUE_KEYS[this.readOnlyGuardControl].includes(event.key)) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  constructor(private elementRef: ElementRef<HTMLElement>, ngZone: NgZone) {
    // Nothing here changes what Angular renders, so no change detection is needed for each event.
    ngZone.runOutsideAngular(() => {
      this.elementRef.nativeElement.addEventListener('click', this.onClick, true);
      this.elementRef.nativeElement.addEventListener('keydown', this.onKeydown, true);
    });
  }

  ngOnDestroy(): void {
    this.elementRef.nativeElement.removeEventListener('click', this.onClick, true);
    this.elementRef.nativeElement.removeEventListener('keydown', this.onKeydown, true);
  }
}
