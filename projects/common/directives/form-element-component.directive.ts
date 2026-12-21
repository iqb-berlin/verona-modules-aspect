import {
  afterNextRender, Directive, ElementRef, Input, OnDestroy, OnInit
} from '@angular/core';
import { FormSubmittedEvent, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { ElementComponent } from './element-component.directive';

@Directive()
export abstract class FormElementComponent extends ElementComponent implements OnInit, OnDestroy {
  @Input() parentForm!: UntypedFormGroup;
  elementFormControl!: UntypedFormControl;
  private formElementUnsubscribe = new Subject<void>();

  constructor(elementRef: ElementRef) {
    super(elementRef);
    /* What a template asks a control inside it for is there only once that one has been drawn: whether the field
       holds an answer, which crosses the word out in a spell-correct, and which option of a group is chosen, which
       takes the others out of the tab order. A resumed answer is there from the start, so nothing else would have
       it drawn again (#1903). */
    afterNextRender(() => this.markForCheck());
  }

  ngOnInit(): void {
    this.elementFormControl = this.parentForm ?
      this.parentForm.controls[this.elementModel.id] as UntypedFormControl :
      new UntypedFormControl(this.elementModel.value);
    /* The templates read the value, the errors and whether the field was touched from the control, and the player
       changes all three from outside: with its keyboards, and when the host refuses to leave the unit. */
    this.elementFormControl?.events
      .pipe(takeUntil(this.formElementUnsubscribe))
      .subscribe(() => this.markForCheck());
    // Enter in a field submits its form, and Material shows the errors of a submitted form without a touch.
    this.parentForm?.events
      .pipe(
        filter(event => event instanceof FormSubmittedEvent),
        takeUntil(this.formElementUnsubscribe)
      )
      .subscribe(() => this.markForCheck());
  }

  /**
   * The second parameter belongs to the signature subclasses override - TextAreaMathComponent
   * reads it - so the base keeps it and ignores it.
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  setElementValue(value: unknown, option?: unknown): void {
    this.elementFormControl.setValue(value);
  }

  ngOnDestroy(): void {
    this.formElementUnsubscribe.next();
    this.formElementUnsubscribe.complete();
  }
}
