import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslateModule } from '@ngx-translate/core';
import { redraw } from 'common/utils/vitest-redraw';
import {
  MergedCheckboxComponent
} from 'editor/src/app/modules/properties-panel/components/merged-checkbox/merged-checkbox.component';
import { UnitService } from 'editor/src/app/services/unit.service';
import { NumberFieldDirective } from 'editor/modules/editor-shared/directives/number-field.directive';
import {
  MergedMarkerComponent
} from 'editor/modules/editor-shared/components/merged-marker/merged-marker.component';
import {
  PropertyDivergesPipe
} from 'editor/src/app/modules/properties-panel/pipes/property-diverges.pipe';
import {
  SliderPropertiesComponent
} from './slider-properties.component';

describe('SliderPropertiesComponent', () => {
  let component: SliderPropertiesComponent;
  let fixture: ComponentFixture<SliderPropertiesComponent>;
  let emitted: { property: string; value: unknown; isInputValid?: boolean | null }[];
  let unitServiceMock: { expertMode: boolean };

  beforeEach(async () => {
    unitServiceMock = { expertMode: true };

    await TestBed.configureTestingModule({
      declarations: [SliderPropertiesComponent, MergedCheckboxComponent, NumberFieldDirective,
        MergedMarkerComponent, PropertyDivergesPipe
      ],
      imports: [
        MatTooltipModule,
        MatIconModule,
        CommonModule,
        FormsModule,
        MatCheckboxModule,
        MatFormFieldModule,
        MatInputModule,
        TranslateModule.forRoot()
      ],
      providers: [
        { provide: UnitService, useValue: unitServiceMock as unknown as UnitService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SliderPropertiesComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('combinedProperties', {
      minValue: 0,
      maxValue: 100,
      showValues: true,
      barStyle: false,
      thumbLabel: false,
      value: 42
    });
    emitted = [];
    component.updateModel.subscribe(update => emitted.push(update));
    fixture.detectChanges();
  });

  it('should render the current min and max values and the preset', () => {
    const inputs = Array.from(
      fixture.nativeElement.querySelectorAll('input[type="number"]') as NodeListOf<HTMLInputElement>
    );
    expect(inputs.map(input => input.value)).toEqual(['0', '100', '42']);
  });

  // Moved here from element-model-properties: it is gated on minValue, so it is the slider's.
  it('should emit the entered preset together with its validity', () => {
    const presetInput = Array.from(
      fixture.nativeElement.querySelectorAll('input[type="number"]') as NodeListOf<HTMLInputElement>
    )[2];
    presetInput.value = '7';
    presetInput.dispatchEvent(new Event('input'));

    expect(emitted).toEqual([{ property: 'value', value: 7, isInputValid: true }]);
  });

  it('should offer no preset for an element without a minValue', () => {
    fixture.componentRef.setInput('combinedProperties', { value: 42 });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('input[type="number"]').length).toBe(0);
  });

  it('should emit the new maximum value', () => {
    const maxValueInput = Array.from(
      fixture.nativeElement.querySelectorAll('input[type="number"]') as NodeListOf<HTMLInputElement>
    )[1];
    maxValueInput.value = '50';
    maxValueInput.dispatchEvent(new Event('input'));

    expect(emitted).toEqual([{ property: 'maxValue', value: 50, isInputValid: true }]);
  });

  /* `minValue`/`maxValue` are declared `number`. An empty number field is *valid* to Angular, so
     before #1154 nothing stopped null from being written here - unlike the position fields, this
     leaf never even checked for it. The boxes are `required` now, so an empty one is refused.

     The preset below is deliberately not treated this way: its property is `InputElementValue`,
     where null is a legitimate "no preset", so its box carries no `required`. */
  it('should refuse a maximum value left empty', async () => {
    const maxValueInput = Array.from(
      fixture.nativeElement.querySelectorAll('input[type="number"]') as NodeListOf<HTMLInputElement>
    )[1];

    maxValueInput.value = '';
    maxValueInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(emitted).toEqual([]); // still mid-edit, nothing written

    maxValueInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(emitted).toEqual([{ property: 'maxValue', value: null, isInputValid: false }]);
    expect(maxValueInput.value).toBe('100');
  });

  /* The bounds carry no `min`, and negative ones are supported. Emitting on the keystroke that
     leaves the box unparsable would write 0 and stamp it over the "-" being typed. */
  it('should let a negative minimum be typed', () => {
    const minValueInput = fixture.nativeElement.querySelector('input[type="number"]') as HTMLInputElement;

    minValueInput.value = '';
    minValueInput.dispatchEvent(new Event('input'));

    expect(emitted).toEqual([]);
  });

  it('should emit updateModel when a checkbox is toggled', () => {
    const barStyleInput = Array.from(
      fixture.nativeElement.querySelectorAll('mat-checkbox input') as NodeListOf<HTMLInputElement>
    )[1];
    barStyleInput.click();

    expect(emitted).toEqual([{ property: 'barStyle', value: true }]);
  });

  it('should hide the expert mode checkboxes in simple mode', () => {
    unitServiceMock.expertMode = false;
    redraw(fixture);

    expect(fixture.nativeElement.querySelectorAll('mat-checkbox').length).toBe(0);
    expect(fixture.nativeElement.querySelectorAll('input[type="number"]').length).toBe(3);
  });

  /* The preset is the one box here whose property is nullable, so it cannot test its value for the
     marker the way min and max do: an empty box is a legitimate "no preset", and the marker would
     have appeared for a selection that simply has none (#1167). */
  describe('the marker on the preset', () => {
    /** Template order: minimum, maximum, preset. */
    const markedBoxes = (): boolean[] => Array.from(
      fixture.nativeElement.querySelectorAll('mat-form-field') as NodeListOf<HTMLElement>
    ).map(field => !!field.querySelector('aspect-merged-marker'));

    it('should mark a diverging preset', () => {
      fixture.componentRef.setInput('combinedProperties', { ...component.combinedProperties, value: null });
      fixture.componentRef.setInput('divergingProperties', new Set(['value']));
      fixture.detectChanges();

      expect(markedBoxes()[2]).toBe(true);
    });

    it('should not mark a preset the selection agrees is unset', () => {
      fixture.componentRef.setInput('combinedProperties', { ...component.combinedProperties, value: null });
      fixture.componentRef.setInput('divergingProperties', new Set<string>());
      fixture.detectChanges();

      expect(markedBoxes()[2]).toBe(false);
    });

    /* The bounds keep reading their own value: they are declared `number`, so a null there can only
       have come from the merge, and nothing about them changed. */
    it('should still mark a diverging minimum from its value alone', () => {
      fixture.componentRef.setInput('combinedProperties', { ...component.combinedProperties, minValue: null });
      fixture.componentRef.setInput('divergingProperties', new Set<string>());
      fixture.detectChanges();

      expect(markedBoxes()[0]).toBe(true);
    });
  });
});
