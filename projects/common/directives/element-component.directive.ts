import {
  AfterContentChecked, ChangeDetectorRef,
  Directive, ElementRef, inject, InjectionToken
} from '@angular/core';
import { UIElement } from 'common/models/elements/element';

import { AspectError } from 'common/classes/aspect-error';

/**
 * Where the elements stand, for an application that knows it. The player provides `'player'` in its `AppModule`:
 * a page of the player that is not open yet stands outside the document, where an element cannot find the unit
 * around it, and no element of an `OnPush` page is checked again when the page opens (#1903). Without the token
 * -- in the editor -- an element finds out from the page around it.
 */
export const ELEMENT_PROJECT = new InjectionToken<'player' | 'editor'>('ELEMENT_PROJECT');

@Directive()
export abstract class ElementComponent implements AfterContentChecked {
  abstract elementModel: UIElement;
  project!: 'player' | 'editor';
  protected readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly givenProject = inject(ELEMENT_PROJECT, { optional: true });

  /**
   * Whether an element drawn by this component begins with a line of text at its top edge.
   *
   * The player aligns the number of a section numbered on the left with the first baseline of its content
   * (#1618). Where this says no, the element gets an invisible first line in the number's font
   * (`.starts-without-text` in the player's styles.scss), and the number stands at its top edge. Otherwise
   * the browser takes the element's own first baseline -- for a picture the bottom edge (#1021).
   *
   * No is the default, and a component says yes only where it was measured: with the number aligned at the
   * baseline, it lands within a pixel of the element's first line of text and did not before. A wrong no
   * costs nothing, the number stays at the top edge; a wrong yes moves it to whatever stands at the top.
   * So whoever changes what a component draws first checks its answer here, and a new component keeps no.
   * Text area, dropdown and checkbox failed that measurement: their baseline lies below the label, at the
   * end of the field, or in the middle of the row.
   *
   * Asked of the class, not of an instance: the frame around an element, which carries the invisible line,
   * has its model and type, while the component is created inside it.
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  static startsWithText(element: UIElement): boolean {
    return false;
  }

  constructor(public elementRef: ElementRef) {
    if (this.givenProject) this.project = this.givenProject;
  }

  get domElement(): Element {
    return this.elementRef.nativeElement;
  }

  ngAfterContentChecked(): void {
    if (this.givenProject) return;
    const project = this.elementRef.nativeElement.closest('aspect-unit') ? 'player' : 'editor';
    if (project === this.project) return;
    this.project = project;
    /* A page of the player that is not open yet stands outside the document, and its elements take themselves for
       elements of the editor. Once it opens, a compound element has to pass that on to its children (#1903). */
    this.markForCheck();
  }

  /**
   * Has the element drawn again. Whoever writes to the model in place, or to a field of the component from
   * outside, has to say so: the components are `OnPush`, and the model stays the same object (#1903).
   *
   * A component that hands an object of the model on to a part of its own overrides this and tells the part.
   */
  markForCheck(): void {
    this.changeDetectorRef.markForCheck();
  }

  throwError(code: string, message: string) {
    throw new AspectError(code, message, this.elementModel.id);
  }
}
