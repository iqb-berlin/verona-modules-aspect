/* eslint-disable max-classes-per-file */
import {
  Component, Input, QueryList, ChangeDetectionStrategy
} from '@angular/core';
import {
  ComponentFixture, fakeAsync, TestBed, tick
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CompoundElementComponent } from 'common/directives/compound-element.directive';
import { ElementComponent } from 'common/directives/element-component.directive';
import { TextFieldElement } from 'common/models/elements/text-field';
import { TextFieldSimpleElement } from 'common/models/elements/text-field-simple';
import { ComponentRegistry } from 'common/utils/component-registry';
import { StartsWithTextPipe } from 'player/modules/print/pipes/starts-with-text.pipe';
import { PrintElementComponent } from './print-element.component';

@Component({
  selector: 'aspect-element-stub',
  template: '<span class="element-stub"></span>',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
class ElementStubComponent extends ElementComponent {
  elementModel!: TextFieldElement;
}

@Component({
  selector: 'aspect-compound-element-stub',
  template: '<span class="compound-element-stub"></span>',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
class CompoundElementStubComponent extends CompoundElementComponent {
  compoundChildren = new QueryList<ElementComponent>();
  elementModel!: TextFieldSimpleElement;

  // eslint-disable-next-line class-methods-use-this
  getFormElementChildrenComponents(): ElementComponent[] {
    return [];
  }
}

@Component({
  selector: 'aspect-print-label',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
class MockPrintLabelComponent {
  @Input() elementComponent!: ElementComponent;
}

describe('PrintElementComponent', () => {
  let component: PrintElementComponent;
  let fixture: ComponentFixture<PrintElementComponent>;
  let elementModel: TextFieldElement;

  const createChild = (id: string): ElementComponent => ({
    domElement: document.createElement('div'),
    elementModel: new TextFieldElement({ type: 'text-field', id, alias: `${id}_alias` })
  } as unknown as ElementComponent);

  beforeEach(async () => {
    elementModel = new TextFieldElement({ type: 'text-field', id: 'text-field_1', alias: 'text-field_1' });
    vi.spyOn(ComponentRegistry, 'getComponent').mockReturnValue(ElementStubComponent);

    await TestBed.configureTestingModule({
      declarations: [
        PrintElementComponent,
        ElementStubComponent,
        CompoundElementStubComponent,
        MockPrintLabelComponent,
        StartsWithTextPipe
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PrintElementComponent);
    component = fixture.componentInstance;
    component.elementModel = elementModel;
    component.printMode = 'ON';
  });

  it('should create the registered component for the element type', () => {
    fixture.detectChanges();

    expect(ComponentRegistry.getComponent).toHaveBeenCalledWith('text-field');
    expect(component.printElementComponent).toBeInstanceOf(ElementStubComponent);
    expect(component.printElementComponent.elementModel).toBe(elementModel);
    expect(fixture.debugElement.query(By.css('.element-stub'))).toBeTruthy();
  });

  it('should mark the wrapper with id and alias of the element', () => {
    fixture.detectChanges();
    const wrapper = fixture.nativeElement.querySelector('[data-element-id]');

    expect(wrapper.getAttribute('data-element-id')).toBe('text-field_1');
    expect(wrapper.getAttribute('data-element-alias')).toBe('text-field_1');
  });

  it('should not label the element without the print mode for ids', () => {
    fixture.detectChanges();

    expect(component.elementComponents).toEqual([]);
    expect(fixture.debugElement.query(By.directive(MockPrintLabelComponent))).toBeNull();
  });

  it('should label the element in the print mode for ids', () => {
    component.printMode = 'ON_WITH_IDS';

    fixture.detectChanges();

    expect(component.elementComponents).toEqual([component.printElementComponent]);
    expect(fixture.debugElement.queryAll(By.directive(MockPrintLabelComponent)).length).toBe(1);
  });

  it('should label the children of a compound element', fakeAsync(() => {
    vi.spyOn(ComponentRegistry, 'getComponent').mockReturnValue(CompoundElementStubComponent);
    component.elementModel = new TextFieldSimpleElement({
      type: 'text-field-simple', id: 'text-field-simple_1', alias: 'text-field-simple_1'
    });
    component.printMode = 'ON_WITH_IDS';
    fixture.detectChanges();
    const children = [createChild('child_1'), createChild('child_2')];

    (component.printElementComponent as CompoundElementComponent).childrenAdded.emit(children);
    tick();
    fixture.detectChanges();

    expect(component.elementComponents).toEqual([component.printElementComponent, ...children]);
    expect(children[0].domElement.getAttribute('data-element-id')).toBe('child_1');
    expect(children[0].domElement.getAttribute('data-element-alias')).toBe('child_1_alias');
    expect(fixture.debugElement.queryAll(By.directive(MockPrintLabelComponent)).length).toBe(3);
  }));
  it('should give an element an invisible first line where its component says it does not begin with text', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-element-id]').classList).toContain('starts-without-text');
  });

  it('should leave an element as it is where its component says it begins with a line of text', () => {
    vi.spyOn(ElementStubComponent, 'startsWithText').mockReturnValue(true);

    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-element-id]').classList).not.toContain('starts-without-text');
  });
});
