import {
  ChangeDetectorRef, Component, ElementRef, EventEmitter, inject, Input, OnInit, Output, QueryList, ViewChild,
  ViewChildren,
  ChangeDetectionStrategy
} from '@angular/core';
import { TextAreaMathElement, TextAreaMath } from 'common/models/elements/text-area-math';
import { AreaSegmentComponent } from 'common/components/area-segment/area-segment.component';
import { BehaviorSubject } from 'rxjs';
import { RangeSelectionService } from 'common/services/range-selection.service';
import { TextInputComponent } from 'common/directives/text-input-component.directive';
import { DYNAMIC_POSITIONING } from 'common/directives/dynamically-positioned.directive';

@Component({
  selector: 'aspect-text-area-math',
  templateUrl: './text-area-math.component.html',
  styleUrls: ['./text-area-math.component.scss'],
  host: {
    '[class.height-limited]':
      'dynamicallyPositioned && !elementModel.dimensions.isHeightFixed && !!elementModel.dimensions.maxHeight'
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class TextAreaMathComponent extends TextInputComponent implements OnInit {
  @Input() elementModel!: TextAreaMathElement;
  @Input() mathInputFocusIn: EventEmitter<FocusEvent> = new EventEmitter();
  @Output() mathInputFocusOut: EventEmitter<FocusEvent> = new EventEmitter();
  @ViewChildren('segment') segmentComponents!: QueryList<AreaSegmentComponent>;
  @ViewChild('textArea') textArea!: ElementRef;
  /** Whether the element stands in a dynamically positioned section, where alone a maximum height limits
      it (#1753). */
  dynamicallyPositioned = inject(DYNAMIC_POSITIONING);

  segments: TextAreaMath[] = [];
  selectedFocus: BehaviorSubject<number> = new BehaviorSubject<number>(0);
  /**
   * Whether the last press beside the text came from a finger or a pen. It decides when `selectLastSegment`
   * focuses and whether `keepFocusAfterTouch` cancels the mousedown.
   */
  private pressedWithoutMouse: boolean = false;

  constructor(elementRef: ElementRef, private changeDetectorRef: ChangeDetectorRef) {
    super(elementRef);
  }

  ngOnInit(): void {
    super.ngOnInit();
    if (this.parentForm) this.segments = [...this.elementFormControl.value];
  }

  private addStartSegment() {
    this.segments.push({
      type: 'text',
      value: ''
    });
    super.setElementValue([...this.segments]);
  }

  addFormula() {
    if (this.segments.length === 0) {
      this.addStartSegment();
      // wait for rendering of segments
      setTimeout(() => this.addNewSegments());
    } else {
      this.addNewSegments();
    }
  }

  private getSelectedInputRange(): Range {
    const range = RangeSelectionService.getRange();
    if (this.segmentComponents.length > 0 &&
      (!range || !RangeSelectionService.isRangeInside(range, this.textArea.nativeElement))) {
      RangeSelectionService
        .setRange(this.segmentComponents.toArray()[this.selectedFocus.value].inputComponent.inputRef.nativeElement);
    }
    return RangeSelectionService.getRange() as Range;
  }

  private addNewSegments() {
    this.segments = [...this.elementFormControl.value];
    const range = this.getSelectedInputRange();
    const segmentIndex = this.selectedFocus.value;
    let newSegmentIndex = segmentIndex + 1;
    const selectedType = this.segments[this.selectedFocus.value].type;
    const currentSegment = this.segmentComponents.toArray()[segmentIndex];
    if (selectedType === 'text' && currentSegment) {
      const content = range.endContainer.parentElement?.textContent || '';
      const { start, end } = RangeSelectionService
        .getSelectionRange(range, currentSegment.inputComponent.inputRef.nativeElement);
      if (content.length === start) {
        this.addSegments(false, true, segmentIndex, '', '');
      } else {
        const startContent = content.slice(0, start);
        const endContent = content.slice(end);
        this.segments[segmentIndex].value = startContent;
        this.addSegments(false, true, segmentIndex, '', endContent);
      }
    } else {
      newSegmentIndex += 1;
      this.addSegments(true, false, segmentIndex, '', '');
    }
    super.setElementValue([...this.segments]);
    // wait for rendering of segments and keyboard animation
    setTimeout(() => this.updateFocus(newSegmentIndex), 250);
  }

  private updateFormControl(value: TextAreaMath[]): void {
    super.setElementValue(value);
  }

  private addSegments(
    addStartContent: boolean,
    addEndContent: boolean,
    segmentIndex: number,
    startContent: string,
    endContent: string) {
    const targetSegmentIndex = addStartContent ? segmentIndex + 2 : segmentIndex + 1;
    if (addStartContent) this.segments.splice(targetSegmentIndex - 1, 0, { type: 'text', value: startContent });
    this.segments.splice(targetSegmentIndex, 0, { type: 'math', value: '' });
    if (addEndContent) this.segments.splice(targetSegmentIndex + 1, 0, { type: 'text', value: endContent });
  }

  removeSegment(index: number) {
    const segments: TextAreaMath[] = [...this.elementFormControl.value];
    if (segments[index] && segments[index].type === 'math') {
      segments.splice(index, 1);
      // The caret goes where the formula was: behind the text before it, read before the text after it joins (#1711)
      const offset = segments[index - 1].value.length;
      segments[index - 1].value += segments[index].value;
      segments.splice(index, 1);
      this.segments = segments;
      super.setElementValue([...this.segments]);
      // wait for rendering of segments
      setTimeout(() => this.updateFocus(index - 1, offset));
    }
  }

  onValueChanged(value: { index: number; value: string }): void {
    const segments = [...this.elementFormControl.value];
    super.setElementValue(
      segments
        .map((segment, index) => ({
          ...value.index === index ? { type: segment.type, value: value.value } : segment
        })));
  }

  private setSegmentValue(value: { index: number; value: string }) {
    this.segments[value.index].value = value.value;
    const elementFormControlValue = [...this.elementFormControl.value];
    elementFormControlValue[value.index].value = value.value;
    this.updateFormControl([...elementFormControlValue]);
    this.segmentComponents.get(value.index)?.showValue(value.value);
  }

  setElementValue(value: string, remove?: boolean): void {
    if (remove) {
      this.removeSegment(this.selectedFocus.value - 1);
    } else {
      this.setSegmentValue({ index: this.selectedFocus.value, value: value });
    }
  }

  private updateFocus(index: number, offset?: number): void {
    this.segmentComponents.toArray()[index].setFocus(offset);
  }

  /**
   * Puts the caret into the last segment after a press beside the text.
   * A finger or a pen focuses at once, while the browser still handles the touch: iPadOS shows the caret
   * only for a focus set then, a focus from a timer gets the IQB keyboard but no caret (#1218). A mouse
   * focuses after a timer: behind its own mousedown, which would otherwise take the focus away again
   * (see `keepFocusAfterTouch` for the mousedown that follows a finger), and after the change detection
   * that renders a segment just added.
   * Not in a read-only area: the segment it adds to an empty one is a value, and reported the area as
   * answered after a mere click.
   * Nor on the area's scrollbar, which the browser counts as part of the area: the focus would scroll the
   * last segment into view while the thumb is dragged elsewhere (#1753). The mousedown that follows is the
   * scrollbar's as well, whatever pressed before, and `keepFocusAfterTouch` leaves it alone.
   */
  selectLastSegment(event: PointerEvent) {
    if (this.elementModel.readOnly) return;
    const onScrollbar = this.isOnScrollbar(event);
    this.pressedWithoutMouse = !onScrollbar && event.pointerType !== 'mouse';
    if (onScrollbar) return;
    if (this.segments.length === 0) {
      this.addStartSegment();
    }
    if (this.pressedWithoutMouse) {
      // render a segment just added
      this.changeDetectorRef.detectChanges();
      this.updateFocus(this.segments.length - 1);
    } else {
      setTimeout(() => this.updateFocus(this.segments.length - 1));
    }
  }

  /** Whether the press is right of the area's content and padding, where a vertical scrollbar sits. */
  private isOnScrollbar(event: PointerEvent): boolean {
    const area: HTMLElement = this.textArea.nativeElement;
    return event.clientX >= area.getBoundingClientRect().left + area.clientLeft + area.clientWidth;
  }

  /**
   * On touch the browser sends the compatibility mousedown only once the finger lifts -- after
   * `selectLastSegment` has put the caret into a segment. A mousedown on this area, which cannot be
   * focused, then takes the focus away again, and the on-screen keyboard opened and closed at once on
   * Android (#1218). Cancelling that mousedown keeps the focus. Cancelling the pointerdown instead
   * suppresses the mousedown in Chrome 151, but not in Chromium 138 (Electron 37, where the e2e tests
   * run), so the mousedown itself is what is cancelled.
   * A pen is treated like a finger. A mouse sends its mousedown before the segment is focused, so it
   * is left alone, and so is a press on a segment: there the browser places the caret itself.
   */
  keepFocusAfterTouch(event: MouseEvent): void {
    if (this.pressedWithoutMouse && !(event.target as Element).closest('aspect-text-area-math-segment')) {
      event.preventDefault();
    }
  }
}
