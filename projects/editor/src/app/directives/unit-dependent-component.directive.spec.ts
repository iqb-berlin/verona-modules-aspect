import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { UnitDependentComponent } from 'editor/src/app/directives/unit-dependent-component.directive';
import { UnitService } from 'editor/src/app/services/unit.service';

const page = { sections: ['A'] };

@Component({
  selector: 'aspect-test-unit-dependent',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '{{ page.sections.length }}'
})
class TestUnitDependentComponent extends UnitDependentComponent {
  page = page;
}

describe('UnitDependentComponent', () => {
  let fixture: ComponentFixture<TestUnitDependentComponent>;
  let unitChanged: Subject<void>;

  beforeEach(async () => {
    page.sections = ['A'];
    unitChanged = new Subject<void>();
    await TestBed.configureTestingModule({
      declarations: [TestUnitDependentComponent],
      providers: [{ provide: UnitService, useValue: { unitChanged } }]
    }).compileComponents();
    fixture = TestBed.createComponent(TestUnitDependentComponent);
    fixture.detectChanges();
  });

  it('should show what changed inside the unit', () => {
    page.sections.push('B');
    unitChanged.next();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toBe('2');
  });

  it('should stop listening once it is gone', () => {
    fixture.destroy();

    expect(unitChanged.observed).toBe(false);
  });
});
