// eslint-disable-next-line max-classes-per-file
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { MatRadioModule } from '@angular/material/radio';
import { MatFormFieldModule } from '@angular/material/form-field';
import {
  Component, Input, Pipe, PipeTransform,
  ChangeDetectionStrategy
} from '@angular/core';
import { userEvent } from 'vitest/browser';
import {
  RadioButtonGroupComplexElement, RadioButtonGroupComplexProperties
} from 'common/models/elements/radio-button-group-complex';
import { DragNDropValueObject, TextImageLabel } from 'common/models/label-interfaces';
import { SafeResourceHTMLPipe } from 'common/pipes/safe-resource-html.pipe';
import { ReadOnlyGuardDirective } from 'common/directives/read-only-guard.directive';
import { redraw } from 'common/utils/vitest-redraw';
import { RadioGroupImagesComponent } from './radio-group-images.component';

@Component({
  selector: 'aspect-text-image-panel',
  template: '<span>{{label.text}}</span>',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
class MockTextImagePanelComponent {
  @Input() label!: TextImageLabel | DragNDropValueObject;
  @Input() hideContent: boolean = false;
}

@Pipe({ name: 'errorTransform', standalone: false })
class MockErrorTransformPipe implements PipeTransform {
  transform(): string { return 'Error'; }
}

describe('RadioGroupImagesComponent', () => {
  let component: RadioGroupImagesComponent;
  let fixture: ComponentFixture<RadioGroupImagesComponent>;

  const createOption = (text: string): TextImageLabel => ({
    text,
    imgSrc: null,
    imgFileName: '',
    imgPosition: 'above'
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        RadioGroupImagesComponent,
        MockTextImagePanelComponent,
        MockErrorTransformPipe,
        SafeResourceHTMLPipe,
        ReadOnlyGuardDirective
      ],
      imports: [
        ReactiveFormsModule,
        MatRadioModule,
        MatFormFieldModule
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RadioGroupImagesComponent);
    component = fixture.componentInstance;
    component.elementModel = new RadioButtonGroupComplexElement({
      type: 'radio-group-images',
      id: 'test-id',
      alias: 'test-alias',
      options: [createOption('Option A'), createOption('Option B'), createOption('Option C')]
    } as Partial<RadioButtonGroupComplexProperties>);
    component.parentForm = new UntypedFormGroup({
      'test-id': new UntypedFormControl(null)
    });
    fixture.detectChanges();
  });

  it('should render one radio button with a text image panel per option', () => {
    const radioButtons = fixture.nativeElement.querySelectorAll('mat-radio-button');
    expect(radioButtons.length).toBe(3);
    expect(radioButtons[1].querySelector('aspect-text-image-panel').textContent).toContain('Option B');
  });

  /* Angular Material 22 turned the label of a radio button from a `label` into a `span`; the stylesheet still
     selected `label`, so Material's `margin-right: auto` moved every label to the left of its button. */
  it('should centre each label above its radio button (#1787)', () => {
    const centre = (element: Element): number => {
      const box = element.getBoundingClientRect();
      return box.left + box.width / 2;
    };
    const radioButtons: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('mat-radio-button'));
    radioButtons.forEach(radioButton => {
      const label = radioButton.querySelector('aspect-text-image-panel') as HTMLElement;
      const button = radioButton.querySelector('.mdc-radio') as HTMLElement;
      expect(Math.abs(centre(label) - centre(button))).toBeLessThan(1);
    });
  });

  /* Since Angular Material 22 the box around label and button is a `label`, so wherever that box reaches, a
     click selects the option. As wide as its column, it reached the empty space beside the label (#1787). */
  it('should not select an option on a click beside its label (#1787)', () => {
    const radioButton: HTMLElement = fixture.nativeElement.querySelector('mat-radio-button');
    const column = radioButton.getBoundingClientRect();
    const label = (radioButton.querySelector('aspect-text-image-panel') as HTMLElement).getBoundingClientRect();
    expect(label.left - column.left).toBeGreaterThan(10);
    const before = component.elementFormControl.value;

    (document.elementFromPoint(column.left + 5, label.top + label.height / 2) as HTMLElement).click();

    expect(component.elementFormControl.value).toBe(before);
  });

  it('should distribute options according to itemsPerRow', () => {
    component.elementModel.itemsPerRow = 2;
    redraw(fixture);
    const radioGroup = fixture.nativeElement.querySelector('mat-radio-group');
    expect(radioGroup.style.gridTemplateColumns).toBe('repeat(2, 1fr)');
  });

  it('should distribute all options in one row if itemsPerRow is not set', () => {
    component.elementModel.itemsPerRow = null;
    redraw(fixture);
    const radioGroup = fixture.nativeElement.querySelector('mat-radio-group');
    expect(radioGroup.style.gridTemplateColumns).toBe('repeat(3, 1fr)');
  });

  it('should set the form control to the option index on selection', () => {
    const radioInputs = fixture.nativeElement.querySelectorAll('input[type="radio"]');
    radioInputs[2].click();
    expect(component.elementFormControl.value).toBe(2);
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

  describe('startsWithText', () => {
    it('should say yes when the label begins with text', () => {
      component.elementModel.label = '<p>Frage</p>';
      expect(RadioGroupImagesComponent.startsWithText(component.elementModel)).toBe(true);
    });

    it('should say no when the label is empty or begins with a picture', () => {
      component.elementModel.label = '<p></p>';
      expect(RadioGroupImagesComponent.startsWithText(component.elementModel)).toBe(false);
      component.elementModel.label = '<img src="picture.png"><p>Frage</p>';
      expect(RadioGroupImagesComponent.startsWithText(component.elementModel)).toBe(false);
    });
  });
});
