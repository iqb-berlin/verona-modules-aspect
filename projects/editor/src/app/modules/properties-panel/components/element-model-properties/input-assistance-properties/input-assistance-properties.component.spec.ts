import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { By } from '@angular/platform-browser';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { TranslateModule } from '@ngx-translate/core';
import {
  MergedCheckboxComponent
} from 'editor/src/app/modules/properties-panel/components/merged-checkbox/merged-checkbox.component';
import {
  CombinedProperties
} from 'editor/src/app/modules/properties-panel/components/element-properties-panel/element-properties-panel.component';
import {
  InputAssistancePropertiesComponent
} from './input-assistance-properties.component';

describe('InputAssistancePropertiesComponent', () => {
  let component: InputAssistancePropertiesComponent;
  let fixture: ComponentFixture<InputAssistancePropertiesComponent>;
  let emitted: { property: string; value: unknown }[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InputAssistancePropertiesComponent, MergedCheckboxComponent],
      imports: [
        CommonModule,
        MatCheckboxModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        TranslateModule.forRoot()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(InputAssistancePropertiesComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('combinedProperties', {
      type: 'text-field',
      showSoftwareKeyboard: false,
      hideNativeKeyboard: false,
      addInputAssistanceToKeyboard: false,
      inputAssistancePreset: null,
      inputAssistancePosition: 'floating',
      inputAssistanceCustomKeys: ''
    } as unknown as CombinedProperties);
    emitted = [];
    component.updateModel.subscribe(update => emitted.push(update));
    fixture.detectChanges();
  });

  it('should render the keyboard fieldset only for elements with a software keyboard', () => {
    expect(fixture.nativeElement.querySelectorAll('fieldset').length).toBe(2);

    fixture.componentRef.setInput('combinedProperties', { type: 'button' } as unknown as CombinedProperties);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('fieldset').length).toBe(0);
  });

  it('should reset the native keyboard when no preset and no software keyboard are set', () => {
    component.updateInputAssistancePreset(null);

    expect(emitted).toEqual([
      { property: 'inputAssistancePreset', value: null },
      { property: 'hideNativeKeyboard', value: false }
    ]);
  });

  it('should keep the native keyboard setting when a preset is selected', () => {
    component.updateInputAssistancePreset('numbers');

    expect(emitted).toEqual([{ property: 'inputAssistancePreset', value: 'numbers' }]);
  });

  it('should hide the native keyboard when the software keyboard is enabled', () => {
    component.updateShowSoftwareKeyboard(true);

    expect(emitted).toEqual([
      { property: 'showSoftwareKeyboard', value: true },
      { property: 'hideNativeKeyboard', value: true }
    ]);
  });

  it('should restore the native keyboard when the software keyboard is disabled without a preset', () => {
    component.updateShowSoftwareKeyboard(false);

    expect(emitted).toEqual([
      { property: 'showSoftwareKeyboard', value: false },
      { property: 'hideNativeKeyboard', value: false }
    ]);
  });

  /* Outside 'custom' the checkbox shows what the preset brings; the chemistry layout has no
     backspace key, and the checkbox showed one (#1884). */
  it('should show the backspace key checked only for presets that have one', () => {
    const backspaceChecked = (preset: string): boolean | undefined => {
      fixture.componentRef.setInput('combinedProperties', {
        ...component.combinedProperties, inputAssistancePreset: preset, hasBackspaceKey: false
      } as unknown as CombinedProperties);
      fixture.detectChanges();
      const checkbox = fixture.debugElement.queryAll(By.directive(MergedCheckboxComponent))
        .find(debugElement => (debugElement.nativeElement as HTMLElement).textContent
          ?.includes('propertiesPanel.hasBackspaceKey'));
      return (checkbox?.query(By.css('input[type="checkbox"]')).nativeElement as HTMLInputElement | undefined)
        ?.checked;
    };

    expect(backspaceChecked('numbers')).toBe(true);
    expect(backspaceChecked('french')).toBe(false);
    expect(backspaceChecked('chemicalEquation')).toBe(false);
  });

  it('should emit the custom keys of a custom preset', () => {
    fixture.componentRef.setInput('combinedProperties', {
      type: 'text-field',
      showSoftwareKeyboard: false,
      inputAssistancePreset: 'custom',
      inputAssistancePosition: 'right',
      inputAssistanceCustomKeys: 'abc'
    } as unknown as CombinedProperties);
    fixture.detectChanges();

    const customKeysInput = fixture.debugElement
      .query(By.css('input[type="text"]')).nativeElement as HTMLInputElement;
    expect(customKeysInput.value).toBe('abc');

    customKeysInput.value = 'xyz';
    customKeysInput.dispatchEvent(new Event('input'));

    expect(emitted).toEqual([{ property: 'inputAssistanceCustomKeys', value: 'xyz' }]);
  });
});
