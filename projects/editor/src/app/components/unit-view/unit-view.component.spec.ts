// eslint-disable-next-line max-classes-per-file
import {
  Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import {
  ComponentFixture, TestBed, fakeAsync, tick
} from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { FormsModule } from '@angular/forms';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltip, MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { DialogService } from 'editor/src/app/services/dialog.service';
import { PageChangeService } from 'common/services/page-change.service';
import { createSpyObj, SpyObj } from 'common/utils/vitest-spy-object';
import { UnitViewComponent } from 'editor/src/app/components/unit-view/unit-view.component';
import {
  OverviewDialogComponent
} from 'editor/src/app/components/dialogs/overview-dialog/overview-dialog.component';
import { EditorPage } from 'editor/src/app/models/editor-page';
import { PageService } from 'editor/src/app/services/page.service';
import { SelectionService } from 'editor/src/app/services/selection.service';
import { UnitService } from 'editor/src/app/services/unit.service';
import { By } from '@angular/platform-browser';

@Component({
  selector: 'aspect-ui-element-toolbox', standalone: false, changeDetection: ChangeDetectionStrategy.Eager, template: ''
})
class MockUiElementToolboxComponent {}

@Component({
  selector: 'aspect-element-properties', standalone: false, changeDetection: ChangeDetectionStrategy.Eager, template: ''
})
class MockElementPropertiesPanelComponent {}

@Component({
  selector: 'aspect-editor-page-view', standalone: false, changeDetection: ChangeDetectionStrategy.Eager, template: ''
})
class MockPageViewComponent {
  @Input() page!: EditorPage;
  @Input() pageIndex!: number;
  @Input() singlePageMode: boolean = false;
  @Input() isLastPage: boolean = false;
  @Output() pagesChanged = new EventEmitter<void>();
}

@Component({
  selector: 'aspect-unit-view-page-menu',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockPageMenuComponent {
  @Input() page!: EditorPage;
  @Input() pageIndex!: number;
  @Output() pageOrderChanged = new EventEmitter<void>();
  @Output() alwaysVisiblePageModified = new EventEmitter<void>();
}

const createCheckboxChange = (checked: boolean): MatCheckboxChange => ({ checked } as unknown as MatCheckboxChange);

/* Mostly the component's own logic: the template wires up drawers, tab groups and menus of Angular
   Material, whose rendering is not part of this component's contract. The exception is what the
   template computes for the page views it renders -- `isLastPage` lives nowhere else (#1299). */
describe('UnitViewComponent', () => {
  let component: UnitViewComponent;
  let fixture: ComponentFixture<UnitViewComponent>;
  let selectionService: SelectionService;
  let pageService: SpyObj<PageService>;
  let unitService: SpyObj<UnitService>;
  let dialog: SpyObj<MatDialog>;
  let pageOrderChanged: Subject<void>;
  let hintIndicator: BehaviorSubject<{ open: number } | null>;
  let dialogService: SpyObj<DialogService>;
  let pages: EditorPage[];

  beforeEach(async () => {
    pages = [new EditorPage(), new EditorPage()];
    pageOrderChanged = new Subject<void>();
    hintIndicator = new BehaviorSubject<{ open: number } | null>(null);
    dialogService = createSpyObj<DialogService>(['showVariableInfoFindingsDialog']);
    selectionService = new SelectionService();
    pageService = createSpyObj<PageService>(['addPage']);
    unitService = createSpyObj<UnitService>([
      'setSectionNumbering', 'setSectionNumberingPosition', 'setUnitNavNext', 'setSectionExpertMode'
    ]);
    Object.assign(unitService, {
      pageOrderChanged,
      unitChanged: new Subject<void>(),
      hintIndicator,
      allowExpertMode: true,
      expertMode: true,
      unit: {
        pages,
        enableSectionNumbering: false,
        sectionNumberingPosition: 'left',
        showUnitNavNext: false
      }
    });
    dialog = createSpyObj<MatDialog>(['open']);
    dialog.open.mockReturnValue({
      afterClosed: () => of(undefined)
    } as unknown as MatDialogRef<OverviewDialogComponent>);

    await TestBed.configureTestingModule({
      declarations: [
        UnitViewComponent,
        MockUiElementToolboxComponent,
        MockElementPropertiesPanelComponent,
        MockPageViewComponent,
        MockPageMenuComponent
      ],
      imports: [
        CommonModule,
        DragDropModule,
        FormsModule,
        MatCheckboxModule,
        MatIconModule,
        MatMenuModule,
        MatSidenavModule,
        MatTabsModule,
        MatTooltipModule,
        TranslateModule.forRoot()
      ],
      providers: [
        { provide: SelectionService, useValue: selectionService },
        { provide: UnitService, useValue: unitService },
        { provide: PageService, useValue: pageService },
        { provide: MatDialog, useValue: dialog },
        { provide: DialogService, useValue: dialogService },
        { provide: PageChangeService, useValue: new PageChangeService() }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(UnitViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should start with the pages loaded and shown as a list', () => {
    expect(component.pagesLoaded).toBe(true);
    expect(component.showPagesAsList).toBe(true);
  });

  it('should add a page and select it', () => {
    component.addPage();

    expect(pageService.addPage).toHaveBeenCalled();
    expect(selectionService.selectedPageIndex).toBe(1);
    expect(selectionService.selectedSectionIndex).toBe(0);
  });

  it('should select a page via the selection service', () => {
    component.selectPage(1);

    expect(selectionService.selectedPageIndex).toBe(1);
  });

  it('should re-create the tabs by unloading and reloading them', fakeAsync(() => {
    component.refreshTabs();
    expect(component.pagesLoaded).toBe(false);

    tick();
    expect(component.pagesLoaded).toBe(true);
  }));

  it('should refresh the tabs when the page order changed', fakeAsync(() => {
    pageOrderChanged.next();
    expect(component.pagesLoaded).toBe(false);

    tick();
    expect(component.pagesLoaded).toBe(true);
  }));

  it('should take the tabs out of the page and put them back', fakeAsync(() => {
    const tabs = (): Element | null => fixture.nativeElement.querySelector('mat-tab-group');

    pageOrderChanged.next();
    fixture.detectChanges();
    expect(tabs()).toBeNull();

    tick();
    fixture.detectChanges();
    expect(tabs()).not.toBeNull();
  }));

  it('should toggle between list and single page mode', () => {
    component.toggleViewMode();
    expect(component.showPagesAsList).toBe(false);

    component.toggleViewMode();
    expect(component.showPagesAsList).toBe(true);
  });

  it('should delegate the unit wide settings to the unit service', () => {
    component.setSectionNumbering(createCheckboxChange(true));
    component.setSectionNumberingPosition(createCheckboxChange(true));
    component.setUnitNavNext(createCheckboxChange(false));
    component.setExpertMode(createCheckboxChange(false));

    expect(unitService.setSectionNumbering).toHaveBeenCalledWith(true);
    expect(unitService.setSectionNumberingPosition).toHaveBeenCalledWith('above');
    expect(unitService.setUnitNavNext).toHaveBeenCalledWith(false);
    expect(unitService.setSectionExpertMode).toHaveBeenCalledWith(false);
  });

  it('should use the left numbering position when the position checkbox is unchecked', () => {
    component.setSectionNumberingPosition(createCheckboxChange(false));

    expect(unitService.setSectionNumberingPosition).toHaveBeenCalledWith('left');
  });

  it('should open the overview dialog', () => {
    component.openOverview();

    expect(dialog.open).toHaveBeenCalledWith(OverviewDialogComponent, {
      width: '70%',
      height: '70%',
      autoFocus: false
    });
  });

  /* `isLastPage` decides whether the page shows the preview of the unit's next button. The list view
     loops over the pages without the permanently visible one, so its own last entry is the last page;
     comparing that index with the length of the full list was never true while such a page existed,
     and the preview appeared nowhere at all (#1299). */
  const renderedPageViews = (): MockPageViewComponent[] => fixture.debugElement
    .queryAll(By.directive(MockPageViewComponent))
    .map(pageView => pageView.componentInstance as MockPageViewComponent);

  it('should mark the last page of the list as the last one', () => {
    expect(renderedPageViews().map(pageView => pageView.isLastPage)).toEqual([false, true]);
  });

  it('should mark it as the last one with a permanently visible page in front', () => {
    const alwaysVisiblePage = new EditorPage();
    alwaysVisiblePage.alwaysVisible = true;
    unitService.unit.pages = [alwaysVisiblePage, ...pages];
    unitService.unitChanged.next();
    fixture.detectChanges();

    const rendered = renderedPageViews();
    expect(rendered.map(pageView => pageView.pageIndex)).toEqual([1, 2]);
    expect(rendered.map(pageView => pageView.isLastPage)).toEqual([false, true]);
  });

  /* The hints area stays reachable while the unit has something to fix, in the host as well, where there is no
     toolbar (#1129). What counts is decided by the unit service: invalid names and rules into nothing (#1520). */
  describe('the indicator of open hints', () => {
    const indicator = (): HTMLButtonElement | null => fixture.nativeElement
      .querySelector('.variable-info-findings-button');

    it('should not be there while the unit has nothing to fix', () => {
      expect(indicator()).toBeNull();
    });

    it('should show the number of open hints as a warning and open the hints area', () => {
      hintIndicator.next({ open: 2 });
      fixture.detectChanges();

      expect(indicator()?.textContent).toContain('2');
      expect(indicator()?.querySelector('.variable-info-findings-icon')).toBeTruthy();
      indicator()?.click();
      expect(dialogService.showVariableInfoFindingsDialog).toHaveBeenCalled();
    });

    /* What loading repaired stays reachable, but nothing is open, so it is a note, not a warning (#1520). */
    it('should stay reachable as a plain note while nothing is open', () => {
      hintIndicator.next({ open: 0 });
      fixture.detectChanges();

      expect(indicator()).toBeTruthy();
      expect(indicator()?.querySelector('.variable-info-findings-icon')).toBeNull();
      expect(indicator()?.querySelector('.variable-info-findings-info')).toBeTruthy();
      expect(indicator()?.querySelector('.variable-info-findings-count')).toBeNull();
    });
  });

  /* In the list view a permanently visible first page has a tab of its own; an element asked for by the validation
     area may sit behind the other one (#1129). */
  describe('the tab of the list view', () => {
    beforeEach(() => {
      pages[0].alwaysVisible = true;
    });

    it('should turn to the tab of a requested element', () => {
      selectionService.requestElement(1, 0, 'text-field_2');
      expect(component.listTabIndex).toBe(1);

      selectionService.requestElement(0, 0, 'text-field_1');
      expect(component.listTabIndex).toBe(0);
    });

    it('should turn to the tab of a requested section as well (#1520)', () => {
      selectionService.requestSection(1, 0);
      expect(component.listTabIndex).toBe(1);

      selectionService.requestSection(0, 0);
      expect(component.listTabIndex).toBe(0);
    });

    /* That a selection elsewhere leaves the tab where it is, is what the assistant specs rely on. */
    it('should stay where it is when an element is merely selected', () => {
      selectionService.updateSelection(1, 0);
      fixture.detectChanges();

      expect(component.listTabIndex).toBe(0);
    });

    it('should follow the author to the other tab', () => {
      component.selectPage(1);

      expect(component.listTabIndex).toBe(1);
    });

    it('should not move for a request without a permanently visible page', () => {
      pages[0].alwaysVisible = false;

      selectionService.requestElement(1, 0, 'text-field_2');

      expect(component.listTabIndex).toBe(0);
    });
  });

  /* The two settings buttons next to the page tabs show only an icon; the tooltip says what is behind
     them, as the page menu does (#1517). */
  describe('the tooltips of the settings buttons', () => {
    const tooltipOf = (selector: string): MatTooltip => fixture.debugElement
      .query(By.css(selector)).injector.get(MatTooltip);

    it('should name the unit settings behind the gear', () => {
      const tooltip = tooltipOf('.unit-settings-button');

      expect(tooltip.message).toBe('unitView.unitSettings');
      expect(tooltip.position).toBe('above');
      expect(tooltip.showDelay).toBe(400);
    });

    it('should name the editor settings behind the menu icon', () => {
      const tooltip = tooltipOf('.editor-settings-button');

      expect(tooltip.message).toBe('unitView.editorSettings');
      expect(tooltip.position).toBe('above');
      expect(tooltip.showDelay).toBe(400);
    });
  });

  it('should stop refreshing the tabs after destroy', () => {
    fixture.destroy();

    pageOrderChanged.next();

    expect(component.pagesLoaded).toBe(true);
  });
});
