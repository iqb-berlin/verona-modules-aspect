import {
  Component, Input, QueryList, ViewChildren,
  ChangeDetectionStrategy
} from '@angular/core';
import { CompoundElementComponent } from 'common/directives/compound-element.directive';
import { ElementComponent } from 'common/directives/element-component.directive';
import { LikertElement } from 'common/models/elements/likert';
import {
  LikertRadioButtonGroupComponent
} from 'common/components/likert-radio-button-group/likert-radio-button-group.component';

@Component({
  selector: 'aspect-likert',
  templateUrl: './likert.component.html',
  styleUrls: ['./likert.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class LikertComponent extends CompoundElementComponent {
  @ViewChildren(LikertRadioButtonGroupComponent) compoundChildren!: QueryList<LikertRadioButtonGroupComponent>;
  @Input() elementModel!: LikertElement;

  /** The label is plain text, not HTML. */
  static override startsWithText(element: LikertElement): boolean {
    return !!element.label?.trim();
  }

  getFormElementChildrenComponents(): ElementComponent[] {
    return this.compoundChildren.toArray();
  }
}
