import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ReactiveFormsModule, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { MatRadioModule } from '@angular/material/radio';
import { MatFormFieldModule } from '@angular/material/form-field';
import { Pipe, PipeTransform } from '@angular/core';
import { userEvent } from 'vitest/browser';
import {
  RadioButtonGroupElement, RadioButtonGroupProperties
} from 'common/models/elements/radio-button-group';
import { SafeResourceHTMLPipe } from 'common/pipes/safe-resource-html.pipe';
import {
  FirstLineAlignedControlDirective
} from 'common/directives/first-line-aligned-control.directive';
import { ReadOnlyGuardDirective } from 'common/directives/read-only-guard.directive';
import { redraw } from 'common/utils/vitest-redraw';
import { RadioButtonGroupComponent } from './radio-button-group.component';

@Pipe({ name: 'errorTransform', standalone: false })
class MockErrorTransformPipe implements PipeTransform {
  transform(): string { return 'Error'; }
}

describe('RadioButtonGroupComponent', () => {
  let component: RadioButtonGroupComponent;
  let fixture: ComponentFixture<RadioButtonGroupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        RadioButtonGroupComponent,
        FirstLineAlignedControlDirective,
        ReadOnlyGuardDirective,
        SafeResourceHTMLPipe,
        MockErrorTransformPipe
      ],
      imports: [
        ReactiveFormsModule,
        MatRadioModule,
        MatFormFieldModule
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RadioButtonGroupComponent);
    component = fixture.componentInstance;
    component.elementModel = new RadioButtonGroupElement({
      type: 'radio',
      id: 'test-id',
      alias: 'test-alias',
      options: [{ text: 'Option A' }, { text: 'Option B' }, { text: 'Option C' }]
    } as Partial<RadioButtonGroupProperties>);
    component.parentForm = new UntypedFormGroup({
      'test-id': new UntypedFormControl(null)
    });
    fixture.detectChanges();
  });

  /* Tab goes to the chosen option of a group and past the others. */
  it('should leave only the chosen option in the tab order for an answer that is resumed (#1903)', () => {
    const resumed = TestBed.createComponent(RadioButtonGroupComponent);
    resumed.componentInstance.elementModel = component.elementModel;
    resumed.componentInstance.parentForm = new UntypedFormGroup({
      'test-id': new UntypedFormControl(1)
    });

    resumed.detectChanges();
    resumed.detectChanges();

    const inputs: HTMLInputElement[] = Array.from(resumed.nativeElement.querySelectorAll('input[type=radio]'));
    expect(inputs.map(input => input.tabIndex)).toEqual([-1, 0, -1]);
  });

  it('should render one radio button per option', () => {
    const radioButtons = fixture.nativeElement.querySelectorAll('mat-radio-button');
    expect(radioButtons.length).toBe(3);
    expect(radioButtons[0].textContent).toContain('Option A');
  });

  it('should display the label', () => {
    component.elementModel.label = 'Test Label';
    redraw(fixture);
    const labelElement = fixture.nativeElement.querySelector('label');
    expect(labelElement.textContent).toContain('Test Label');
  });

  it('should set the form control to the option index on selection', () => {
    const radioInputs = fixture.nativeElement.querySelectorAll('input[type="radio"]');
    radioInputs[1].click();
    expect(component.elementFormControl.value).toBe(1);
  });

  it('should strike other options when strikeOtherOptions is set', () => {
    component.elementModel.strikeOtherOptions = true;
    component.elementFormControl.setValue(1);
    redraw(fixture);
    const radioButtons = fixture.nativeElement.querySelectorAll('mat-radio-button');
    expect(radioButtons[0].classList).toContain('strike');
    expect(radioButtons[1].classList).not.toContain('strike');
    expect(radioButtons[2].classList).toContain('strike');
  });

  it('should disable pointer events when readOnly', () => {
    component.elementModel.readOnly = true;
    redraw(fixture);
    const radioButton = fixture.nativeElement.querySelector('mat-radio-button');
    expect(radioButton.style.pointerEvents).toBe('none');
  });

  /* The browser moves the checked option on an arrow key by itself, so only a real key press takes the
     path of #1797; a dispatched event does not. */
  it('should keep the answer when an arrow key is pressed while read-only (#1797)', async () => {
    component.elementModel.readOnly = true;
    redraw(fixture);
    component.elementFormControl.setValue(0);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('input[type="radio"]').focus();

    await userEvent.keyboard('{ArrowDown}');

    expect(component.elementFormControl.value).toBe(0);
  });

  /* #960: which of the two alignments a task chose has to reach the option -- the class for the
     centred one, the measuring directive for the other. */
  describe('verticalButtonAlignment', () => {
    const options = (): HTMLElement[] => Array
      .from(fixture.nativeElement.querySelectorAll('mat-radio-button'));
    const directives = (): FirstLineAlignedControlDirective[] => fixture.debugElement
      .queryAll(By.directive(FirstLineAlignedControlDirective))
      .map(found => found.injector.get(FirstLineAlignedControlDirective));

    it('should align on the first line by default', () => {
      expect(options().every(option => !option.classList.contains('centered-control'))).toBe(true);
      expect(directives().every(directive => directive.firstLineAlignedControl)).toBe(true);
    });

    it('should mark every option and switch the directive off when centred', () => {
      component.elementModel.verticalButtonAlignment = 'center';
      redraw(fixture);

      expect(options().every(option => option.classList.contains('centered-control'))).toBe(true);
      expect(directives().every(directive => !directive.firstLineAlignedControl)).toBe(true);
    });
  });

  describe('startsWithText', () => {
    it('should say yes when the label begins with text', () => {
      component.elementModel.label = '<p>Frage</p>';
      expect(RadioButtonGroupComponent.startsWithText(component.elementModel)).toBe(true);
    });

    it('should say no when the label is empty or begins with a picture', () => {
      component.elementModel.label = '<p></p>';
      expect(RadioButtonGroupComponent.startsWithText(component.elementModel)).toBe(false);
      component.elementModel.label = '<img src="picture.png"><p>Frage</p>';
      expect(RadioButtonGroupComponent.startsWithText(component.elementModel)).toBe(false);
    });
  });
});
