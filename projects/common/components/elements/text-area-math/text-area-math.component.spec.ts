// eslint-disable-next-line max-classes-per-file
import {
  ComponentFixture, TestBed, fakeAsync, tick
} from '@angular/core/testing';
import { TextAreaMathElement } from 'common/models/elements/text-area-math';
import { UntypedFormControl, UntypedFormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { OverlayModule } from '@angular/cdk/overlay';
import {
  Component, Input, Output, EventEmitter, forwardRef,
  Pipe, PipeTransform,
  ChangeDetectionStrategy
} from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { RangeSelectionService } from 'common/services/range-selection.service';
import { PropertyGroupGenerators } from 'common/models/elements/property-group-interfaces';
import { AreaSegmentComponent } from 'common/components/area-segment/area-segment.component';
import { redraw } from 'common/utils/vitest-redraw';
import { TextAreaMathComponent } from './text-area-math.component';

@Component({
  selector: 'aspect-text-area-math-segment',
  template: '',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [{ provide: AreaSegmentComponent, useExisting: forwardRef(() => MockAreaSegmentComponent) }]
})
class MockAreaSegmentComponent {
  @Input() index!: number;
  @Input() type!: 'text' | 'math';
  @Input() value!: string;
  @Input() selectedFocus!: BehaviorSubject<number>;
  @Input() mathKeyboardPresets!: string[];
  @Input() showSoftwareKeyboard!: boolean;
  @Input() hideNativeKeyboard!: boolean;
  @Input() readonly!: boolean;
  @Output() valueChanged = new EventEmitter<{ index: number; value: string }>();
  @Output() onKeyDown = new EventEmitter<{ keyboardEvent: KeyboardEvent; inputElement: HTMLElement }>();
  @Output() focusIn = new EventEmitter<HTMLElement>();
  @Output() focusOut = new EventEmitter<HTMLElement>();
  @Output() remove = new EventEmitter<number>();

  inputComponent = {
    inputRef: {
      nativeElement: document.createElement('div')
    }
  };

  // eslint-disable-next-line class-methods-use-this,@typescript-eslint/no-unused-vars
  setFocus(_offset?: number): void { }

  // eslint-disable-next-line class-methods-use-this,@typescript-eslint/no-unused-vars
  showValue(_value: string): void { }
}

@Pipe({ name: 'areaRowHeight', standalone: false })
class MockAreaRowHeightPipe implements PipeTransform {
  transform(value: number): number { return value * 20; }
}

@Pipe({ name: 'errorTransform', standalone: false })
class MockErrorTransformPipe implements PipeTransform {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  transform(_value: unknown): string { return 'Error'; }
}

describe('TextAreaMathComponent', () => {
  let component: TextAreaMathComponent;
  let fixture: ComponentFixture<TextAreaMathComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        TextAreaMathComponent,
        MockAreaSegmentComponent,
        MockAreaRowHeightPipe,
        MockErrorTransformPipe
      ],
      imports: [
        ReactiveFormsModule,
        TranslateModule.forRoot(),
        MatButtonModule,
        MatIconModule,
        OverlayModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TextAreaMathComponent);
    component = fixture.componentInstance;

    const elementProperties = {
      id: 'test',
      type: 'text-area-math',
      rowCount: 2,
      hasAutoHeight: false,
      mathKeyboardPresets: ['math'],
      value: [],
      required: false,
      requiredWarnMessage: 'Error',
      readOnly: false,
      ...PropertyGroupGenerators.generateTextInputProps(),
      dimensions: PropertyGroupGenerators.generateDimensionProps({ width: 100, height: 100 }),
      position: PropertyGroupGenerators.generatePositionProps(),
      styling: {
        ...PropertyGroupGenerators.generateFontStylingProps({ fontSize: 12, fontColor: 'black' }),
        backgroundColor: 'white',
        lineHeight: 135
      }
    } as const;
    component.elementModel = new TextAreaMathElement(elementProperties as unknown as TextAreaMathElement);

    component.parentForm = new UntypedFormGroup({
      test: new UntypedFormControl([])
    });

    fixture.detectChanges();
  });

  /* The spies below reach into the static methods of RangeSelectionService, which is module state
     shared with every other spec file in the run. Left standing, they travel: whenever Vitest puts
     range-selection.service.spec.ts into the same worker after this file, six of its tests read this
     file's mocked values ('test' for the range, true for isRangeInside, {4, 4} for the offsets)
     instead of the browser's. It was blamed on a leaked selection before -- it is a leaked spy. */

  it('should add segments when addFormula is called', fakeAsync(() => {
    const dummyRange = document.createRange();
    const div = document.createElement('div');
    div.textContent = 'test';
    dummyRange.selectNodeContents(div);
    vi.spyOn(RangeSelectionService, 'getRange').mockReturnValue(dummyRange);
    vi.spyOn(RangeSelectionService, 'isRangeInside').mockReturnValue(true);
    vi.spyOn(RangeSelectionService, 'getSelectionRange').mockReturnValue({ start: 4, end: 4 });

    component.segments = [];
    component.addFormula();
    tick(); // wait for addStartSegment setTimeout
    fixture.detectChanges(); // render first segment

    tick(250); // wait for addNewSegments setTimeout
    fixture.detectChanges(); // render all segments

    expect(component.segments.length).toBe(3); // text + math + text
  }));

  /* A press is the pair the browser sends for it: the pointerdown, and the compatibility mousedown
     that follows -- for a finger only once it lifts, after the caret has been set. */
  describe('pressing beside the text (#1218)', () => {
    const press = (target: Element, pointerType: string): MouseEvent => {
      target.dispatchEvent(new PointerEvent('pointerdown', { pointerType, bubbles: true, cancelable: true }));
      tick();
      const mousedown = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
      target.dispatchEvent(mousedown);
      return mousedown;
    };
    const textArea = (): HTMLElement => fixture.nativeElement.querySelector('.text-area');

    it('cancels the mousedown after a finger, so it cannot take the focus from the segment', fakeAsync(() => {
      const mousedown = press(textArea(), 'touch');

      expect(mousedown.defaultPrevented).toBe(true);
      expect(component.segments.length).toBe(1);
    }));

    it('cancels the mousedown after a pen as after a finger', fakeAsync(() => {
      const mousedown = press(textArea(), 'pen');

      expect(mousedown.defaultPrevented).toBe(true);
    }));

    it('leaves the mousedown of a mouse alone', fakeAsync(() => {
      const mousedown = press(textArea(), 'mouse');

      expect(mousedown.defaultPrevented).toBe(false);
      expect(component.segments.length).toBe(1);
    }));

    /* iPadOS shows the caret only for a focus set while it handles the touch; one from a timer
       got the IQB keyboard, but no caret */
    it('focuses the segment while a finger is handled, in an empty area and beside text', () => {
      const setFocus = vi.spyOn(MockAreaSegmentComponent.prototype, 'setFocus');
      const touch = () => textArea()
        .dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }));

      touch();
      expect(setFocus).toHaveBeenCalledTimes(1);

      touch();
      expect(setFocus).toHaveBeenCalledTimes(2);
    });

    /* Called directly rather than dispatched: a timer started by a dispatched event runs on the real
       clock, out of reach of fakeAsync. The finger above covers the binding. */
    it('focuses the segment only after the mousedown of a mouse', fakeAsync(() => {
      const setFocus = vi.spyOn(MockAreaSegmentComponent.prototype, 'setFocus');

      component.selectLastSegment(new PointerEvent('pointerdown', { pointerType: 'mouse' }));

      expect(setFocus).not.toHaveBeenCalled();
      fixture.detectChanges(); // as the zone does after the event
      tick();
      expect(setFocus).toHaveBeenCalledTimes(1);
    }));

    /* Not part of #1218: the empty segment a press adds to an empty area is a value, and it reported a
       read-only area as answered after a mere click (#1710). */
    it('leaves a read-only area as it is (#1710)', fakeAsync(() => {
      component.elementModel.readOnly = true;
      const valueChanged = vi.fn();
      component.elementFormControl.valueChanges.subscribe(valueChanged);

      press(textArea(), 'mouse');
      press(textArea(), 'touch');

      expect(component.segments).toEqual([]);
      expect(valueChanged).not.toHaveBeenCalled();
    }));

    /* A limited area scrolls, and its scrollbar belongs to it: a press there focused the last segment, which
       scrolled back to it while the thumb was dragged (#1753). */
    it('leaves the focus alone on a press on the scrollbar of the area', fakeAsync(() => {
      const area = textArea();
      // The test browser draws no scrollbars: the area gets the client width a scrollbar of 15 px leaves.
      Object.defineProperty(area, 'clientWidth', { value: area.clientWidth - 15 });
      const setFocus = vi.spyOn(MockAreaSegmentComponent.prototype, 'setFocus');
      const onScrollbar = area.getBoundingClientRect().right - area.clientLeft - 2;

      component.selectLastSegment(new PointerEvent('pointerdown', { pointerType: 'mouse', clientX: onScrollbar }));
      fixture.detectChanges();
      tick();

      expect(setFocus).not.toHaveBeenCalled();
      expect(component.segments).toEqual([]);
    }));

    it('leaves the mousedown on the scrollbar alone, even right after a finger beside the text', fakeAsync(() => {
      press(textArea(), 'touch');
      const area = textArea();
      Object.defineProperty(area, 'clientWidth', { value: area.clientWidth - 15 });
      const clientX = area.getBoundingClientRect().right - area.clientLeft - 2;

      area.dispatchEvent(new PointerEvent('pointerdown', {
        pointerType: 'mouse', clientX, bubbles: true, cancelable: true
      }));
      const mousedown = new MouseEvent('mousedown', { clientX, bubbles: true, cancelable: true });
      area.dispatchEvent(mousedown);

      expect(mousedown.defaultPrevented).toBe(false);
    }));

    it('leaves a finger on a segment alone, even right after one beside the text', fakeAsync(() => {
      press(textArea(), 'touch');
      fixture.detectChanges();

      const mousedown = press(fixture.nativeElement.querySelector('aspect-text-area-math-segment'), 'touch');

      expect(mousedown.defaultPrevented).toBe(false);
    }));
  });

  /* The player's keys set the value of the focused part and report the part's text right after, so the
     part has to show the value at once (#1710). */
  describe('value set by the keys of the player', () => {
    let showValue: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      const value = [{ type: 'text', value: 'ab' }, { type: 'math', value: 'x' }, { type: 'text', value: 'cd' }];
      component.elementFormControl.setValue(value.map(segment => ({ ...segment })));
      component.segments = value.map(segment => ({ ...segment })) as typeof component.segments;
      fixture.detectChanges();
      component.selectedFocus.next(2);
      showValue = vi.spyOn(MockAreaSegmentComponent.prototype, 'showValue');
    });

    it('should show it in the part it goes into (#1710)', () => {
      component.setElementValue('cde');

      expect(component.elementFormControl.value[2].value).toBe('cde');
      expect(showValue).toHaveBeenCalledExactlyOnceWith('cde');
      expect(showValue.mock.contexts[0]).toBe(component.segmentComponents.get(2));
    });

    it('should leave the parts to the rendering when Backspace removes a formula', fakeAsync(() => {
      component.setElementValue('cd', true);
      fixture.detectChanges();
      tick();

      expect(component.segments.map(segment => segment.value)).toEqual(['abcd']);
      expect(showValue).not.toHaveBeenCalled();
    }));
  });

  /* Backspace in front of the text behind a formula, Delete behind the text before it and Backspace of the
     player's keyboard all remove the formula this way. The caret went behind the joined text, and what was
     typed next landed at its end instead of where the formula had been (#1711). */
  it('should put the caret where the formula was when a key removes it (#1711)', fakeAsync(() => {
    const value = [{ type: 'text', value: 'ab' }, { type: 'math', value: 'x' }, { type: 'text', value: 'cd' }];
    component.elementFormControl.setValue(value.map(segment => ({ ...segment })));
    component.segments = value.map(segment => ({ ...segment })) as typeof component.segments;
    redraw(fixture);
    const setFocus = vi.spyOn(MockAreaSegmentComponent.prototype, 'setFocus');

    // Backspace in front of "cd": the part behind the formula asks for the formula to go
    component.segmentComponents.get(2)?.remove.emit(1);
    fixture.detectChanges();
    tick();

    expect(component.segments.map(segment => segment.value)).toEqual(['abcd']);
    expect(setFocus).toHaveBeenCalledExactlyOnceWith(2);
    expect(setFocus.mock.contexts[0]).toBe(component.segmentComponents.get(0));
  }));

  // The frame stands in for the player's (`ElementGroupSelectionComponent`): as high as its grid cell, and
  // no higher than the element's maximum height. A row is 20px high here (`MockAreaRowHeightPipe`).
  describe('with a maximum height (#1753)', () => {
    let grid: HTMLElement;
    let frame: HTMLElement;
    const textArea = (): HTMLElement => fixture.nativeElement.querySelector('.text-area');
    const frameBottom = (): number => frame.getBoundingClientRect().bottom;
    const limitTo = (maxHeight: number): void => {
      frame.style.maxHeight = `${maxHeight}px`;
      component.elementModel.dimensions.maxHeight = maxHeight;
    };
    // The area is rendered with its settings from the start, in the frame. Switched to automatic height
    // after the first rendering, it would keep the height of its rows: the binding hands `false` on as
    // the height, which the browser rejects, and the old one stays.
    const render = (dynamicallyPositioned = true): void => {
      const { elementModel, parentForm } = component;
      fixture.destroy();
      fixture = TestBed.createComponent(TextAreaMathComponent);
      component = fixture.componentInstance;
      fixture.componentRef.setInput('elementModel', elementModel);
      fixture.componentRef.setInput('parentForm', parentForm);
      component.dynamicallyPositioned = dynamicallyPositioned;
      frame.appendChild(fixture.nativeElement);
      redraw(fixture);
    };

    beforeEach(() => {
      grid = document.createElement('div');
      grid.style.display = 'grid';
      const cell = document.createElement('div');
      frame = document.createElement('div');
      frame.style.height = '100%';
      cell.appendChild(frame);
      grid.appendChild(cell);
      document.body.appendChild(grid);
      limitTo(150);
    });

    afterEach(() => grid.remove());

    it('should keep an area of many rows inside the frame and let it scroll', () => {
      component.elementModel.rowCount = 20;
      render();

      expect(textArea().getBoundingClientRect().bottom).toBeLessThanOrEqual(frameBottom());
      expect(textArea().scrollHeight).toBeGreaterThan(textArea().clientHeight);
    });

    it('should keep an area grown with its content inside the frame', () => {
      component.elementModel.hasAutoHeight = true;
      render();
      const content = document.createElement('div');
      content.style.height = '400px';
      textArea().appendChild(content);

      expect(textArea().getBoundingClientRect().bottom).toBeLessThanOrEqual(frameBottom());
      expect(textArea().scrollHeight).toBeGreaterThan(textArea().clientHeight);
    });

    it('should keep the height of the rows where the frame has room for them', () => {
      component.elementModel.hasAutoHeight = true;
      component.elementModel.rowCount = 4;
      component.elementModel.dimensions.maxHeight = null;
      render();
      const heightWithoutLimit = textArea().getBoundingClientRect().height;

      limitTo(600);
      redraw(fixture);

      expect(textArea().getBoundingClientRect().height).toBe(heightWithoutLimit);
    });

    it('should not limit the area without a maximum height', () => {
      component.elementModel.rowCount = 20;
      component.elementModel.dimensions.maxHeight = null;
      render();

      expect(textArea().getBoundingClientRect().bottom).toBeGreaterThan(frameBottom());
    });

    // A fixed height gets no maximum height at the frame, so the area keeps its rows there as before.
    it('should not limit the area when the element has a fixed height', () => {
      component.elementModel.rowCount = 20;
      component.elementModel.dimensions.isHeightFixed = true;
      render();

      expect(textArea().getBoundingClientRect().bottom).toBeGreaterThan(frameBottom());
    });

    // In a static section the element's box decides; the editor shows no maximum height there.
    it('should not limit the area in a static section', () => {
      component.elementModel.rowCount = 20;
      render(false);

      expect(textArea().getBoundingClientRect().bottom).toBeGreaterThan(frameBottom());
    });
  });

  it('should be disabled when readonly', () => {
    component.elementModel.readOnly = true;
    redraw(fixture);
    const button = fixture.nativeElement.querySelector('.insert-formula-button') as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });
});
