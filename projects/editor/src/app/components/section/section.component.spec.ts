// eslint-disable-next-line max-classes-per-file
import { Subject } from 'rxjs';
import {
  Component, EventEmitter, Input, Output, QueryList,
  ChangeDetectionStrategy
} from '@angular/core';
import {
  ComponentFixture, fakeAsync, TestBed, tick
} from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { UIElement } from 'common/models/elements/element';
import { PositionedUIElement } from 'common/models/ui-element-interfaces';
import { SectionCounter } from 'common/utils/section-counter';
import { ElementOverlay } from 'editor/src/app/directives/element-overlay.directive';
import { createSpyObj, SpyObj } from 'common/utils/vitest-spy-object';
import { SectionComponent } from 'editor/src/app/components/section/section.component';
import { EditorPage } from 'editor/src/app/models/editor-page';
import { EditorSection } from 'editor/src/app/models/editor-section';
import { ElementService } from 'editor/src/app/services/element.service';
import { SectionService } from 'editor/src/app/services/section.service';
import { SelectionService } from 'editor/src/app/services/selection.service';
import { UnitService } from 'editor/src/app/services/unit.service';

@Component({
  selector: 'aspect-section-menu', standalone: false, changeDetection: ChangeDetectionStrategy.Eager, template: ''
})
class MockSectionMenuComponent {
  @Input() section!: EditorSection;
  @Input() sectionIndex!: number;
  @Input() pageIndex!: number;
  @Input() lastSectionIndex!: number;
  @Output() elementSelected = new EventEmitter<string>();
  @Output() elementHovered = new EventEmitter<string>();
  @Output() elementHoverEnd = new EventEmitter();
}

@Component({
  selector: 'aspect-editor-static-section',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockStaticSectionComponent {
  @Input() section!: EditorSection;
  @Input() isSelected!: boolean;
  @Output() elementSelected = new EventEmitter<unknown>();
}

@Component({
  selector: 'aspect-editor-dynamic-section',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockDynamicSectionComponent {
  @Input() section!: EditorSection;
  @Input() sectionIndex!: number;
  @Input() pageIndex!: number;
  @Input() isSelected!: boolean;
  @Output() elementSelected = new EventEmitter();
  @Output() transferElement = new EventEmitter<unknown>();
  childElementComponents = new QueryList<ElementOverlay>();
}

type DropContainerData = { pageIndex: number, sectionIndex: number; gridCoordinates?: number[]; };

describe('SectionComponent', () => {
  let component: SectionComponent;
  let fixture: ComponentFixture<SectionComponent>;
  let selectionService: SelectionService;
  let sectionService: SpyObj<SectionService>;
  let elementService: SpyObj<ElementService>;
  let unitServiceMock: UnitService;
  let unitChanged: Subject<void>;
  let pages: EditorPage[];

  const createPositionedElement = (id: string, xPosition: number, yPosition: number): PositionedUIElement => ({
    id,
    position: { xPosition, yPosition },
    dimensions: { width: 100, height: 50 }
  } as unknown as PositionedUIElement);

  const createDropEvent = (
    previousContainerData: DropContainerData,
    containerData: DropContainerData,
    distance: { x: number, y: number },
    sameContainer: boolean
  ): CdkDragDrop<DropContainerData> => {
    const container = { data: containerData };
    return {
      previousContainer: sameContainer ? container : { data: previousContainerData },
      container,
      distance
    } as unknown as CdkDragDrop<DropContainerData>;
  };

  beforeEach(async () => {
    SectionCounter.reset();
    selectionService = new SelectionService();
    sectionService = createSpyObj<SectionService>(['transferElements']);
    elementService = createSpyObj<ElementService>(['updateElementsPositionProperty']);
    pages = [new EditorPage(), new EditorPage()];
    pages[0].sections[0].height = 300;
    pages[0].hasMaxWidth = true;
    pages[0].maxWidth = 750;
    unitChanged = new Subject<void>();
    unitServiceMock = {
      unitChanged,
      unit: {
        pages,
        enableSectionNumbering: true,
        sectionNumberingPosition: 'left'
      },
      getSelectedPage: () => pages[0]
    } as unknown as UnitService;

    await TestBed.configureTestingModule({
      declarations: [
        SectionComponent,
        MockSectionMenuComponent,
        MockStaticSectionComponent,
        MockDynamicSectionComponent
      ],
      imports: [CommonModule, DragDropModule],
      providers: [
        { provide: SelectionService, useValue: selectionService },
        { provide: UnitService, useValue: unitServiceMock },
        { provide: ElementService, useValue: elementService },
        { provide: SectionService, useValue: sectionService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SectionComponent);
    component = fixture.componentInstance;
    component.section = pages[0].sections[0];
    component.sectionIndex = 0;
    component.lastSectionIndex = 0;
    component.pageIndex = 0;
    fixture.detectChanges();
  });

  it('should render the dynamic section for dynamically positioned sections', () => {
    expect(fixture.nativeElement.querySelector('aspect-editor-dynamic-section')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('aspect-editor-static-section')).toBeFalsy();
  });

  it('should render the static section for statically positioned sections', () => {
    component.section.dynamicPositioning = false;
    unitChanged.next();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('aspect-editor-static-section')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('aspect-editor-dynamic-section')).toBeFalsy();
  });

  it('should count up the section number only for numbered sections', () => {
    component.updateSectionCounter();
    expect(component.sectionCounter).toBe(1);

    component.section.ignoreNumbering = true;
    component.updateSectionCounter();
    expect(component.sectionCounter).toBeUndefined();

    component.section.ignoreNumbering = false;
    component.alwaysVisiblePage = true;
    component.updateSectionCounter();
    expect(component.sectionCounter).toBeUndefined();
  });

  // The numbers are given out in a timeout after the change of the unit, which has been drawn by then (#1903).
  it('should show the number it is given later', () => {
    const number = (): string => fixture.nativeElement.querySelector('.numbering-box').textContent.trim();
    expect(number()).toBe('');

    component.updateSectionCounter();
    fixture.detectChanges();

    expect(number()).toBe('1.');
  });

  /* The static section used to set the section index only. In the list view all pages are visible at
     once, so a click in a static section on another page left the page index behind, and the write
     paths that read it then acted on a section of the page before (#1204). */
  it('should set both indices when an element in a static section is selected', () => {
    component.section.dynamicPositioning = false;
    fixture.componentRef.setInput('pageIndex', 1);
    selectionService.selectedPageIndex = 0;
    fixture.detectChanges();

    fixture.nativeElement.querySelector('aspect-editor-static-section')
      .dispatchEvent(new Event('click'));

    expect(selectionService.selectedPageIndex).toBe(1);
    expect(selectionService.selectedSectionIndex).toBe(component.sectionIndex);
  });

  it('should move elements between sections and follow the selection to the target', () => {
    const elements: UIElement[] = [createPositionedElement('text_1', 0, 0)];

    component.moveElementsBetweenSections(elements, 0, 0, 1, 0);

    expect(sectionService.transferElements)
      .toHaveBeenCalledWith(elements, pages[0].sections[0], pages[1].sections[0]);
    expect(selectionService.selectedPageIndex).toBe(1);
    expect(selectionService.selectedSectionIndex).toBe(0);
  });

  it('should move the elements between sections when dropped in another drop list', () => {
    const element = createPositionedElement('text_1', 10, 10);
    vi.spyOn(selectionService, 'getSelectedElements').mockReturnValue([element]);

    component.elementDropped(createDropEvent(
      { pageIndex: 0, sectionIndex: 0 },
      { pageIndex: 1, sectionIndex: 0 },
      { x: 0, y: 0 },
      false
    ));

    expect(sectionService.transferElements)
      .toHaveBeenCalledWith([element], pages[0].sections[0], pages[1].sections[0]);
  });

  it('should shift the elements inside the section and clamp them to the page bounds', () => {
    const element = createPositionedElement('text_1', 10, 10);
    vi.spyOn(selectionService, 'getSelectedElements').mockReturnValue([element]);

    component.elementDropped(createDropEvent(
      { pageIndex: 0, sectionIndex: 0 },
      { pageIndex: 0, sectionIndex: 0 },
      { x: -100, y: 5000 },
      true
    ));

    expect(elementService.updateElementsPositionProperty)
      .toHaveBeenCalledWith([element], 'xPosition', 0);
    expect(elementService.updateElementsPositionProperty)
      .toHaveBeenCalledWith([element], 'yPosition', 250);
  });

  it('should sum up the section heights of the selected page', () => {
    expect(component.getPageHeight()).toBe(300);
  });

  describe('the overlay of an element', () => {
    let overlay: ElementOverlay;

    const createOverlay = (id: string): ElementOverlay => ({
      element: { id },
      highlight: vi.fn(),
      removeHighlight: vi.fn(),
      setSelected: vi.fn()
    } as unknown as ElementOverlay);

    beforeEach(() => {
      overlay = createOverlay('text_1');
      (component.sectionComponents.first as unknown as MockDynamicSectionComponent)
        .childElementComponents.reset([overlay]);
    });

    it('should highlight and unhighlight the element of the given ID', () => {
      component.highlightElement('text_1');
      expect(overlay.highlight).toHaveBeenCalled();

      component.removeHighlight();
      expect(overlay.removeHighlight).toHaveBeenCalled();
    });

    it('should select the element of the given ID', () => {
      const selectElement = vi.spyOn(selectionService, 'selectElement');

      component.selectElement('text_1');

      expect(selectElement).toHaveBeenCalledWith({ elementComponent: overlay, multiSelect: false });
    });

    /* The children of a compound element are listed in the element list but rendered by their
       parent, so they have no overlay of their own (#1078). */
    it('should ignore an ID this section does not render', () => {
      const selectElement = vi.spyOn(selectionService, 'selectElement');

      expect(() => component.highlightElement('likert-row_1')).not.toThrow();
      expect(component.highlightedElementComponent).toBeUndefined();

      component.selectElement('likert-row_1');
      expect(selectElement).not.toHaveBeenCalled();

      expect(() => component.removeHighlight()).not.toThrow();
    });

    /* The validation area asks for an element by its id (#1129). */
    it('should select, reveal and settle a request for an element it renders', fakeAsync(() => {
      const scrollIntoView = vi.fn();
      Object.assign(overlay, { childComponent: { location: { nativeElement: { scrollIntoView } } } });
      const selectElement = vi.spyOn(selectionService, 'selectElement');

      selectionService.requestElement(0, 0, 'text_1');
      selectionService.selectPage(0); // what the tab group reports after turning, which resets the section
      selectionService.selectedSectionIndex = 3;
      tick();

      expect(selectElement).toHaveBeenCalledWith({ elementComponent: overlay, multiSelect: false });
      expect(selectionService.selectedPageIndex).toBe(component.pageIndex);
      expect(selectionService.selectedSectionIndex).toBe(component.sectionIndex);
      expect(scrollIntoView).toHaveBeenCalled();
      expect(overlay.highlight).toHaveBeenCalled();
      expect(selectionService.requestedElementID.value).toBeNull();
    }));

    it('should leave a request for an element it does not render to the section that does', fakeAsync(() => {
      const selectElement = vi.spyOn(selectionService, 'selectElement');

      selectionService.requestElement(1, 0, 'text_9');
      tick();

      expect(selectElement).not.toHaveBeenCalled();
      expect(selectionService.requestedElementID.value).toBe('text_9');
    }));

    /* In the tabbed view the section of another page is rendered only after the request turned to it. */
    it('should take a request that was made before it was rendered', fakeAsync(() => {
      const selectElement = vi.spyOn(selectionService, 'selectElement');
      component.ngOnDestroy();
      selectionService.requestElement(0, 0, 'text_1');
      tick();
      expect(selectElement).not.toHaveBeenCalled();

      // What a section rendered only now does once its overlays exist.
      component.ngAfterViewInit();
      tick();

      expect(selectElement).toHaveBeenCalledWith({ elementComponent: overlay, multiSelect: false });
    }));
  });

  /* The hints area and the delete dialogs take the author to a section for its visibility rules (#1520). */
  describe('a request for a section', () => {
    it('should select itself, scroll into view and settle the request', fakeAsync(() => {
      const scrollIntoView = vi.spyOn(fixture.nativeElement as HTMLElement, 'scrollIntoView')
        .mockImplementation(() => {});

      selectionService.requestSection(0, 0);
      selectionService.selectPage(0); // what the tab group reports after turning, which resets the section
      selectionService.selectedSectionIndex = 3;
      tick();

      expect(selectionService.selectedPageIndex).toBe(0);
      expect(selectionService.selectedSectionIndex).toBe(0);
      expect(scrollIntoView).toHaveBeenCalled();
      expect(selectionService.requestedSection.value).toBeNull();
    }));

    it('should leave a request for another section to that one', fakeAsync(() => {
      const scrollIntoView = vi.spyOn(fixture.nativeElement as HTMLElement, 'scrollIntoView')
        .mockImplementation(() => {});

      selectionService.requestSection(0, 1);
      tick();

      expect(scrollIntoView).not.toHaveBeenCalled();
      expect(selectionService.requestedSection.value).toEqual({ pageIndex: 0, sectionIndex: 1 });
    }));
  });
});
