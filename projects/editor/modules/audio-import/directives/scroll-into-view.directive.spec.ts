import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScrollIntoViewDirective } from './scroll-into-view.directive';

@Component({
  template: '@if (shown) { <div class="host" aspectScrollIntoView></div> }',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
class TestHostComponent {
  shown = false;
}

describe('ScrollIntoViewDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({ declarations: [TestHostComponent, ScrollIntoViewDirective] });
    fixture = TestBed.createComponent(TestHostComponent);
  });

  it('should scroll its host into view as far as needed when it appears, and not again', () => {
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => undefined);
    fixture.detectChanges();
    expect(scroll).not.toHaveBeenCalled();

    fixture.componentInstance.shown = true;
    fixture.detectChanges();
    fixture.detectChanges();

    expect(scroll).toHaveBeenCalledTimes(1);
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest', behavior: 'smooth' });
    expect(scroll.mock.contexts[0]).toBe(fixture.nativeElement.querySelector('.host'));
  });
});
