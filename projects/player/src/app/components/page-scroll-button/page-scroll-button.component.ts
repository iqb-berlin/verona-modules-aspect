import {
  AfterViewInit, Component, ElementRef, EventEmitter, HostListener, Input, OnDestroy, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { PageChangeService } from 'common/services/page-change.service';
import { IsVisibleIndex } from 'player/src/app/models/is-visible-index.interface';

@Component({
  selector: 'aspect-page-scroll-button',
  templateUrl: './page-scroll-button.component.html',
  styleUrls: ['./page-scroll-button.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class PageScrollButtonComponent implements AfterViewInit, OnDestroy {
  @HostListener('scroll', ['$event.target'])
  onScroll(target: EventTarget | null) {
    if (target instanceof HTMLElement) {
      this.checkScrollPosition(target);
    }
    if (this.emulatesScrollEnd) {
      clearTimeout(this.scrollEndTimeoutId);
      this.scrollEndTimeoutId = window.setTimeout(() => this.onScrollEnd(), 150);
    }
  }

  @HostListener('scrollend')
  onScrollEnd() {
    this.scrollingEnded.emit();
    setTimeout(() => { this.isBlocked = false; });
  }

  @Input() containerPosition!: 'left' | 'right' | null;
  @Input() containerMaxWidth!: string;
  @Input() isVisibleIndexPages!: BehaviorSubject<IsVisibleIndex[]>;
  @Input() isSnapMode!: boolean;
  @Output() scrollToNextPage: EventEmitter<void> = new EventEmitter<void>();
  @Output() scrollingEnded: EventEmitter<void> = new EventEmitter<void>();

  isVisible: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  scrollIntervalId!: number;
  isBlocked = false;

  /** Safari knows scrollend only from 26.2 on; without it, the button stayed blocked after the first
     page change in snap mode (#1845). Where it is missing, a pause of 150 ms in the scroll events
     ends a scroll movement instead. */
  emulatesScrollEnd = !('onscrollend' in window);
  private scrollEndTimeoutId?: number;

  private ngUnsubscribe = new Subject<void>();

  constructor(private elementRef: ElementRef,
              private pageChangeService: PageChangeService) {
    this.pageChangeService.pageChanged
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe(() => this.checkScrollPosition(this.elementRef.nativeElement));
    this.isVisible
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe(value => {
        if (!value) {
          this.clearScrollIng();
        }
      });
  }

  ngAfterViewInit(): void {
    // give media elements time to load
    setTimeout(() => this.checkScrollPosition(this.elementRef.nativeElement), 200);
    if (this.isVisibleIndexPages) {
      this.isVisibleIndexPages
        .pipe(takeUntil(this.ngUnsubscribe))
        .subscribe((): void => {
          setTimeout(() => this.checkScrollPosition(this.elementRef.nativeElement), 200);
        });
    }
  }

  private checkScrollPosition(element: HTMLElement): void {
    this.isVisible.next(element.scrollHeight - element.offsetHeight > element.scrollTop + 10);
  }

  /** Puts the container back to the top of the page it currently shows. Hard, without behaviour:
     the caller does this before a page change, while the layout still stands still, so there is
     nothing to animate against -- and a smooth scroll would still be under way when the new page
     arrives. */
  scrollToTop(): void {
    this.elementRef.nativeElement.scrollTop = 0;
  }

  /** Starts or stops scrolling down. A second finger on the button presses it a second time, so a
     running interval is stopped first: only the last one's id is kept, and an interval started
     before it would scroll on after release (#1843). */
  toggleScrolling(scrolling: boolean): void {
    this.clearScrollIng();
    if (scrolling && !this.isBlocked) {
      this.scrollIntervalId = window.setInterval(() => {
        this.scrollDown();
      });
    }
  }

  /** On a tablet, holding the button long starts a text selection although Material sets
     user-select: none (WebKit lets a selection begin in such an element). Preventing the touch's
     default stops that and the context menu; scrolling follows the pointer events, which still
     arrive (#1841). It also stops the mousedown that would move the focus to the button, so that is
     done here: a text field loses the focus as on a mouse click, which closes its keyboard. */
  // eslint-disable-next-line class-methods-use-this
  holdTouch(event: TouchEvent): void {
    event.preventDefault();
    (event.currentTarget as HTMLElement).focus({ preventScroll: true });
  }

  /** Stops scrolling once the pointer is off the button. A finger stays with the element it pressed
     until it is lifted, so sliding off sends no pointerleave; and as its touch is prevented, the
     browser no longer takes it over to pan the page, which used to cancel it (#1841). */
  stopScrollingOutside(event: PointerEvent): void {
    const button = (event.currentTarget as HTMLElement).getBoundingClientRect();
    if (event.clientX < button.left || event.clientX > button.right ||
        event.clientY < button.top || event.clientY > button.bottom) {
      this.toggleScrolling(false);
    }
  }

  private scrollDown(): void {
    const nextScrollTop = this.elementRef.nativeElement.scrollTop + 2;
    if (this.isSnapMode) {
      const pageBottoms: number[] = this.getBottomsOfPages();
      if (pageBottoms.length > 1) {
        const pageIndex = pageBottoms
          .findIndex(bottom => Math
            .abs(bottom - (nextScrollTop + this.elementRef.nativeElement.offsetHeight)) <= 2);
        if (pageIndex > -1) {
          this.clearScrollIng();
          this.isBlocked = true;
          this.scrollToNextPage.emit();
        } else {
          this.elementRef.nativeElement.scrollTo(0, nextScrollTop);
        }
      } else {
        this.elementRef.nativeElement.scrollTo(0, nextScrollTop);
      }
    } else {
      this.elementRef.nativeElement.scrollTo(0, nextScrollTop);
    }
  }

  private getBottomsOfPages(): number[] {
    return [...this.elementRef.nativeElement.querySelectorAll('aspect-page')]
      .map(page => page.parentElement?.offsetHeight)
      .reduce((acc, current, index) => {
        index === 0 ? acc.push(current) : acc.push(current + acc[index - 1]);
        return acc;
      }, []);
  }

  private clearScrollIng(): void {
    if (this.scrollIntervalId) {
      clearInterval(this.scrollIntervalId);
    }
  }

  ngOnDestroy(): void {
    this.clearScrollIng();
    clearTimeout(this.scrollEndTimeoutId);
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
  }
}
