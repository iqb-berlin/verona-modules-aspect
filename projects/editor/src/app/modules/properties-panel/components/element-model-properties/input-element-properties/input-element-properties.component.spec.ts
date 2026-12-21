import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslateModule } from '@ngx-translate/core';
import { redraw } from 'common/utils/vitest-redraw';
import { UnitService } from 'editor/src/app/services/unit.service';
import { SelectionService } from 'editor/src/app/services/selection.service';
import { UIElementType } from 'common/models/ui-element-interfaces';
import {
  MergedCheckboxComponent
} from 'editor/src/app/modules/properties-panel/components/merged-checkbox/merged-checkbox.component';
import { Merged } from 'editor/src/app/modules/properties-panel/models/merged-properties';
import {
  InputElementPropertiesComponent, PanelInputElementProperties
} from './input-element-properties.component';

describe('InputElementPropertiesComponent', () => {
  let component: InputElementPropertiesComponent;
  let fixture: ComponentFixture<InputElementPropertiesComponent>;
  let emitted: { property: string; value: unknown }[];
  let unitServiceMock: { expertMode: boolean };
  let selectionServiceMock: { onlyCompoundChildrenSelected: boolean };

  beforeEach(async () => {
    unitServiceMock = { expertMode: true };
    selectionServiceMock = { onlyCompoundChildrenSelected: false };

    await TestBed.configureTestingModule({
      declarations: [InputElementPropertiesComponent, MergedCheckboxComponent],
      imports: [
        CommonModule,
        MatCheckboxModule,
        MatFormFieldModule,
        MatInputModule,
        TranslateModule.forRoot()
      ],
      providers: [
        { provide: UnitService, useValue: unitServiceMock as unknown as UnitService },
        { provide: SelectionService, useValue: selectionServiceMock as unknown as SelectionService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(InputElementPropertiesComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('combinedProperties', {
      label: 'Frage 1',
      readOnly: false,
      required: false,
      requiredWarnMessage: 'Pflichtfeld'
    });
    emitted = [];
    component.updateModel.subscribe(update => emitted.push(update));
    fixture.detectChanges();
  });

  it('should render the current label', () => {
    const labelInput = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    expect(labelInput.value).toBe('Frage 1');
  });

  /* A gap or a cell draws no label for a dropdown, a text field or a text area; the checkbox's label
     goes into its coding there as well (#1895). */
  it('should offer a label for a child of a cloze or table only to a checkbox', () => {
    const labelShownFor = (type: UIElementType | null): boolean => {
      fixture.componentRef.setInput('combinedProperties', { ...component.combinedProperties, type });
      fixture.detectChanges();
      return fixture.nativeElement.querySelector('textarea') !== null;
    };

    expect(labelShownFor('dropdown')).toBe(true);
    selectionServiceMock.onlyCompoundChildrenSelected = true;
    expect(labelShownFor('dropdown')).toBe(false);
    expect(labelShownFor('text-field')).toBe(false);
    expect(labelShownFor('checkbox')).toBe(true);
    // Children of different types, one of which may be a checkbox.
    expect(labelShownFor(null)).toBe(true);
  });

  it('should emit the edited label', () => {
    const labelInput = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    labelInput.value = 'Frage 2';
    labelInput.dispatchEvent(new Event('input'));

    expect(emitted).toEqual([{ property: 'label', value: 'Frage 2' }]);
  });

  it('should emit updateModel when readOnly is toggled', () => {
    const readOnlyInput = fixture.nativeElement.querySelector('mat-checkbox input') as HTMLInputElement;
    readOnlyInput.click();

    expect(emitted).toEqual([{ property: 'readOnly', value: true }]);
  });

  it('should hide the required field settings in simple mode', () => {
    expect(fixture.nativeElement.querySelectorAll('mat-checkbox').length).toBe(2);

    unitServiceMock.expertMode = false;
    redraw(fixture);

    expect(fixture.nativeElement.querySelectorAll('mat-checkbox').length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('input[type="text"]').length).toBe(0);
  });

  /* The player requires an empty field with a minimum length or a pattern too, and shows this message there. */
  it('should let the required warn message be edited with required, a minimum length or a pattern (#1893)', () => {
    const warnMessageDisabledWith = (properties: Merged<PanelInputElementProperties>): boolean => {
      fixture.componentRef.setInput('combinedProperties', {
        readOnly: false, required: false, requiredWarnMessage: 'Pflichtfeld', ...properties
      });
      fixture.detectChanges();
      return (fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement).disabled;
    };

    expect(warnMessageDisabledWith({})).toBe(true);
    // 0 and an empty pattern mean no check.
    expect(warnMessageDisabledWith({ minLength: 0, pattern: '' })).toBe(true);
    expect(warnMessageDisabledWith({ required: true })).toBe(false);
    expect(warnMessageDisabledWith({ minLength: 3 })).toBe(false);
    expect(warnMessageDisabledWith({ pattern: '[0-9]+' })).toBe(false);
  });

  it('should omit the label field for elements without a label', () => {
    fixture.componentRef.setInput('combinedProperties', { readOnly: false, required: false });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('textarea')).toBeNull();
  });
});
