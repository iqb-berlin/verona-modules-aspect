import { AfterViewInit, Directive, ElementRef } from '@angular/core';

/**
 * Scrolls its host into view once, as it appears: for content that opens in answer to a click and could
 * otherwise open below what can be seen of a scrolled container. `nearest` moves the container only as
 * far as needed, and not at all where the host is already in view.
 */
@Directive({
  selector: '[aspectScrollIntoView]',
  standalone: false
})
export class ScrollIntoViewDirective implements AfterViewInit {
  constructor(private element: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    this.element.nativeElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}
