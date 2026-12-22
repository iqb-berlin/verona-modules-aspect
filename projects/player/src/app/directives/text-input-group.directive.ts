import { Directive, OnDestroy, signal } from '@angular/core';
import { ElementFormGroupDirective } from 'player/src/app/directives/element-form-group.directive';
import { InputElement, TextInputElement, UIElement } from 'common/models/elements/element';
import { ElementComponent } from 'common/directives/element-component.directive';
import { FormElementComponent } from 'common/directives/form-element-component.directive';
import { Subscription } from 'rxjs';
import { DeviceService } from 'player/src/app/services/device.service';
import { KeypadService } from 'player/src/app/services/keypad.service';
import { KeyboardService } from 'player/src/app/services/keyboard.service';
import { TextInputComponentType } from 'player/src/app/models/text-input-component.type';
import { RangeSelectionService } from 'common/services/range-selection.service';
import { MathfieldElement } from 'mathlive';
import { MathKeyboardService } from 'player/src/app/services/math-keyboard.service';
import {
  KeyInputRestrictionService
} from 'player/modules/key-input/services/key-input-restriction.service';
import { KeyLayout } from 'player/modules/key-input/configs/key-layout';
import { HasReturnKeyPipe } from 'player/src/app/pipes/has-return-key.pipe';
import { MathFieldComponent } from 'common/components/elements/math-field/math-field.component';
import { TextAreaComponent } from 'common/components/elements/text-area/text-area.component';
import { WordCounter } from 'player/src/app/classes/word-counter';
import { CaretScroller } from 'player/src/app/classes/caret-scroller';
import { EditableLineBreak } from 'common/utils/editable-line-break';
import { filter, startWith, takeUntil } from 'rxjs/operators';

@Directive()
export abstract class TextInputGroupDirective extends ElementFormGroupDirective implements OnDestroy {
  /* A signal, because the floating keypad of the group opens by it, and it is set when the keypad's pause is
     over, after the focus event that started it (#1903). */
  private readonly keypadOpen = signal(false);
  inputElement!: HTMLTextAreaElement | HTMLInputElement | HTMLElement;
  /** The field this component put under key restriction, kept to release exactly that one again. */
  private restrictedInputElement?: HTMLElement;
  /**
   * Counts the toggles of keyboard and keypad, one for each focus and blur of a field that uses them. Only the
   * toggle of the latest one subscribes or drops the keys when its pause is over. One before it acted on the
   * state of a field the focus has left since: in a cloze, a gap tapped right before the next one subscribed
   * the keys again and got the text of the next gap written into it, and the blur of a gap tapped again
   * dropped the keys it had taken back (#1710).
   */
  private keyToggles: number = 0;

  /** Whether the keypad is open for a field of this group -- the floating keypad beside it shows only then. */
  get isKeypadOpen(): boolean {
    return this.keypadOpen();
  }

  set isKeypadOpen(isOpen: boolean) {
    this.keypadOpen.set(isOpen);
  }

  keypadEnterKeySubscription!: Subscription;
  keypadDeleteCharactersSubscription!: Subscription;
  keypadSelectSubscription!: Subscription;
  keyboardEnterKeySubscription!: Subscription;
  keyboardDeleteCharactersSubscription!: Subscription;

  abstract deviceService: DeviceService;
  abstract keypadService: KeypadService;
  abstract keyboardService: KeyboardService;
  abstract mathKeyboardService: MathKeyboardService;
  abstract keyInputRestrictionService: KeyInputRestrictionService;

  /**
   * Keeps the word count of a text area up to date, if its element asks for one. The component only
   * reserves the strip; the count follows the form control, so text the software keyboard or the
   * keypad inserts through `setElementValue` is counted like typed text.
   */
  manageWordCount(textArea: TextAreaComponent): void {
    if (!textArea.elementModel.showWordCount) return;
    const control = textArea.elementFormControl;
    control.valueChanges
      .pipe(startWith(control.value), takeUntil(this.ngUnsubscribe))
      .subscribe((value: string | null) => textArea.wordCount.set(WordCounter.count(value ?? '')));
  }

  // eslint-disable-next-line class-methods-use-this
  onPaste(event: ClipboardEvent, elementModel: UIElement): void {
    if (elementModel.isLimitedToMaxLength && elementModel.maxLength) {
      const inputElement = event.target as HTMLInputElement;
      const pastedText = event.clipboardData?.getData('text/plain') || '';
      if (!pastedText || (TextInputGroupDirective
        .calculateExpectedTextLength(inputElement, pastedText) > (elementModel.maxLength as number))) {
        event.preventDefault();
      }
    }
  }

  /**
   * Holds text dragged into the field to what a paste is held to: a field restricted to its input assistance
   * takes none, a field limited to its maximum length none that makes it longer (#1940). The drop is refused,
   * not shortened. `dropEffect` goes to `none` first: by the HTML specification it decides whether the field
   * the text came from deletes it. Chromium and WebKit keep it there for a cancelled drop anyway.
   */
  // eslint-disable-next-line class-methods-use-this
  onDrop(event: DragEvent, elementModel: UIElement): void {
    const inputElement = event.target as HTMLInputElement | HTMLTextAreaElement;
    const droppedText = event.dataTransfer?.getData('text/plain') || '';
    const restricted = !!elementModel.restrictedToInputAssistanceChars &&
      TextInputGroupDirective.hasInputAssistance(elementModel as InputElement);
    const tooLong = !!elementModel.isLimitedToMaxLength && !!elementModel.maxLength &&
      (!droppedText || TextInputGroupDirective.calculateLengthAfterDrop(inputElement, droppedText,
                                                                        event.dataTransfer?.dropEffect) >
        (elementModel.maxLength as number));
    if (restricted || tooLong) {
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'none';
      event.preventDefault();
    }
  }

  /**
   * Text moved within the field itself leaves its length as it is: it is the field's selection, and the field
   * still has the focus while it is dragged. WebKit reports a move with `dropEffect` `none`, so only a copy,
   * which Chromium reports as such, counts in full. The field's selection is not replaced by a drop.
   */
  private static calculateLengthAfterDrop(inputElement: HTMLInputElement | HTMLTextAreaElement,
                                          droppedText: string, dropEffect?: string): number {
    const selectedText = inputElement.value
      .substring(inputElement.selectionStart || 0, inputElement.selectionEnd || 0);
    const movedWithin = inputElement.ownerDocument.activeElement === inputElement &&
      selectedText === droppedText && dropEffect !== 'copy';
    return inputElement.value.length + (movedWithin ? 0 : droppedText.length);
  }

  private static calculateExpectedTextLength(inputElement: HTMLInputElement, newText: string): number {
    const selectionStart = inputElement.selectionStart || 0;
    const selectionEnd = inputElement.selectionEnd || 0;
    const selectedText = inputElement.value.substring(selectionStart, selectionEnd);
    return inputElement.value.length - selectedText.length + newText.length;
  }

  /** Whether the field offers its input assistance, on the keypad or in the on-screen keyboard. Not a read-only
      field, as little as it gets the on-screen keyboard: the keys write through `setElementValue`, which a
      read-only field does not stop. */
  private static hasInputAssistance(elementModel: InputElement): boolean {
    return !!elementModel.inputAssistancePreset && !elementModel.readOnly;
  }

  private shallOpenKeypad(elementModel: InputElement): boolean {
    return TextInputGroupDirective.hasInputAssistance(elementModel) &&
      !(elementModel.showSoftwareKeyboard &&
        elementModel.addInputAssistanceToKeyboard &&
        this.deviceService.isMobileWithoutHardwareKeyboard);
  }

  async toggleKeyInput(focusedTextInput: { inputElement: HTMLElement; focused: boolean },
                       elementComponent: TextInputComponentType | MathFieldComponent): Promise<void> {
    const isMathInput = focusedTextInput.inputElement instanceof MathfieldElement;
    const promises: Promise<boolean>[] = [];
    if (focusedTextInput.focused) {
      this.keyboardService.keyTarget = focusedTextInput.inputElement;
      this.keypadService.keyTarget = focusedTextInput.inputElement;
    }
    if (isMathInput) {
      this.mathKeyboardService
        .toggle(focusedTextInput as { inputElement: MathfieldElement; focused: boolean }, elementComponent);
      this.forceCloseKeyboard();
    } else if (!(elementComponent instanceof MathFieldComponent)) {
      this.updateKeyInputRestriction(focusedTextInput, elementComponent.elementModel);
      const { elementModel } = elementComponent;
      const usesKeyboard = elementModel.showSoftwareKeyboard && !elementModel.readOnly;
      const usesKeypad = this.shallOpenKeypad(elementModel);
      if (focusedTextInput.focused) {
        this.takeKeys(focusedTextInput.inputElement, elementComponent, usesKeyboard, usesKeypad);
      }
      if (usesKeyboard) {
        promises.push(this.keyboardService
          .toggleAsync(focusedTextInput, elementComponent, this.deviceService.isMobileWithoutHardwareKeyboard));
      }
      if (usesKeypad) {
        promises.push(this.keypadService.toggleAsync(focusedTextInput, elementComponent));
      }
      if (promises.length) {
        this.keyToggles += 1;
        const toggle = this.keyToggles;
        await Promise.all(promises)
          .then(() => {
            if (toggle !== this.keyToggles) return;
            if (!this.keyboardService.isOpen) {
              this.unsubscribeFromKeyboardEvents();
            } else if (focusedTextInput.focused) {
              this.subscribeForKeyboardEvents(elementComponent.elementModel, elementComponent);
            }
            if (!this.keypadService.isOpen) {
              this.unsubscribeFromKeypadEvents();
            } else if (focusedTextInput.focused) {
              this.subscribeForKeypadEvents(elementComponent.elementModel, elementComponent);
            }
            this.isKeypadOpen = this.keypadService.isOpen;
            if (this.keyboardService.isOpen || this.keypadService.isOpen) {
              this.forceCloseMathKeyboard();
            }
          });
      }
    }
  }

  /**
   * Hands the keys to a field the moment it takes the focus, rather than once the keyboard or keypad has
   * opened for it after the pause of `toggleAsync`. An aid that is open already -- it stays open from one
   * field to the next -- passes its keys on at once (#1710).
   */
  private takeKeys(inputElement: HTMLElement, elementComponent: TextInputComponentType,
                   usesKeyboard: boolean, usesKeypad: boolean): void {
    this.inputElement = this.getInputElement(inputElement);
    /* Until the pause is over, the aid still shows the keys of the element before. A field restricted to its
       input assistance takes only its own characters from them (enterKey, KeyInputRestrictionService.allows). */
    if (usesKeyboard && this.keyboardService.isOpen) {
      this.subscribeForKeyboardEvents(elementComponent.elementModel, elementComponent);
    }
    if (usesKeypad && this.keypadService.isOpen) {
      this.subscribeForKeypadEvents(elementComponent.elementModel, elementComponent);
    }
  }

  /** Bound to the focus, not to the keypad: the keypad opens 100 ms later (KeypadService.toggleAsync,
     debouncing its animation) and used to register the keydown listener only once its view existed.
     Everything typed in between reached the field unchecked, so typing fast enough put forbidden
     characters into a restricted field (#1143). The restriction follows the input assistance, not the
     keypad: on a tablet the assistance sits in the on-screen keyboard (`addInputAssistanceToKeyboard`),
     no keypad opens, and the letters of that keyboard went into the field unchecked (#1710). */
  private updateKeyInputRestriction(focusedTextInput: { inputElement: HTMLElement; focused: boolean },
                                    elementModel: TextInputElement): void {
    if (focusedTextInput.focused &&
      elementModel.restrictedToInputAssistanceChars &&
      TextInputGroupDirective.hasInputAssistance(elementModel)) {
      /* The same rule the keypad uses to decide whether it offers a Return key, so it cannot offer
         one the restriction blocks. */
      const hasReturnKey = new HasReturnKeyPipe().transform(elementModel);
      this.restrictedInputElement = focusedTextInput.inputElement;
      this.keyInputRestrictionService.attach(focusedTextInput.inputElement, {
        allowedKeys: KeyLayout.getAllowedKeys(
          elementModel.inputAssistancePreset,
          elementModel.inputAssistanceCustomKeys,
          elementModel.hasBackspaceKey,
          hasReturnKey
        ),
        hasArrowKeys: elementModel.hasArrowKeys,
        hasReturnKey
      });
    } else {
      this.keyInputRestrictionService.detachFrom(this.restrictedInputElement);
      this.restrictedInputElement = undefined;
    }
  }

  private forceCloseKeyboard(): void {
    if (this.mathKeyboardService.isOpen && this.keyboardService.isOpen) {
      this.keyboardService.close();
      this.unsubscribeFromKeyboardEvents();
    }
  }

  private forceCloseMathKeyboard(): void {
    if (this.mathKeyboardService.isOpen && this.keyboardService.isOpen) {
      this.mathKeyboardService.close();
    }
  }

  // eslint-disable-next-line class-methods-use-this
  checkInputLimitation(event: {
    keyboardEvent: KeyboardEvent;
    inputElement: HTMLInputElement | HTMLTextAreaElement | HTMLElement;
  }, elementModel: UIElement): void {
    if ((event.inputElement instanceof HTMLInputElement) &&
      elementModel.maxLength &&
      elementModel.isLimitedToMaxLength &&
      TextInputGroupDirective.typesCharacter(event.keyboardEvent) &&
      TextInputGroupDirective
        .calculateExpectedTextLength(
          event.inputElement as HTMLInputElement, event.keyboardEvent.key) > (elementModel.maxLength as number)) {
      event.keyboardEvent.preventDefault();
    }
  }

  /**
   * Whether a key press writes a character into the field, the only kind the maximum length has to stop. Every
   * other key is named by a word -- `Tab`, `Home`, `Enter`, `Dead` -- which used to be counted as text, so that a
   * nearly full field kept the focus on Tab (#1928). A shortcut with Ctrl or Cmd writes nothing either; AltGr,
   * which Windows reports as Ctrl and Alt together, does write one.
   */
  private static typesCharacter(event: KeyboardEvent): boolean {
    if ([...event.key].length !== 1) return false;
    return !event.metaKey && !(event.ctrlKey && !event.altKey);
  }

  detectHardwareKeyboard(elementModel: UIElement): void {
    if (elementModel.showSoftwareKeyboard) {
      this.deviceService.hasHardwareKeyboard = true;
      this.keyboardService.close();
    }
  }

  /**
   * Hands the keys of the keypad to the focused field (#1710):
   * - only those meant for the field it subscribes for (`InputService.keyTarget`). A subscription for the
   *   field before stays until the keypad has closed for it, and took the keys typed into the next field
   *   until then. In a cloze, whose gaps share this directive, it wrote the text of the next gap into the
   *   one before, as the field is read from `inputElement` when the key comes.
   * - once. A subscription still standing is dropped first: a focus usually follows the blur of the field
   *   before, which drops it, but not when Backspace removes a formula and takes the focused text part along.
   *   Each key then ran twice, and wrote its character twice once a text part showed a key's text at once.
   */
  private subscribeForKeypadEvents(elementModel: UIElement, elementComponent: ElementComponent): void {
    this.unsubscribeFromKeypadEvents();
    const field = this.inputElement;
    this.keypadEnterKeySubscription = this.keypadService.enterKey
      .pipe(filter(() => this.keypadService.keyTarget === field), takeUntil(this.ngUnsubscribe))
      .subscribe(key => this.enterKey(key, elementModel, elementComponent));
    this.keypadDeleteCharactersSubscription = this.keypadService.deleteCharacters
      .pipe(filter(() => this.keypadService.keyTarget === field), takeUntil(this.ngUnsubscribe))
      .subscribe(isBackspace => this.deleteCharacters(isBackspace, elementComponent));
    this.keypadSelectSubscription = this.keypadService.select
      .pipe(filter(() => this.keypadService.keyTarget === field), takeUntil(this.ngUnsubscribe))
      .subscribe(key => this.select(key));
  }

  private unsubscribeFromKeypadEvents(): void {
    if (this.keypadSelectSubscription) this.keypadSelectSubscription.unsubscribe();
    if (this.keypadEnterKeySubscription) this.keypadEnterKeySubscription.unsubscribe();
    if (this.keypadDeleteCharactersSubscription) this.keypadDeleteCharactersSubscription.unsubscribe();
  }

  /** Hands the keys of the on-screen keyboard to the focused field, as `subscribeForKeypadEvents` does. */
  private subscribeForKeyboardEvents(elementModel: UIElement, elementComponent: ElementComponent): void {
    this.unsubscribeFromKeyboardEvents();
    const field = this.inputElement;
    this.keyboardEnterKeySubscription = this.keyboardService.enterKey
      .pipe(filter(() => this.keyboardService.keyTarget === field), takeUntil(this.ngUnsubscribe))
      .subscribe(key => this.enterKey(key, elementModel, elementComponent));
    this.keyboardDeleteCharactersSubscription = this.keyboardService.deleteCharacters
      .pipe(filter(() => this.keyboardService.keyTarget === field), takeUntil(this.ngUnsubscribe))
      .subscribe(isBackspace => this.deleteCharacters(isBackspace, elementComponent));
  }

  private unsubscribeFromKeyboardEvents(): void {
    if (this.keyboardEnterKeySubscription) this.keyboardEnterKeySubscription.unsubscribe();
    if (this.keyboardDeleteCharactersSubscription) this.keyboardDeleteCharactersSubscription.unsubscribe();
  }

  private getInputElement(inputElement: HTMLElement): HTMLTextAreaElement | HTMLInputElement | HTMLElement {
    switch (this.elementModel.type) {
      case 'text-area':
        return inputElement as HTMLTextAreaElement;
      case 'text-area-math':
        return inputElement as HTMLElement;
      default:
        return inputElement as HTMLInputElement;
    }
  }

  private select(direction: string): void {
    if (!this.keyInputRestrictionService.allows(this.inputElement, direction)) return;
    let lastBreak = 0;
    const inputValueKeys = this.getInputElementValue().split('');
    const lineBreaks = inputValueKeys
      .reduce(
        (previousValue: number[][],
         currentValue,
         currentIndex) => {
          if (currentValue === '\n') {
            const d = [lastBreak, currentIndex + 1];
            lastBreak = currentIndex + 1;
            return [...previousValue, d];
          }
          if (currentIndex === inputValueKeys.length - 1) {
            return [...previousValue, [lastBreak, currentIndex + 2]];
          }
          return previousValue;
        }, []);
    const selectionStart = this.getSelection().start;
    const selectionEnd = this.getSelection().end;
    let newSelection: number;
    switch (direction) {
      case 'ArrowLeft': {
        newSelection = selectionStart === selectionEnd ? selectionStart - 1 : selectionStart;
        break;
      }
      case 'ArrowRight': {
        newSelection = selectionStart === selectionEnd ? selectionEnd + 1 : selectionEnd;
        break;
      }
      case 'ArrowUp': {
        const targetLine = lineBreaks.reverse().find(line => line[1] <= selectionStart);
        if (targetLine) {
          const posInLine = selectionStart - targetLine[1];
          newSelection = targetLine[0] + posInLine < targetLine[1] ? targetLine[0] + posInLine : targetLine[1] - 1;
        } else {
          newSelection = 0;
        }
        break;
      }
      case 'ArrowDown': {
        const targetLine = lineBreaks.find(line => line[0] > selectionEnd);
        if (targetLine) {
          const currentLine = lineBreaks.find(line => line[1] === targetLine[0]) || [0, 1];
          const posInLine = selectionEnd - currentLine[0];
          newSelection = targetLine[0] + posInLine < targetLine[1] ? targetLine[0] + posInLine : targetLine[1] - 1;
        } else {
          newSelection = inputValueKeys.length;
        }
        break;
      }
      default: {
        newSelection = selectionStart;
      }
    }
    if (this.isLastEditablePart()) {
      newSelection = Math.min(newSelection, EditableLineBreak.lastCaretOffset(this.getInputElementValue()));
    }
    this.setSelection(newSelection, newSelection);
  }

  private enterKey(key: string, elementModel: UIElement, elementComponent: ElementComponent): void {
    if (!this.keyInputRestrictionService.allows(this.inputElement, key)) return;
    if (elementModel.maxLength &&
      elementModel.isLimitedToMaxLength &&
      (this.inputElement instanceof HTMLInputElement) &&
      TextInputGroupDirective
        .calculateExpectedTextLength(
          this.inputElement, key) > (elementModel.maxLength as number)) {
      return;
    }
    const selectionStart = this.getSelection().start;
    const selectionEnd = this.getSelection().end;
    const newSelection = selectionStart ? selectionStart + 1 : 1;
    this.insert({
      selectionStart,
      selectionEnd,
      newSelection,
      key: this.isLastEditablePart() ?
        EditableLineBreak.keyToInsert(key, this.getEndText(selectionEnd) === '') :
        key
    }, elementComponent);
  }

  /** Whether the field is the last text part of a formula area. Only there a line break at the end has
      nothing after it that would open its line: an input and a text area show such a line themselves. */
  private isLastEditablePart(): boolean {
    return !(this.inputElement instanceof HTMLInputElement || this.inputElement instanceof HTMLTextAreaElement) &&
      EditableLineBreak.isLastPart(this.inputElement);
  }

  private deleteCharacters(backspace: boolean, elementComponent: ElementComponent): void {
    if (!this.keyInputRestrictionService.allows(this.inputElement, backspace ? 'Backspace' : 'Delete')) return;
    let selectionStart = this.getSelection().start;
    let selectionEnd = this.getSelection().end;
    if (backspace) {
      if (selectionStart === selectionEnd && selectionEnd > 0) {
        selectionStart -= 1;
      }
      this.insert({
        selectionStart, selectionEnd, newSelection: selectionStart, key: ''
      }, elementComponent, (backspace && selectionEnd === 0) || undefined);
    }
    if (!backspace && selectionEnd <= this.getInputElementValue().length) {
      if (selectionStart === selectionEnd) {
        selectionEnd += 1;
      }
      this.insert({
        selectionStart, selectionEnd, newSelection: selectionStart, key: ''
      }, elementComponent);
    }
  }

  /** Where the keys act. In the last part of a formula area a caret behind the line break that keeps the
      last line open stands, as far as the keys are concerned, in front of it: that is the line it is drawn
      on. The arrow keys stop there, but removing a formula with nothing behind it focuses the merged text
      at its end, and a key there added a line nobody saw the caret on (#1011). */
  private getSelection(): { start: number; end: number } {
    if (this.inputElement instanceof HTMLInputElement || this.inputElement instanceof HTMLTextAreaElement) {
      return { start: this.inputElement.selectionStart || 0, end: this.inputElement.selectionEnd || 0 };
    }
    const selection = this.getSelectionRange();
    if (!EditableLineBreak.isLastPart(this.inputElement)) return selection;
    const lastOffset = EditableLineBreak.lastCaretOffset(this.getInputElementValue());
    return { start: Math.min(selection.start, lastOffset), end: Math.min(selection.end, lastOffset) };
  }

  private getSelectionRange(): { start: number; end: number } {
    const range = RangeSelectionService.getRange();
    if (!range) return { start: 0, end: 0 };
    return RangeSelectionService.getSelectionRange(range, this.inputElement);
  }

  private getInputElementValue(): string {
    return TextInputGroupDirective.getValueOfInput(this.inputElement);
  }

  private static getValueOfInput(inputElement: HTMLElement | HTMLInputElement | HTMLTextAreaElement): string {
    if (inputElement instanceof HTMLInputElement || inputElement instanceof HTMLTextAreaElement) {
      return inputElement.value;
    }
    return inputElement.textContent || '';
  }

  private insert(keyAtPosition: {
    selectionStart: number;
    selectionEnd: number;
    newSelection: number;
    key: string
  }, elementComponent: ElementComponent, backSpaceAtFirstPosition?: boolean): void {
    const startText = this.getStartText(keyAtPosition.selectionStart);
    const endText = this.getEndText(keyAtPosition.selectionEnd);
    let value = startText + keyAtPosition.key + endText;
    if (this.isLastEditablePart()) value = EditableLineBreak.withoutHiddenLineBreak(value);
    const newSelection = Math.min(keyAtPosition.newSelection, value.length);
    (elementComponent as FormElementComponent)
      .setElementValue(value, backSpaceAtFirstPosition || undefined);
    this.setSelection(newSelection, newSelection, backSpaceAtFirstPosition || undefined);
  }

  private getStartText(startPosition: number): string {
    return this.getInputElementValue().substring(0, startPosition);
  }

  private getEndText(endPosition: number): string {
    return this.getInputElementValue().substring(endPosition);
  }

  private setSelection(start: number, end: number, backSpaceAtFirstPosition?: boolean): void {
    if (this.inputElement instanceof HTMLInputElement || this.inputElement instanceof HTMLTextAreaElement) {
      this.inputElement.setSelectionRange(start, end);
      this.scrollToSelectedText(start);
    } else if (!backSpaceAtFirstPosition) {
      this.inputElement.dispatchEvent(new Event('input'));
      requestAnimationFrame(() => {
        RangeSelectionService.setSelectionRange(this.inputElement, start, end);
        const range = RangeSelectionService.getRange();
        if (range) CaretScroller.scrollIntoView(range);
        // Last: the scroller puts the range it was given back as the selection
        EditableLineBreak.moveCaretToNextLine(this.inputElement);
      });
    }
  }

  private getInputWidth(style: CSSStyleDeclaration): number {
    const paddingLeft = parseInt(style.paddingLeft, 10) || 0;
    const paddingRight = parseInt(style.paddingRight, 10) || 0;
    const borderLeft = parseInt(style.borderLeftWidth, 10) || 0;
    const borderRight = parseInt(style.borderRightWidth, 10) || 0;
    return this.inputElement.clientWidth - paddingLeft - paddingRight - borderLeft - borderRight;
  }

  private calculateVerticalPositionOfStart(text: string): number {
    const style = window.getComputedStyle(this.inputElement);
    const inputWidth = this.getInputWidth(style);
    const fontSize = parseInt(style.fontSize, 10) || 20; // Default font size of elements: 20px
    const lineHeight = (parseInt(style.lineHeight, 10) || fontSize * 1.35); // Default line height of elements: 135%
    return TextInputGroupDirective.getLinesCount(text, inputWidth, fontSize / 2) * lineHeight;
  }

  private static getLinesCount(text: string, inputWidth: number, avgCharWidth: number): number {
    const lines = text.split('\n');
    let totalLines = 0;

    lines.forEach(line => {
      // Estimate how many times this line wraps
      const lineWidth = line.length * avgCharWidth;
      const wrappedLines = Math.max(1, Math.ceil(lineWidth / inputWidth));
      totalLines += wrappedLines;
    });
    return totalLines;
  }

  private scrollToSelectedText(start: number): void {
    if (this.inputElement instanceof HTMLTextAreaElement) {
      const verticalPosition = this
        .calculateVerticalPositionOfStart(this.inputElement.value.substring(0, start));
      const visibleHeight = this.inputElement.clientHeight;
      if (verticalPosition < this.inputElement.scrollTop ||
        verticalPosition > this.inputElement.scrollTop + visibleHeight) {
        this.inputElement.scrollTop = Math.max(0, verticalPosition - visibleHeight / 2);
      }
    }
  }

  ngOnDestroy(): void {
    /* A programmatic teardown -- a page navigation or a new unit -- gives no blur, so the field
       would stay restricted and the singleton would hold on to a detached input. */
    this.keyInputRestrictionService.detachFrom(this.restrictedInputElement);
    // A toggle still in its pause would subscribe the keys after the teardown, for good
    this.keyToggles += 1;
    this.unsubscribeFromKeypadEvents();
    this.unsubscribeFromKeyboardEvents();
    super.ngOnDestroy();
  }
}
