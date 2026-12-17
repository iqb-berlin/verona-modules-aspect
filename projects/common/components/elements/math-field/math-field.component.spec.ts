// eslint-disable-next-line max-classes-per-file
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MathFieldElement } from 'common/models/elements/math-field';
import { UntypedFormControl, UntypedFormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import {
  Component, Input, Output, EventEmitter, Pipe, PipeTransform,
  ChangeDetectionStrategy
} from '@angular/core';
import { PropertyGroupGenerators } from 'common/models/elements/property-group-interfaces';
import { MathfieldElement } from 'mathlive';
import { By } from '@angular/platform-browser';
import { GetValuePipe } from 'common/pipes/get-value.pipe';
import { MathFieldRowsHeightPipe } from 'common/pipes/math-field-rows-height.pipe';
import { DynamicRowsDirective } from 'common/directives/dynamic-rows.directive';
import { MathFieldComponent } from './math-field.component';

@Component({
  selector: 'aspect-math-input',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
class MockMathInputComponent {
  @Input() value!: string;
  @Input() readonly!: boolean;
  @Input() mathKeyboardPresets!: string[];
  @Input() enableModeSwitch!: boolean;
  @Input() multiline!: boolean;
  @Input() fixedHeight!: number | null;
  @Input() minHeight!: number | null;
  @Input() heightLimited!: boolean;
  @Output() valueChange = new EventEmitter<string>();
  @Output() focusIn = new EventEmitter<MathfieldElement>();
  @Output() focusOut = new EventEmitter<MathfieldElement>();
}

@Pipe({ name: 'errorTransform', standalone: false })
class MockErrorTransformPipe implements PipeTransform {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  transform(value: unknown): string { return 'Error'; }
}

describe('MathFieldComponent', () => {
  let component: MathFieldComponent;
  let fixture: ComponentFixture<MathFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        MathFieldComponent,
        MockMathInputComponent,
        MockErrorTransformPipe,
        GetValuePipe,
        MathFieldRowsHeightPipe,
        DynamicRowsDirective
      ],
      imports: [
        ReactiveFormsModule,
        TranslateModule.forRoot()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MathFieldComponent);
    component = fixture.componentInstance;

    const elementProperties = {
      id: 'test',
      type: 'math-field',
      value: '1+1',
      mathKeyboardPresets: ['math'],
      enableModeSwitch: true,
      readOnly: false,
      ...PropertyGroupGenerators.generateTextInputProps(),
      dimensions: PropertyGroupGenerators.generateDimensionProps({ width: 100, height: 100 }),
      position: PropertyGroupGenerators.generatePositionProps(),
      styling: {
        ...PropertyGroupGenerators.generateFontStylingProps(),
        backgroundColor: 'white',
        lineHeight: 135
      }
    } as const;
    component.elementModel = new MathFieldElement(elementProperties as unknown as MathFieldElement);

    component.parentForm = new UntypedFormGroup({
      test: new UntypedFormControl('1+1')
    });

    fixture.detectChanges();
  });

  it('should mark control as touched on focusOut', () => {
    const control = component.elementFormControl;
    expect(control.touched).toBe(false);

    // Simulate focusOut from math-input
    component.focusChanged.subscribe(() => {}); // trigger emission
    // Note: The template has the logic in (focusOut):
    // <aspect-math-input (focusOut)="elementFormControl.markAsTouched(); ...">

    // To test the template binding, we trigger the output of the mock
    const mockMathInput = fixture.debugElement
      .query(p => p.componentInstance instanceof MockMathInputComponent).componentInstance;
    mockMathInput.focusOut.emit(document.createElement('div'));

    expect(control.touched).toBe(true);
  });

  describe('the height it hands the math input (#1703)', () => {
    const mathInput = (): MockMathInputComponent => fixture.debugElement
      .query(p => p.componentInstance instanceof MockMathInputComponent).componentInstance;
    /** At the font size of 20 the fixture has. */
    const heightOfRows = (rows: number): number => 32 + rows * 30;

    beforeEach(() => {
      component.elementModel.styling.fontSize = 20;
      component.elementModel.rowCount = 4;
      component.elementModel.hasDynamicRowCount = false;
    });

    it('should hand none to a single-line field', () => {
      fixture.detectChanges();
      expect(mathInput().fixedHeight).toBeNull();
      expect(mathInput().minHeight).toBeNull();
    });

    it('should fix a multi-line field at the height of its rows', () => {
      component.elementModel.multiline = true;
      fixture.detectChanges();
      expect(mathInput().fixedHeight).toBe(heightOfRows(4));
      expect(mathInput().minHeight).toBe(heightOfRows(4));
    });

    describe('with dynamic rows', () => {
      /* The directive measures the element's width when it resizes; measured here at once, at the width the
         element is given, so that no test waits for the browser. */
      beforeEach(() => {
        component.elementModel.multiline = true;
        component.elementModel.hasDynamicRowCount = true;
        component.elementModel.expectedCharactersCount = 135;
        fixture.nativeElement.style.cssText = 'display: block; width: 230px';
        fixture.detectChanges();
        const rowsDirective = fixture.debugElement.query(By.directive(DynamicRowsDirective))
          .injector.get(DynamicRowsDirective);
        rowsDirective.width = 230;
        rowsDirective.calculateDynamicRows();
      });

      /* 135 characters of half the font size take 1350 px: seven rows of the 204 px the text has inside the
         field's frame, as a text area of this width shows, where the element's 230 px would give six. */
      it('should count the rows from the characters expected and the width of the text', () => {
        expect(mathInput().fixedHeight).toBe(heightOfRows(7));
        expect(mathInput().minHeight).toBe(heightOfRows(7));
      });

      /* The editor hands each keystroke in the number field on to the element: the height has to follow in
         the same update, not one keystroke late. */
      it('should follow a change of the characters expected in the same update', () => {
        component.elementModel.expectedCharactersCount = 270;
        fixture.detectChanges();
        expect(mathInput().fixedHeight).toBe(heightOfRows(14));
      });

      it('should go back to the row count once the rows are no longer dynamic', () => {
        component.elementModel.hasDynamicRowCount = false;
        fixture.detectChanges();
        expect(mathInput().fixedHeight).toBe(heightOfRows(4));
      });
    });

    it('should let a field of automatic height grow beyond its rows', () => {
      component.elementModel.multiline = true;
      component.elementModel.hasAutoHeight = true;
      fixture.detectChanges();
      expect(mathInput().fixedHeight).toBeNull();
      expect(mathInput().minHeight).toBe(heightOfRows(4));
    });
  });

  // The frame stops at the maximum height; the field has to know it is to scroll there.
  describe('the limit it hands the math input (#1753)', () => {
    const mathInput = (): MockMathInputComponent => fixture.debugElement
      .query(p => p.componentInstance instanceof MockMathInputComponent).componentInstance;

    beforeEach(() => {
      component.dynamicallyPositioned = true;
      component.elementModel.multiline = true;
    });

    it('should limit the field of an element with a maximum height', () => {
      component.elementModel.dimensions.maxHeight = 150;
      fixture.detectChanges();
      expect(mathInput().heightLimited).toBe(true);
      expect(fixture.nativeElement.classList).toContain('height-limited');
    });

    // One line has nothing to scroll to; the field keeps the touch gestures of an unlimited one.
    it('should not limit a single-line field', () => {
      component.elementModel.multiline = false;
      component.elementModel.dimensions.maxHeight = 150;
      fixture.detectChanges();
      expect(mathInput().heightLimited).toBe(false);
      expect(fixture.nativeElement.classList).not.toContain('height-limited');
    });

    // In a static section the element's box decides; the editor shows no maximum height there.
    it('should not limit the field in a static section', () => {
      component.dynamicallyPositioned = false;
      component.elementModel.dimensions.maxHeight = 150;
      fixture.detectChanges();
      expect(mathInput().heightLimited).toBe(false);
      expect(fixture.nativeElement.classList).not.toContain('height-limited');
    });

    it('should not limit it without a maximum height, nor at a fixed height, where the frame has none', () => {
      fixture.detectChanges();
      expect(mathInput().heightLimited).toBe(false);

      component.elementModel.dimensions.maxHeight = 150;
      component.elementModel.dimensions.isHeightFixed = true;
      fixture.detectChanges();
      expect(mathInput().heightLimited).toBe(false);
      expect(fixture.nativeElement.classList).not.toContain('height-limited');
    });
  });

  describe('startsWithText', () => {
    it('should say yes when there is a label', () => {
      component.elementModel.label = 'Frage';
      expect(MathFieldComponent.startsWithText(component.elementModel)).toBe(true);
    });

    it('should say no when the label is empty', () => {
      component.elementModel.label = '  ';
      expect(MathFieldComponent.startsWithText(component.elementModel)).toBe(false);
    });
  });
});
