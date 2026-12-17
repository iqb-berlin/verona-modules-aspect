import {
  ComponentFixture, fakeAsync, TestBed, tick
} from '@angular/core/testing';
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { Subject } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Section } from 'common/models/section';
import { PageChangeService } from 'common/services/page-change.service';
import { PageScrollButtonComponent } from './page-scroll-button.component';

describe('PageScrollButtonComponent', () => {
  let component: PageScrollButtonComponent;
  let fixture: ComponentFixture<PageScrollButtonComponent>;
  let pageChanged: Subject<number>;
  let scrollTo: ReturnType<typeof vi.fn>;

  @Component({
    selector: 'aspect-section',
    template: '',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
  })
  class SectionComponent {
    @Input() section!: Section;
    @Input() pageIndex!: number;
  }

  /* The component reads the scroll geometry of its host element, which stays empty in the
     test, so the geometry is handed in explicitly where the API allows it. It has to be a
     real element: onScroll narrows its EventTarget argument with instanceof. */
  const scrollableElement = (scrollTop: number): HTMLElement => {
    const element = document.createElement('div');
    Object.defineProperties(element, {
      scrollHeight: { value: 1000 },
      offsetHeight: { value: 500 },
      scrollTop: { value: scrollTop }
    });
    return element;
  };

  beforeEach(async () => {
    pageChanged = new Subject<number>();

    await TestBed.configureTestingModule({
      imports: [MatButtonModule, MatIconModule],
      declarations: [
        PageScrollButtonComponent,
        SectionComponent],
      providers: [
        { provide: PageChangeService, useValue: { pageChanged: pageChanged.asObservable() } }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PageScrollButtonComponent);
    component = fixture.componentInstance;
    scrollTo = vi.fn();
    fixture.nativeElement.scrollTo = scrollTo;
    fixture.detectChanges();
  });

  /* The host has to be scrollable for real: without a height, an overflow and content that
     exceeds it, assigning scrollTop is a no-op and the assertion would hold for an empty method. */
  it('should put the container back to the top', () => {
    const host: HTMLElement = fixture.nativeElement;
    host.style.height = '100px';
    host.style.overflow = 'auto';
    const content = document.createElement('div');
    content.style.height = '1000px';
    host.appendChild(content);

    host.scrollTop = 40;
    expect(host.scrollTop).toBe(40);

    component.scrollToTop();

    expect(host.scrollTop).toBe(0);
  });

  it('should show itself while there is content below the visible area', () => {
    component.onScroll(scrollableElement(0));

    expect(component.isVisible.value).toBe(true);
  });

  it('should hide itself at the end of the scroll area', () => {
    component.onScroll(scrollableElement(500));

    expect(component.isVisible.value).toBe(false);
  });

  it('should hide itself shortly before the end of the scroll area', () => {
    component.onScroll(scrollableElement(495));

    expect(component.isVisible.value).toBe(false);
  });

  it('should check the scroll position when the page changed', () => {
    const visibilities: boolean[] = [];
    component.isVisible.subscribe(isVisible => visibilities.push(isVisible));

    pageChanged.next(1);

    expect(visibilities.length).toBeGreaterThan(1);
  });

  it('should report the end of a scroll movement and unblock itself', fakeAsync(() => {
    let scrollEndCount = 0;
    component.scrollingEnded.subscribe(() => { scrollEndCount += 1; });
    component.isBlocked = true;

    component.onScrollEnd();
    tick();

    expect(scrollEndCount).toBe(1);
    expect(component.isBlocked).toBe(false);
  }));

  it('should end a scroll movement after a pause where the browser has no scrollend (#1845)', fakeAsync(() => {
    let scrollEndCount = 0;
    component.scrollingEnded.subscribe(() => { scrollEndCount += 1; });
    component.emulatesScrollEnd = true;
    component.isBlocked = true;

    component.onScroll(scrollableElement(0));
    tick(100);
    component.onScroll(scrollableElement(2));
    tick(100);
    expect(component.isBlocked).toBe(true);
    tick(50);
    tick();

    expect(scrollEndCount).toBe(1);
    expect(component.isBlocked).toBe(false);
  }));

  interface FakeIntervals {
    /** The intervals started and not cleared since. */
    running: Set<number>;
    /** Runs one step of every running interval. */
    step: () => void;
  }

  /** For the tests that start scrolling: replaces both timer functions. setInterval hands out ids
     of its own and clearInterval takes those back without passing them on: the spec files share
     one browser context, so a made-up id reaching the real clearInterval -- also from ngOnDestroy,
     when the fixture is torn down -- would stop whichever timer of another spec has it. */
  const fakeIntervals = (): FakeIntervals => {
    const callbacks = new Map<number, () => void>();
    const running = new Set<number>();
    const realClearInterval = window.clearInterval.bind(window);
    vi.spyOn(window, 'setInterval').mockImplementation(((callback: () => void): number => {
      const id = 4711 + callbacks.size;
      callbacks.set(id, callback);
      running.add(id);
      return id;
    }) as never);
    vi.spyOn(window, 'clearInterval').mockImplementation((id: number | undefined): void => {
      if (id !== undefined && callbacks.has(id)) {
        running.delete(id);
      } else {
        realClearInterval(id);
      }
    });
    return { running, step: () => running.forEach(id => callbacks.get(id)?.()) };
  };

  it('should scroll down repeatedly while scrolling is switched on', () => {
    const intervals = fakeIntervals();

    component.toggleScrolling(true);

    expect(intervals.running.size).toBe(1);
  });

  it('should scroll the host element down step by step', () => {
    const intervals = fakeIntervals();
    component.isSnapMode = false;
    component.toggleScrolling(true);

    intervals.step();

    expect(scrollTo).toHaveBeenCalledWith(0, 2);
  });

  it('should not scroll while it is blocked', () => {
    const intervals = fakeIntervals();
    component.isBlocked = true;

    component.toggleScrolling(true);

    expect(intervals.running.size).toBe(0);
  });

  it('should stop scrolling when scrolling is switched off', () => {
    const intervals = fakeIntervals();
    component.toggleScrolling(true);

    component.toggleScrolling(false);

    expect(intervals.running.size).toBe(0);
  });

  it('should stop scrolling as soon as it becomes invisible', () => {
    const intervals = fakeIntervals();
    component.toggleScrolling(true);

    component.isVisible.next(false);

    expect(intervals.running.size).toBe(0);
  });

  describe('touched', () => {
    let button: HTMLElement;
    let touchStart: Event;

    beforeEach(() => {
      component.isVisible.next(true);
      fixture.detectChanges();
      button = fixture.nativeElement.querySelector('.scroll-button');
      touchStart = new Event('touchstart', { cancelable: true });
    });

    it('should keep a long press from selecting text on a tablet (#1841)', () => {
      button.dispatchEvent(touchStart);

      expect(touchStart.defaultPrevented).toBe(true);
    });

    /* Preventing the touch's default also prevents the mousedown that would move the focus. */
    it('should take the focus from a text field, as a mouse click does', () => {
      const input = document.createElement('input');
      fixture.nativeElement.appendChild(input);
      input.focus();
      expect(document.activeElement).toBe(input);

      button.dispatchEvent(touchStart);

      expect(document.activeElement).toBe(button);
    });
  });

  describe('pressed with pointers', () => {
    let intervals: FakeIntervals;
    let button: HTMLElement;

    const send = (target: Element, type: string, init: PointerEventInit = {}): void => {
      target.dispatchEvent(new PointerEvent(type, {
        pointerId: 1, pointerType: 'touch', bubbles: true, ...init
      }));
    };

    beforeEach(() => {
      intervals = fakeIntervals();
      component.isSnapMode = false;
      component.isVisible.next(true);
      fixture.detectChanges();
      button = fixture.nativeElement.querySelector('.scroll-button');
    });

    it('should stop scrolling when two fingers that pressed it are lifted (#1843)', () => {
      send(button, 'pointerdown', { pointerId: 1 });
      send(button, 'pointerdown', { pointerId: 2 });
      expect(intervals.running.size).toBeGreaterThan(0);

      send(button, 'pointerup', { pointerId: 1 });
      send(button, 'pointerup', { pointerId: 2 });

      expect(intervals.running.size).toBe(0);
    });

    it('should stop scrolling when it is destroyed while pressed (#1843)', () => {
      send(button, 'pointerdown');
      expect(intervals.running.size).toBe(1);

      fixture.destroy();

      expect(intervals.running.size).toBe(0);
    });

    /* pointerout bubbles: the mouse moving off the icon onto the button's edge sends one up to
       the button while it is still held. */
    it('should keep scrolling while the mouse moves from the icon onto the button (#1844)', () => {
      const icon = button.querySelector('mat-icon') as HTMLElement;
      send(icon, 'pointerdown', { pointerType: 'mouse' });

      send(icon, 'pointerout', { pointerType: 'mouse' });

      expect(intervals.running.size).toBe(1);
    });

    it('should stop scrolling when the mouse leaves the button', () => {
      send(button, 'pointerdown', { pointerType: 'mouse' });
      expect(intervals.running.size).toBe(1);

      send(button, 'pointerleave', { pointerType: 'mouse' });

      expect(intervals.running.size).toBe(0);
    });

    /* A finger sends no pointerleave before it is lifted, and its touch is prevented, so the
       browser does not cancel it either. */
    it('should stop scrolling when the finger slides off the button, not while it moves on it', () => {
      const area = button.getBoundingClientRect();
      const centre = { clientX: area.left + area.width / 2, clientY: area.top + area.height / 2 };
      send(button, 'pointerdown', centre);

      send(button, 'pointermove', { clientX: centre.clientX + 1, clientY: centre.clientY + 1 });
      expect(intervals.running.size).toBe(1);

      send(button, 'pointermove', { clientX: centre.clientX, clientY: area.top - 10 });
      expect(intervals.running.size).toBe(0);
    });
  });
});
