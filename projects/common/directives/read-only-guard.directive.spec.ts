import { ElementRef, NgZone } from '@angular/core';
import { ReadOnlyGuardDirective } from './read-only-guard.directive';

// The directive is instantiated directly, as in is-disabled.directive.spec.ts: property bindings on
// native elements in spec-local host templates are rejected by the AOT compiler (NG8002).
describe('ReadOnlyGuardDirective', () => {
  let host: HTMLElement;
  let inner: HTMLButtonElement;
  let reached: string[];
  let directive: ReadOnlyGuardDirective;

  /** Dispatches the event on the element inside and says whether it was left as it was. */
  const dispatch = (event: Event): boolean => inner.dispatchEvent(event);
  const keydown = (key: string, init: KeyboardEventInit = {}): KeyboardEvent => new KeyboardEvent(
    'keydown', {
      key, bubbles: true, cancelable: true, ...init
    }
  );
  const click = (): MouseEvent => new MouseEvent('click', { bubbles: true, cancelable: true });

  beforeEach(() => {
    host = document.createElement('div');
    inner = document.createElement('button');
    host.appendChild(inner);
    document.body.appendChild(host);
    reached = [];
    inner.addEventListener('click', () => reached.push('click'));
    inner.addEventListener('keydown', event => reached.push(event.key));
    directive = new ReadOnlyGuardDirective(
      new ElementRef(host),
      { runOutsideAngular: (fn: () => void) => fn() } as NgZone
    );
  });

  afterEach(() => {
    directive.ngOnDestroy();
    host.remove();
  });

  it('should stop a click, a value key and a type-ahead character of a select before they reach it', () => {
    directive.readOnlyGuard = true;
    directive.readOnlyGuardControl = 'select';

    expect(dispatch(click())).toBe(false);
    expect(dispatch(keydown('ArrowDown'))).toBe(false);
    expect(dispatch(keydown('PageDown'))).toBe(false);
    expect(dispatch(keydown('k'))).toBe(false);
    expect(reached).toEqual([]);
  });

  /* One list for all of them would keep the page from scrolling with keys an option field or a checkbox
     does not use. */
  it('should stop only the keys an option field or a checkbox changes its value with', () => {
    directive.readOnlyGuard = true;
    directive.readOnlyGuardControl = 'radio';

    expect(dispatch(keydown('ArrowDown'))).toBe(false);
    expect(dispatch(keydown(' '))).toBe(false);
    expect(dispatch(keydown('PageDown'))).toBe(true);
    expect(dispatch(keydown('k'))).toBe(true);

    directive.readOnlyGuardControl = 'checkbox';

    expect(dispatch(keydown(' '))).toBe(false);
    expect(dispatch(keydown('ArrowDown'))).toBe(true);
    expect(reached).toEqual(['PageDown', 'k', 'ArrowDown']);
  });

  it('should let Tab, Escape and shortcuts with Ctrl or Cmd pass', () => {
    directive.readOnlyGuard = true;
    directive.readOnlyGuardControl = 'select';

    expect(dispatch(keydown('Tab'))).toBe(true);
    expect(dispatch(keydown('Escape'))).toBe(true);
    expect(dispatch(keydown('+', { ctrlKey: true }))).toBe(true);
    expect(dispatch(keydown('a', { metaKey: true }))).toBe(true);
    expect(reached).toEqual(['Tab', 'Escape', '+', 'a']);
  });

  it('should let everything pass when the element is not read-only', () => {
    directive.readOnlyGuardControl = 'select';

    expect(dispatch(click())).toBe(true);
    expect(dispatch(keydown('ArrowDown'))).toBe(true);
    expect(reached).toEqual(['click', 'ArrowDown']);
  });

  it('should stop guarding once destroyed', () => {
    directive.readOnlyGuard = true;
    directive.ngOnDestroy();

    expect(dispatch(click())).toBe(true);
    expect(reached).toEqual(['click']);
  });
});
