import { ChangeDetectorRef, ElementRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AspectError } from 'common/classes/aspect-error';
import { UIElement } from 'common/models/elements/element';
import { ELEMENT_PROJECT, ElementComponent } from './element-component.directive';

/* The base class of every element component. It is abstract and has no template, so a minimal
   subclass over a real DOM node is enough - `project` is decided by where that node sits, which is
   the one thing here that needs an actual document. */
class TestElementComponent extends ElementComponent {
  elementModel: UIElement = { id: 'element_1' } as unknown as UIElement;
}

describe('ElementComponent', () => {
  let changeDetectorRef: { markForCheck: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    changeDetectorRef = { markForCheck: vi.fn() };
    TestBed.configureTestingModule({ providers: [{ provide: ChangeDetectorRef, useValue: changeDetectorRef }] });
  });

  let host: HTMLElement;

  const componentOn = (node: HTMLElement): TestElementComponent => TestBed
    .runInInjectionContext(() => new TestElementComponent(new ElementRef(node)));

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('should expose the host node as its dom element', () => {
    expect(componentOn(host).domElement).toBe(host);
  });

  /* This is how the shared components tell the two apps apart: the player renders them inside
     <aspect-unit>, the editor does not. */
  it('should report the project as player when rendered inside a unit', () => {
    const unit = document.createElement('aspect-unit');
    unit.appendChild(host);
    document.body.appendChild(unit);
    const component = componentOn(host);

    component.ngAfterContentChecked();

    expect(component.project).toBe('player');
    unit.remove();
  });

  it('should report the project as editor when rendered outside a unit', () => {
    const component = componentOn(host);

    component.ngAfterContentChecked();

    expect(component.project).toBe('editor');
  });

  /* The project is known only once the element stands in the page, after it may have been drawn already. */
  it('should ask to be drawn again when the project changes, and only then (#1903)', () => {
    const component = componentOn(host);
    component.ngAfterContentChecked();
    changeDetectorRef.markForCheck.mockClear();

    component.ngAfterContentChecked();
    expect(changeDetectorRef.markForCheck).not.toHaveBeenCalled();

    const unit = document.createElement('aspect-unit');
    document.body.appendChild(unit);
    unit.appendChild(host);
    component.ngAfterContentChecked();
    expect(changeDetectorRef.markForCheck).toHaveBeenCalledTimes(1);
    unit.remove();
  });

  // closest() matches the node itself too, not only its ancestors.
  it('should report the project as player when the host is the unit itself', () => {
    const unit = document.createElement('aspect-unit');
    document.body.appendChild(unit);
    const component = componentOn(unit);

    component.ngAfterContentChecked();

    expect(component.project).toBe('player');
    unit.remove();
  });

  /* Re-evaluated on every content check, so a node that gets moved is not stuck with the project it
     was first rendered in. */
  it('should re-evaluate the project when the host moves into a unit', () => {
    const component = componentOn(host);
    component.ngAfterContentChecked();
    expect(component.project).toBe('editor');

    const unit = document.createElement('aspect-unit');
    document.body.appendChild(unit);
    unit.appendChild(host);
    component.ngAfterContentChecked();

    expect(component.project).toBe('player');
    unit.remove();
  });

  /* A page of the player that is not open yet stands outside the document, and an OnPush page is not checked again
     when it opens: the player says where its elements stand (#1903). */
  it('should take the project the application gives, wherever the host stands', () => {
    TestBed.overrideProvider(ELEMENT_PROJECT, { useValue: 'player' });
    const detached = document.createElement('div');
    const component = componentOn(detached);

    expect(component.project).toBe('player');
    component.ngAfterContentChecked();
    expect(component.project).toBe('player');
    expect(changeDetectorRef.markForCheck).not.toHaveBeenCalled();
  });

  it('should throw an AspectError carrying code and message', () => {
    const component = componentOn(host);

    expect(() => component.throwError('MEDIA_TIMEOUT', 'Failed to load in time'))
      .toThrowError(AspectError);
    try {
      component.throwError('MEDIA_TIMEOUT', 'Failed to load in time');
      expect.unreachable('throwError did not throw');
    } catch (error) {
      expect((error as AspectError).code).toBe('MEDIA_TIMEOUT');
      expect((error as AspectError).message).toBe('Failed to load in time');
      expect((error as AspectError).name).toBe('AspectError');
    }
  });

  /* The editor lists a load error at the element that threw it (#1537). */
  it('should name the element the error is about', () => {
    const component = componentOn(host);

    try {
      component.throwError('IMAGE_NOT_LOADING', 'Failed to load image');
      expect.unreachable('throwError did not throw');
    } catch (error) {
      expect((error as AspectError).elementId).toBe('element_1');
    }
  });

  it('should say by default that an element does not begin with a line of text', () => {
    expect(TestElementComponent.startsWithText({ id: 'element_1' } as unknown as UIElement)).toBe(false);
  });
});
