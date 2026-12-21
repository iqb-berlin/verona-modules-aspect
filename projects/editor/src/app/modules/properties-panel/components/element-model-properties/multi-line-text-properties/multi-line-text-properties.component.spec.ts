import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import {
  Component, DebugElement, Input, ChangeDetectionStrategy
} from '@angular/core';
import { By } from '@angular/platform-browser';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslateModule } from '@ngx-translate/core';
import { redraw } from 'common/utils/vitest-redraw';
import { UnitService } from 'editor/src/app/services/unit.service';
import {
  NumberFieldBadInputDirective
} from 'editor/modules/editor-shared/directives/number-field-bad-input.directive';
import { NumberFieldDirective } from 'editor/modules/editor-shared/directives/number-field.directive';
import {
  MergedMarkerComponent
} from 'editor/modules/editor-shared/components/merged-marker/merged-marker.component';
import {
  MultiLineTextPropertiesComponent
} from './multi-line-text-properties.component';

// Declared instead of importing PropertiesPanelModule: a module import alongside declarations
// trips the AOT scope check in these specs (NG0304).
@Component({
  selector: 'aspect-merged-checkbox',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<ng-content></ng-content>'
})
class MockMergedCheckboxComponent {
  @Input() value: boolean | null | undefined;
  @Input() disabled: boolean = false;
}

describe('MultiLineTextPropertiesComponent', () => {
  let component: MultiLineTextPropertiesComponent;
  let fixture: ComponentFixture<MultiLineTextPropertiesComponent>;
  const unitServiceMock = { expertMode: true } as unknown as UnitService;

  const checkboxes = () => fixture.debugElement.queryAll(By.directive(MockMergedCheckboxComponent));
  const findCheckbox = (label: string) => checkboxes()
    .find(checkbox => checkbox.nativeElement.textContent.includes(label));
  const checkboxFor = (label: string): DebugElement => {
    const found = findCheckbox(label);
    if (!found) throw new Error(`expected a checkbox labelled ${label}`);
    return found;
  };
  const inputs = () => fixture.debugElement.queryAll(By.css('input'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        MultiLineTextPropertiesComponent, MockMergedCheckboxComponent,
        NumberFieldDirective, NumberFieldBadInputDirective,
        MergedMarkerComponent
      ],
      imports: [
        FormsModule, MatFormFieldModule, MatIconModule, MatInputModule, MatTooltipModule,
        TranslateModule.forRoot()
      ],
      providers: [{ provide: UnitService, useValue: unitServiceMock }]
    }).compileComponents();

    fixture = TestBed.createComponent(MultiLineTextPropertiesComponent);
    component = fixture.componentInstance;
    unitServiceMock.expertMode = true;
    fixture.componentRef.setInput('combinedProperties', {
      rowCount: 3, hasAutoHeight: false, hasDynamicRowCount: false, expectedCharactersCount: 100
    });
    fixture.detectChanges();
  });

  it('should show the row count and hide the expected characters while the row count is fixed', () => {
    expect(inputs().length).toBe(1);
    expect(inputs()[0].nativeElement.value).toBe('3');
  });

  it('should swap the row count for the expected characters on a dynamic row count', async () => {
    fixture.componentRef.setInput('combinedProperties', {
      rowCount: 3, hasAutoHeight: false, hasDynamicRowCount: true, expectedCharactersCount: 100
    });
    fixture.detectChanges();
    await fixture.whenStable(); // NgModel writes the box in a microtask

    expect(inputs().length).toBe(1);
    expect(inputs()[0].nativeElement.value).toBe('100');
  });

  /* `rowCount` is declared `number`, and the box handed on `field.value` - the raw string. On top
     of that `|| 0` made every unreadable keystroke a 0, so clearing the box to retype wrote a 0
     first (#1164). */
  it('should emit the entered row count as a number', () => {
    const emitted: { property: string; value: unknown; isInputValid?: boolean | null }[] = [];
    component.updateModel.subscribe(update => emitted.push(update));

    const input = inputs()[0];
    input.nativeElement.value = '7';
    input.nativeElement.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(emitted).toEqual([{ property: 'rowCount', value: 7, isInputValid: true }]);
  });

  it('should refuse an emptied row count and put the box back', async () => {
    const emitted: { property: string; value: unknown; isInputValid?: boolean | null }[] = [];
    component.updateModel.subscribe(update => emitted.push(update));

    const input = inputs()[0];
    input.nativeElement.value = '';
    input.nativeElement.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(emitted).toEqual([]);

    input.nativeElement.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(emitted).toEqual([{ property: 'rowCount', value: null, isInputValid: false }]);
    expect(input.nativeElement.value).toBe('3');
  });

  it('should emit the toggled auto height', () => {
    const emitted: { property: string; value: unknown }[] = [];
    component.updateModel.subscribe(update => emitted.push(update));

    checkboxFor('hasAutoHeight').triggerEventHandler('valueChange', true);

    expect(emitted).toEqual([{ property: 'hasAutoHeight', value: true }]);
  });

  it('should emit the toggled word count, outside expert mode as well', () => {
    unitServiceMock.expertMode = false;
    fixture.componentRef.setInput('combinedProperties', { ...component.combinedProperties, showWordCount: false });
    fixture.detectChanges();
    const emitted: { property: string; value: unknown }[] = [];
    component.updateModel.subscribe(update => emitted.push(update));

    checkboxFor('showWordCount').triggerEventHandler('valueChange', true);

    expect(emitted).toEqual([{ property: 'showWordCount', value: true }]);
  });

  // The two height modes exclude each other: the one that is on disables the other's switch, not its own.
  it('should disable the auto height while the row count is dynamic', () => {
    fixture.componentRef.setInput('combinedProperties', { hasAutoHeight: false, hasDynamicRowCount: true });
    fixture.detectChanges();

    expect(checkboxFor('hasAutoHeight').componentInstance.disabled).toBe(true);
    expect(checkboxFor('hasDynamicRowCount').componentInstance.disabled).toBe(false);
  });

  it('should disable the dynamic row count while the height is automatic', () => {
    fixture.componentRef.setInput('combinedProperties', { hasAutoHeight: true, hasDynamicRowCount: false });
    fixture.detectChanges();

    expect(checkboxFor('hasDynamicRowCount').componentInstance.disabled).toBe(true);
    expect(checkboxFor('hasAutoHeight').componentInstance.disabled).toBe(false);
  });

  /* A multi-selection can switch both on for an element (#1703); the panel then has to let either be
     switched off again, rather than disable each for the other. */
  it('should leave both switches enabled when both are on', () => {
    fixture.componentRef.setInput('combinedProperties', { hasAutoHeight: true, hasDynamicRowCount: true });
    fixture.detectChanges();

    expect(checkboxFor('hasAutoHeight').componentInstance.disabled).toBe(false);
    expect(checkboxFor('hasDynamicRowCount').componentInstance.disabled).toBe(false);
  });

  // A selection that disagrees on the automatic height, beside dynamic rows that are on everywhere.
  it('should keep the auto height disabled while it diverges and the row count is dynamic', () => {
    fixture.componentRef.setInput('combinedProperties', { hasAutoHeight: null, hasDynamicRowCount: true });
    fixture.detectChanges();

    expect(checkboxFor('hasAutoHeight').componentInstance.disabled).toBe(true);
    expect(checkboxFor('hasDynamicRowCount').componentInstance.disabled).toBe(false);
  });

  it('should hide the auto height outside expert mode', () => {
    unitServiceMock.expertMode = false;
    redraw(fixture);

    expect(findCheckbox('hasAutoHeight')).toBeUndefined();
    expect(findCheckbox('hasDynamicRowCount')).not.toBeUndefined();
  });

  // The math text area shares only rowCount and hasAutoHeight.
  it('should show only the shared controls when the text-area-only ones are absent', async () => {
    fixture.componentRef.setInput('combinedProperties', { rowCount: 4, hasAutoHeight: false });
    fixture.detectChanges();
    await fixture.whenStable(); // NgModel writes the box in a microtask

    expect(findCheckbox('hasDynamicRowCount')).toBeUndefined();
    expect(findCheckbox('showWordCount')).toBeUndefined();
    expect(inputs().length).toBe(1);
    expect(inputs()[0].nativeElement.value).toBe('4');
  });

  it('should render nothing for an element without any of the properties', () => {
    fixture.componentRef.setInput('combinedProperties', {});
    fixture.detectChanges();

    expect(checkboxes().length).toBe(0);
    expect(inputs().length).toBe(0);
  });

  /* `rowCount` becomes the `rows` attribute of the textarea, so a 0 or a negative one is not a
     count at all. Nothing enforced that before (#1164). */
  it('should refuse a row count below one', async () => {
    const emitted: { property: string; value: unknown; isInputValid?: boolean | null }[] = [];
    component.updateModel.subscribe(update => emitted.push(update));

    const input = inputs()[0];
    input.nativeElement.value = '0';
    input.nativeElement.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    input.nativeElement.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(emitted).toEqual([{ property: 'rowCount', value: 0, isInputValid: false }]);
    expect(input.nativeElement.value).toBe('3');
  });

  /* Both halves of this field were unpinned: its guard (changed from `!= null` to `!== undefined`,
     so a divergent selection is offered the field at all) and its marker. The characterization net
     cannot reach it - the field hangs on `hasDynamicRowCount`, which merges to null in every
     divergent fixture and hides it - so it has to be pinned here (#1138). */
  describe('the expected characters field on a divergent selection', () => {
    beforeEach(async () => {
      fixture.componentRef.setInput('combinedProperties', {
        rowCount: 3, hasAutoHeight: false, hasDynamicRowCount: true, expectedCharactersCount: null
      });
      fixture.detectChanges();
      await fixture.whenStable();
    });

    it('should be offered rather than hidden', () => {
      expect(inputs().length).toBe(1);
      expect(inputs()[0].nativeElement.value).toBe('');
    });

    it('should be marked as a value the selection disagrees about', () => {
      expect(fixture.nativeElement.querySelector('aspect-merged-marker mat-icon')).not.toBeNull();
    });

    it('should stay unmarked where the selection agrees', async () => {
      fixture.componentRef.setInput('combinedProperties', {
        rowCount: 3, hasAutoHeight: false, hasDynamicRowCount: true, expectedCharactersCount: 200
      });
      fixture.detectChanges();
      await fixture.whenStable();

      expect(fixture.nativeElement.querySelector('aspect-merged-marker mat-icon')).toBeNull();
    });
  });

  /* A line with a fraction is taller than the rows count it, by about half a row; the rows get no room for
     it, the author is told instead (#1703). A text area has no formulas. */
  describe('the hint on lines with fractions', () => {
    const hint = (): HTMLElement | null => fixture.nativeElement.querySelector('mat-hint');
    /** Whether the field makes room below it for all lines of its hint, rather than for one. */
    const roomForHint = (): boolean => !!fixture.nativeElement
      .querySelector('.mat-mdc-form-field-subscript-dynamic-size');
    const heightOf = (type: 'math-field' | 'text-area', hasDynamicRowCount: boolean) => ({
      type, rowCount: 3, hasAutoHeight: false, hasDynamicRowCount, expectedCharactersCount: 135
    });

    it.each([false, true])('should be given for a math field, with a dynamic row count %s', hasDynamicRowCount => {
      fixture.componentRef.setInput('combinedProperties', heightOf('math-field', hasDynamicRowCount));
      fixture.detectChanges();
      expect(hint()?.textContent).toContain('propertiesPanel.fractionRowsHint');
      // Two lines in the narrow panel; one line of room would let the second run into the field below.
      expect(roomForHint()).toBe(true);
    });

    it('should not be given for a text area', () => {
      fixture.componentRef.setInput('combinedProperties', heightOf('text-area', false));
      fixture.detectChanges();
      expect(hint()).toBeNull();
      expect(roomForHint()).toBe(false);
    });
  });
});
