/* eslint-disable max-classes-per-file */
import {
  Component, Directive, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import {
  ComponentFixture, fakeAsync, TestBed, tick
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BehaviorSubject, Subject } from 'rxjs';
import { Page } from 'common/models/page';
import { IsEnabledNavigationTargetPipe } from 'common/pipes/is-enabled-navigation-target.pipe';
import { NavigationTarget } from 'player/modules/verona/models/verona';
import { Section } from 'common/models/section';
import { createSpyObj, SpyObj } from 'common/utils/vitest-spy-object';
import { VeronaPostService } from 'player/modules/verona/services/verona-post.service';
import { IsVisibleIndex } from 'player/src/app/models/is-visible-index.interface';
import { NavigationService } from 'player/src/app/services/navigation.service';
import { PageComponent } from './page.component';

describe('PageComponent', () => {
  let component: PageComponent;
  let fixture: ComponentFixture<PageComponent>;
  let veronaPostService: SpyObj<VeronaPostService>;
  let emittedVisibilities: IsVisibleIndex[];
  let enabledNavigationTargets: BehaviorSubject<NavigationTarget[] | undefined>;

  @Component({
    selector: 'aspect-section',
    template: '',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
  })
  class MockSectionComponent {
    @Input() section!: Section;
    @Input() pageIndex!: number;
    @Input() sectionNumbering!: boolean;
  }

  @Component({
    selector: 'aspect-unit-nav-next',
    template: '',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
  })
  class MockUnitNavNextComponent {
    @Output() navigate = new EventEmitter<void>();
  }

  @Directive({
    selector: '[aspectSectionVisibilityHandling]',
    standalone: false
  })
  class MockSectionVisibilityHandling {
    @Input() mediaStatusChanged!: Subject<string>;
    @Input() section!: Section;
    @Input() pageSections!: Section[];
    @Input() sectionIndex!: number;
    @Output() isVisibleIndexChange = new EventEmitter<IsVisibleIndex>();
  }

  @Directive({
    selector: '[aspectInViewDetection]',
    standalone: false
  })
  class MockInViewDetection {
    @Input() detectionType!: 'top' | 'bottom';
    @Output() intersecting = new EventEmitter();
  }

  const inViewDetections = (): MockInViewDetection[] => fixture.debugElement
    .queryAll(By.directive(MockInViewDetection))
    .map(debugElement => debugElement.injector.get(MockInViewDetection));

  beforeEach(async () => {
    veronaPostService = createSpyObj<VeronaPostService>(['sendVopUnitNavigationRequestedNotification']);
    enabledNavigationTargets = new BehaviorSubject<NavigationTarget[] | undefined>(['NEXT']);

    await TestBed.configureTestingModule({
      declarations: [
        PageComponent,
        MockSectionComponent,
        MockUnitNavNextComponent,
        MockSectionVisibilityHandling,
        MockInViewDetection,
        IsEnabledNavigationTargetPipe
      ],
      providers: [
        { provide: VeronaPostService, useValue: veronaPostService },
        {
          provide: NavigationService,
          useValue: { enabledNavigationTargets }
        }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    emittedVisibilities = [];
    fixture = TestBed.createComponent(PageComponent);
    component = fixture.componentInstance;
    component.page = new Page();
    component.scrollPageIndex = 2;
    component.pageIndex = 1;
    component.isVisibleIndexChange.subscribe(event => emittedVisibilities.push(event));
    fixture.detectChanges();
  });

  it('should show a section per page section', () => {
    expect(fixture.debugElement.queryAll(By.directive(MockSectionComponent)).length)
      .toBe(component.page.sections.length);
  });

  it('should report the scroll page index when it comes into view', () => {
    const selectedIndices: number[] = [];
    component.selectedIndexChange.subscribe(index => selectedIndices.push(index));

    inViewDetections().forEach(detection => detection.intersecting.emit());

    expect(selectedIndices).toEqual([2, 2]);
  });

  it('should report the page as visible when at least one section is visible', fakeAsync(() => {
    component.setIsVisibleIndexSections({ index: 0, isVisible: false });
    component.setIsVisibleIndexSections({ index: 1, isVisible: true });
    tick();

    expect(emittedVisibilities[emittedVisibilities.length - 1]).toEqual({ index: 2, isVisible: true });
  }));

  it('should report the page as hidden when all sections are hidden', fakeAsync(() => {
    component.setIsVisibleIndexSections({ index: 0, isVisible: false });
    component.setIsVisibleIndexSections({ index: 1, isVisible: false });
    tick();

    expect(emittedVisibilities[emittedVisibilities.length - 1]).toEqual({ index: 2, isVisible: false });
  }));

  it('should update the visibility of an already known section', fakeAsync(() => {
    component.setIsVisibleIndexSections({ index: 0, isVisible: true });
    tick();

    component.setIsVisibleIndexSections({ index: 0, isVisible: false });
    tick();

    expect(component.isVisibleIndexSections.length).toBe(1);
    expect(emittedVisibilities[emittedVisibilities.length - 1]).toEqual({ index: 2, isVisible: false });
  }));

  it('should not offer the unit navigation on other than the last page', () => {
    fixture.componentRef.setInput('isLastPage', false);
    fixture.componentRef.setInput('showUnitNavNext', true);
    fixture.componentRef.setInput('isPresentedPagesComplete', true);

    fixture.detectChanges();

    expect(fixture.debugElement.query(By.directive(MockUnitNavNextComponent))).toBeNull();
  });

  it('should not offer the unit navigation while the pages are not presented completely', () => {
    fixture.componentRef.setInput('isLastPage', true);
    fixture.componentRef.setInput('showUnitNavNext', true);
    fixture.componentRef.setInput('isPresentedPagesComplete', false);

    fixture.detectChanges();

    expect(fixture.debugElement.query(By.directive(MockUnitNavNextComponent))).toBeNull();
  });

  it('should offer the unit navigation on the completely presented last page', () => {
    fixture.componentRef.setInput('isLastPage', true);
    fixture.componentRef.setInput('showUnitNavNext', true);
    fixture.componentRef.setInput('isPresentedPagesComplete', true);

    fixture.detectChanges();

    expect(fixture.debugElement.query(By.directive(MockUnitNavNextComponent))).toBeTruthy();
  });

  // The host changes what it allows by a message of its own, outside the page's view (#1903).
  it('should take the unit navigation away once the host no longer allows it', () => {
    fixture.componentRef.setInput('isLastPage', true);
    fixture.componentRef.setInput('showUnitNavNext', true);
    fixture.componentRef.setInput('isPresentedPagesComplete', true);
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.directive(MockUnitNavNextComponent))).toBeTruthy();

    enabledNavigationTargets.next(['PREVIOUS']);
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.directive(MockUnitNavNextComponent))).toBeNull();
  });

  it('should request the unit navigation of the host', () => {
    fixture.componentRef.setInput('isLastPage', true);
    fixture.componentRef.setInput('showUnitNavNext', true);
    fixture.componentRef.setInput('isPresentedPagesComplete', true);
    fixture.detectChanges();

    fixture.debugElement.query(By.directive(MockUnitNavNextComponent))
      .injector.get(MockUnitNavNextComponent).navigate.emit();

    expect(veronaPostService.sendVopUnitNavigationRequestedNotification).toHaveBeenCalledWith('next');
  });
});
