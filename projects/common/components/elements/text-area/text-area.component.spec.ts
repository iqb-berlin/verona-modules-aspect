// eslint-disable-next-line max-classes-per-file
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ReactiveFormsModule, UntypedFormControl, UntypedFormGroup, ValidationErrors
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  Component, Directive, EventEmitter, Input, Output, Pipe, PipeTransform,
  ChangeDetectionStrategy
} from '@angular/core';
import { By } from '@angular/platform-browser';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TextAreaElement, TextAreaProperties } from 'common/models/elements/text-area';
import { InputElement } from 'common/models/elements/element';
import { redraw } from 'common/utils/vitest-redraw';
import { TextAreaComponent } from './text-area.component';

@Component({
  selector: 'aspect-cloze-child-error-message',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
class MockClozeChildErrorMessageComponent {
  @Input() elementModel!: InputElement;
  @Input() errors!: ValidationErrors | null;
}

@Pipe({ name: 'errorTransform', standalone: false })
class MockErrorTransformPipe implements PipeTransform {
  transform(): string { return 'Error'; }
}

@Directive({ selector: '[dynamicRows]', standalone: false })
class MockDynamicRowsDirective {
  @Input() fontSize!: number;
  @Input() expectedCharactersCount!: number;
  @Output() dynamicRowsChange = new EventEmitter<number>();
}

@Directive({ selector: '[autoHeight]', standalone: false })
class MockAutoHeightDirective {
  @Input() autoHeight!: boolean;
}

describe('TextAreaComponent', () => {
  let component: TextAreaComponent;
  let fixture: ComponentFixture<TextAreaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        TextAreaComponent,
        MockClozeChildErrorMessageComponent,
        MockErrorTransformPipe,
        MockDynamicRowsDirective,
        MockAutoHeightDirective
      ],
      imports: [
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        TranslateModule.forRoot()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TextAreaComponent);
    component = fixture.componentInstance;
    component.elementModel = new TextAreaElement({
      type: 'text-area',
      id: 'test-id',
      alias: 'test-alias',
      rowCount: 3
    } as Partial<TextAreaProperties>);
    component.parentForm = new UntypedFormGroup({
      'test-id': new UntypedFormControl('')
    });
    fixture.detectChanges();
  });

  it('should display the label', () => {
    component.elementModel.label = 'Test Label';
    redraw(fixture);
    const labelElement = fixture.nativeElement.querySelector('mat-label');
    expect(labelElement.textContent).toContain('Test Label');
  });

  it('should size the textarea with rowCount if dynamic row count is disabled', () => {
    component.elementModel.hasDynamicRowCount = false;
    component.elementModel.rowCount = 5;
    redraw(fixture);
    const textarea = fixture.nativeElement.querySelector('textarea');
    expect(textarea.rows).toBe(5);
  });

  it('should size the textarea with the calculated dynamic rows', () => {
    component.elementModel.hasDynamicRowCount = true;
    const rowsDirective = fixture.debugElement
      .query(By.directive(MockDynamicRowsDirective)).injector.get(MockDynamicRowsDirective);
    rowsDirective.dynamicRowsChange.emit(7);
    fixture.detectChanges();
    const textarea = fixture.nativeElement.querySelector('textarea');
    expect(component.dynamicRows).toBe(7);
    expect(textarea.rows).toBe(7);
  });

  it('should render a plain textarea without form field in tableMode', () => {
    fixture.componentRef.setInput('tableMode', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('textarea.table-child')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('mat-form-field')).toBeNull();
  });

  it('should paint the background colour on the textarea in tableMode', () => {
    // In a table cell there is no form field whose wrapper the --backgroundColor variable could
    // reach, so the colour has to sit on the textarea itself (#1361)
    fixture.componentRef.setInput('tableMode', true);
    component.elementModel.styling.backgroundColor = 'rgb(255, 0, 0)';
    redraw(fixture);
    const textarea = fixture.nativeElement.querySelector('textarea.table-child');
    expect(textarea.style.backgroundColor).toBe('rgb(255, 0, 0)');
  });

  it('should hand the background colour to the form field outside tableMode', () => {
    component.elementModel.styling.backgroundColor = 'rgb(0, 255, 0)';
    redraw(fixture);
    const formField = fixture.nativeElement.querySelector('mat-form-field');
    expect(formField.style.getPropertyValue('--backgroundColor')).toBe('rgb(0, 255, 0)');
  });

  it('should emit focusChanged on focus and blur', () => {
    vi.spyOn(component.focusChanged, 'emit');
    const textarea = fixture.nativeElement.querySelector('textarea');
    textarea.dispatchEvent(new Event('focus'));
    expect(component.focusChanged.emit).toHaveBeenCalledWith({ inputElement: textarea, focused: true });
    textarea.dispatchEvent(new Event('blur'));
    expect(component.focusChanged.emit).toHaveBeenCalledWith({ inputElement: textarea, focused: false });
  });

  it('should emit onKeyDown on keydown', () => {
    vi.spyOn(component.onKeyDown, 'emit');
    const textarea = fixture.nativeElement.querySelector('textarea');
    const keyboardEvent = new KeyboardEvent('keydown', { key: 'a' });
    textarea.dispatchEvent(keyboardEvent);
    expect(component.onKeyDown.emit).toHaveBeenCalledWith({ keyboardEvent, inputElement: textarea });
  });

  // The frame stands in for the player's (`ElementGroupSelectionComponent`): as high as its grid cell, and
  // no higher than the element's maximum height. The form field fills it with `height: 100%`.
  describe('with a maximum height (#1753)', () => {
    let grid: HTMLElement;
    let frame: HTMLElement;
    const textarea = (): HTMLTextAreaElement => fixture.nativeElement.querySelector('textarea');
    const frameBottom = (): number => frame.getBoundingClientRect().bottom;

    beforeEach(() => {
      grid = document.createElement('div');
      grid.style.display = 'grid';
      const cell = document.createElement('div');
      frame = document.createElement('div');
      frame.style.height = '100%';
      frame.style.maxHeight = '150px';
      cell.appendChild(frame);
      grid.appendChild(cell);
      document.body.appendChild(grid);
      frame.appendChild(fixture.nativeElement);
      // TestBed builds the host as a div; in the page it is the custom element, inline as such, and the
      // form field's `height: 100%` refers to the frame.
      fixture.nativeElement.style.display = 'inline';
      component.dynamicallyPositioned = true;
      component.elementModel.hasDynamicRowCount = false;
      component.elementModel.rowCount = 20;
      component.elementModel.dimensions.maxHeight = 150;
    });

    afterEach(() => grid.remove());

    it('should keep a textarea of many rows inside the frame and let it scroll', () => {
      fixture.detectChanges();
      textarea().value = Array.from({ length: 20 }, (_, i) => `line ${i}`).join('\n');

      expect(textarea().getBoundingClientRect().bottom).toBeLessThanOrEqual(frameBottom());
      expect(textarea().scrollHeight).toBeGreaterThan(textarea().clientHeight);
    });

    // What `AutoHeightDirective` writes when the textarea grows with its content.
    it('should keep a textarea grown with its content inside the frame', () => {
      component.elementModel.rowCount = 2;
      component.elementModel.hasAutoHeight = true;
      redraw(fixture);
      textarea().style.height = '800px';

      expect(textarea().getBoundingClientRect().bottom).toBeLessThanOrEqual(frameBottom());
    });

    it('should leave the word count strip its line inside the frame', () => {
      component.elementModel.showWordCount = true;
      redraw(fixture);
      const strip: HTMLElement = fixture.nativeElement.querySelector('.word-count');

      expect(strip.getBoundingClientRect().top).toBeGreaterThanOrEqual(textarea().getBoundingClientRect().bottom);
      expect(strip.getBoundingClientRect().bottom).toBeLessThanOrEqual(frameBottom());
    });

    // Material holds the field at a minimum height, which one small row does not reach.
    it('should be as high as without a maximum height where the frame has room', () => {
      frame.style.maxHeight = '600px';
      component.elementModel.rowCount = 1;
      component.elementModel.styling.fontSize = 12;
      component.elementModel.dimensions.maxHeight = null;
      redraw(fixture);
      const formField: HTMLElement = fixture.nativeElement.querySelector('mat-form-field');
      const heightWithoutLimit = formField.getBoundingClientRect().height;

      component.elementModel.dimensions.maxHeight = 600;
      redraw(fixture);

      expect(formField.getBoundingClientRect().height).toBe(heightWithoutLimit);
    });

    it('should not limit the textarea without a maximum height', () => {
      component.elementModel.dimensions.maxHeight = null;
      redraw(fixture);

      expect(textarea().getBoundingClientRect().bottom).toBeGreaterThan(frameBottom());
    });

    // A fixed height gets no maximum height at the frame, so the textarea keeps its rows there as before.
    it('should not limit the textarea when the element has a fixed height', () => {
      component.elementModel.dimensions.isHeightFixed = true;
      redraw(fixture);

      expect(textarea().getBoundingClientRect().bottom).toBeGreaterThan(frameBottom());
    });

    // In a static section the element's box decides; the editor shows no maximum height there.
    it('should not limit the textarea in a static section', () => {
      component.dynamicallyPositioned = false;
      redraw(fixture);

      expect(textarea().getBoundingClientRect().bottom).toBeGreaterThan(frameBottom());
    });
  });

  describe('word count strip', () => {
    const findStrip = (): HTMLElement | null => fixture.nativeElement.querySelector('.word-count');
    const strip = (): HTMLElement => {
      const found = findStrip();
      if (!found) throw new Error('expected a word count strip');
      return found;
    };
    const stripText = (): string => (strip().textContent ?? '').trim();
    const isBelow = (upper: HTMLElement, lower: HTMLElement): boolean => lower
      .getBoundingClientRect().top >= upper.getBoundingClientRect().bottom;

    beforeEach(() => {
      const translateService = TestBed.inject(TranslateService);
      translateService.setTranslation('de', { wordCount: '{{count}} Wörter', wordCountOne: '1 Wort' });
      translateService.use('de');
    });

    it('should not be there unless the element asks for it', () => {
      expect(findStrip()).toBeNull();
      fixture.componentRef.setInput('tableMode', true);
      fixture.detectChanges();
      expect(findStrip()).toBeNull();
    });

    it('should sit inside the form field, below the text', () => {
      component.elementModel.showWordCount = true;
      redraw(fixture);

      const textarea: HTMLElement = fixture.nativeElement.querySelector('textarea');
      expect(fixture.nativeElement.querySelector('mat-form-field').contains(strip())).toBe(true);
      expect(isBelow(textarea, strip())).toBe(true);
    });

    // The editor never sets a count, so what it shows is the count the component starts with.
    it('should show no words until a count is set, and then the count', () => {
      component.elementModel.showWordCount = true;
      redraw(fixture);
      expect(stripText()).toBe('0 Wörter');

      component.wordCount.set(12);
      fixture.detectChanges();

      expect(stripText()).toBe('12 Wörter');
    });

    it('should share the table cell with the textarea in tableMode', () => {
      fixture.componentRef.setInput('tableMode', true);
      component.elementModel.showWordCount = true;
      component.wordCount.set(2);
      redraw(fixture);

      const textarea: HTMLElement = fixture.nativeElement.querySelector('textarea.table-child');
      expect(fixture.nativeElement.classList).toContain('table-word-count');
      expect(window.getComputedStyle(fixture.nativeElement).display).toBe('flex');
      expect(stripText()).toBe('2 Wörter');
      expect(isBelow(textarea, strip())).toBe(true);
    });

    // The strip takes its share of a cell too small for both; the rows must not pay for it.
    it('should not squeeze the textarea below its rows in a table cell', () => {
      fixture.nativeElement.style.height = '40px';
      fixture.componentRef.setInput('tableMode', true);
      component.elementModel.hasDynamicRowCount = false;
      component.elementModel.rowCount = 5;
      redraw(fixture);
      const textarea: HTMLElement = fixture.nativeElement.querySelector('textarea.table-child');
      const heightWithoutStrip = textarea.getBoundingClientRect().height;

      component.elementModel.showWordCount = true;
      redraw(fixture);

      expect(textarea.getBoundingClientRect().height).toBe(heightWithoutStrip);
    });

    it('should keep the count plain when the text is bold and italic', () => {
      component.elementModel.showWordCount = true;
      component.elementModel.styling.bold = true;
      component.elementModel.styling.italic = true;
      redraw(fixture);

      const text: HTMLElement = fixture.nativeElement.querySelector('.word-count-text');
      expect(window.getComputedStyle(text).fontWeight).toBe('400');
      expect(window.getComputedStyle(text).fontStyle).toBe('normal');
    });

    it('should set the count smaller and lighter than the text', () => {
      component.elementModel.showWordCount = true;
      component.elementModel.styling.fontSize = 20;
      redraw(fixture);

      const text = window.getComputedStyle(fixture.nativeElement.querySelector('.word-count-text'));
      expect(text.fontSize).toBe('15px');
      // lighter, but not so light that the default black loses the contrast accessibility asks for
      expect(Number(text.opacity)).toBeLessThan(1);
      expect(Number(text.opacity)).toBeGreaterThanOrEqual(0.75);
    });

    it('should name a single word in the singular, and none in the plural', () => {
      component.elementModel.showWordCount = true;
      component.wordCount.set(1);
      redraw(fixture);
      expect(stripText()).toBe('1 Wort');

      component.wordCount.set(0);
      fixture.detectChanges();
      expect(stripText()).toBe('0 Wörter');
    });
  });
});
