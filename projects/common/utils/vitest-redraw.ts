import { ChangeDetectorRef } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

/**
 * Draws a component anew after the test itself has written to one of its fields.
 *
 * An OnPush component is only drawn when it is marked, and nothing marks it when a test sets a field:
 * `fixture.detectChanges()` alone would pass it over. An input is set with `setInput` instead, which
 * marks. Where the component changes its own field -- after a dialog or a file has answered -- use
 * plain `detectChanges()`: this helper would hide that the component forgot to mark itself.
 */
export const redraw = (fixture: ComponentFixture<unknown>): void => {
  fixture.componentRef.injector.get(ChangeDetectorRef).markForCheck();
  fixture.detectChanges();
};
