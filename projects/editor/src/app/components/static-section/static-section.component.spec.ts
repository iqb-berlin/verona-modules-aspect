import { Subject } from 'rxjs';
import {
  Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { By } from '@angular/platform-browser';
import { PositionedUIElement } from 'common/models/ui-element-interfaces';
import { Section } from 'common/models/section';
import { createSpyObj, SpyObj } from 'common/utils/vitest-spy-object';
import { StaticSectionComponent } from 'editor/src/app/components/static-section/static-section.component';
import { ElementService } from 'editor/src/app/services/element.service';
import { UnitService } from 'editor/src/app/services/unit.service';
import { DYNAMIC_POSITIONING } from 'common/directives/dynamically-positioned.directive';

@Component({
  selector: 'aspect-editor-static-overlay',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockStaticOverlayComponent {
  @Input() section!: Section;
  @Input() element!: PositionedUIElement;
  @Output() elementSelected = new EventEmitter<unknown>();
}

describe('StaticSectionComponent', () => {
  let component: StaticSectionComponent;
  let fixture: ComponentFixture<StaticSectionComponent>;
  let elementService: SpyObj<ElementService>;
  let section: Section;

  beforeEach(async () => {
    elementService = createSpyObj<ElementService>(['addElementToSection']);
    section = {
      elements: [
        { id: 'text_1' } as unknown as PositionedUIElement,
        { id: 'text_2' } as unknown as PositionedUIElement
      ],
      height: 400,
      backgroundColor: '#ffffff'
    } as unknown as Section;

    await TestBed.configureTestingModule({
      declarations: [StaticSectionComponent, MockStaticOverlayComponent],
      imports: [CommonModule],
      providers: [
        { provide: UnitService, useValue: { unitChanged: new Subject<void>() } as UnitService },
        { provide: ElementService, useValue: elementService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(StaticSectionComponent);
    component = fixture.componentInstance;
    component.section = section;
    component.isSelected = false;
    fixture.detectChanges();
  });

  it('should render one overlay per section element', () => {
    expect(fixture.nativeElement.querySelectorAll('aspect-editor-static-overlay').length).toBe(2);
  });

  // A maximum height limits the text inputs only in a dynamic section; here the element's box decides (#1753).
  it('should not tell the elements that they are positioned dynamically', () => {
    const overlays = fixture.debugElement.queryAll(By.directive(MockStaticOverlayComponent));
    expect(overlays.map(overlay => overlay.injector.get(DYNAMIC_POSITIONING))).toEqual([false, false]);
  });

  it('should mark the section wrapper as selected', () => {
    const wrapper: HTMLElement = fixture.nativeElement.querySelector('.section-wrapper');
    // The longhands, since the order in which the shorthand is read back is up to the browser (#1871).
    expect(wrapper.style.outlineStyle).toBe('dotted');
    expect(wrapper.style.outlineWidth).toBe('1px');

    fixture.componentRef.setInput('isSelected', true);
    fixture.detectChanges();

    expect(wrapper.style.outlineStyle).toBe('solid');
    expect(wrapper.style.outlineWidth).toBe('2px');
    expect(wrapper.style.outlineColor).toBe('rgb(255, 64, 129)');
  });

  it('should add a dropped element at the position relative to the section', () => {
    vi.spyOn(component.sectionElement.nativeElement as HTMLElement, 'getBoundingClientRect')
      .mockReturnValue({ left: 20, top: 50 } as DOMRect);
    const preventDefault = vi.fn();
    const dragEvent = {
      preventDefault,
      clientX: 120,
      clientY: 90,
      dataTransfer: { getData: vi.fn().mockReturnValue('button') }
    } as unknown as DragEvent;

    component.newElementDropped(dragEvent);

    expect(preventDefault).toHaveBeenCalled();
    expect(elementService.addElementToSection)
      .toHaveBeenCalledWith('button', section, { x: 100, y: 40 });
  });
});
