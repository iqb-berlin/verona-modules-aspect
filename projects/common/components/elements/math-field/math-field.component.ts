import {
  Component, inject, Input, ChangeDetectionStrategy
} from '@angular/core';
import { MathFieldElement } from 'common/models/elements/math-field';
import { TextInputComponent } from 'common/directives/text-input-component.directive';
import { DYNAMIC_POSITIONING } from 'common/directives/dynamically-positioned.directive';

@Component({
  selector: 'aspect-math-field',
  templateUrl: './math-field.component.html',
  styleUrls: ['./math-field.component.scss'],
  host: {
    '[class.height-limited]': 'dynamicallyPositioned && elementModel.multiline && ' +
      '!elementModel.dimensions.isHeightFixed && !!elementModel.dimensions.maxHeight'
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class MathFieldComponent extends TextInputComponent {
  @Input() elementModel!: MathFieldElement;
  /** Whether the element stands in a dynamically positioned section, where alone a maximum height limits
      it (#1753). */
  dynamicallyPositioned = inject(DYNAMIC_POSITIONING);
  /** The rows the characters expected take at the width of the text, the element's less `textFrameWidth`, as
      `DynamicRowsDirective` last counted them; 0 until it has measured a width. */
  dynamicRows: number = 0;

  /** How much narrower the text runs than the element, on both sides together: the field's border (1 px)
      and padding (8 px) from the theme, and the padding of MathLive's container (4 px). Measured in the
      player: 374 px of text in an element of 400 (#1703). */
  readonly textFrameWidth: number = 26;

  /** The label is plain text, not HTML. */
  static override startsWithText(element: MathFieldElement): boolean {
    return !!element.label?.trim();
  }
}
