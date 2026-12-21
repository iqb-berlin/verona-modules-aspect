import {
  AfterViewInit,
  Directive, EventEmitter, Input, Output, QueryList
} from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ElementComponent } from './element-component.directive';

@Directive()
export abstract class CompoundElementComponent extends ElementComponent implements AfterViewInit {
  @Output() childrenAdded = new EventEmitter<ElementComponent[]>();
  @Input() parentForm!: UntypedFormGroup;
  abstract compoundChildren: QueryList<unknown>;

  ngAfterViewInit(): void {
    this.childrenAdded.emit(this.getFormElementChildrenComponents());
  }

  abstract getFormElementChildrenComponents(): ElementComponent[];

  /** The children stand in the template with their models, which stay the same objects as well. */
  override markForCheck(): void {
    super.markForCheck();
    if (this.compoundChildren) this.getFormElementChildrenComponents().forEach(child => child?.markForCheck());
  }
}
