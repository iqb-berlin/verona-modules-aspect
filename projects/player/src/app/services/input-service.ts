import {
  EventEmitter, Injectable, Output, signal
} from '@angular/core';
import { TextInputComponentType } from 'player/src/app/models/text-input-component.type';
import { MathTableComponent } from 'common/components/elements/math-table/math-table.component';
import { InputAssistancePreset } from 'common/models/input-element-interfaces';
import {
  TextAreaMathComponent
} from 'common/components/elements/text-area-math/text-area-math.component';
import { MathFieldComponent } from 'common/components/elements/math-field/math-field.component';

/** The element an input aid types into. */
export type InputAidElementComponent =
  TextInputComponentType | MathTableComponent | TextAreaMathComponent | MathFieldComponent;

/**
 * What both input aids have in common: which element is being typed into, which key set is shown, and
 * whether the aid is open. `KeyboardService` is the on-screen keyboard, `KeypadService` the smaller
 * key row beside a field.
 *
 * The keys themselves are not pressed here -- the aid emits `select`, `deleteCharacters` and `enterKey`,
 * and the element that registered itself decides what that means for its value.
 */
@Injectable({
  providedIn: 'root'
})
export abstract class InputService {
  /* Signals, because the player layout and the floating keypad show the aid, and whoever opens it, closes it or
     points it at another field does not know them. What else the aid shows is set together with these (#1903). */
  private readonly openState = signal(false);
  private readonly elementComponentState = signal<InputAidElementComponent | undefined>(undefined);

  /** The key set the aid shows. It is set together with the element, which redraws the aid. */
  preset: InputAssistancePreset = null;
  inputElement!: HTMLTextAreaElement | HTMLInputElement | HTMLElement;

  /**
   * The field the keys are meant for, from the moment it takes the focus. `inputElement` follows only once
   * the aid has opened for the field, after the pause of `toggleAsync`, and the fields subscribed to the keys
   * changed over at the same time: a key in between went to the field before -- a text part that a removed
   * formula had taken along, which then replaced the whole text, or the previous field (#1710). A field that
   * subscribes to the keys acts only on those meant for it.
   */
  keyTarget: HTMLElement | null = null;

  @Output() enterKey = new EventEmitter<string>();
  @Output() deleteCharacters = new EventEmitter<boolean>();
  @Output() select = new EventEmitter<string>();
  @Output() willToggle = new EventEmitter<boolean>();

  get isOpen(): boolean {
    return this.openState();
  }

  set isOpen(isOpen: boolean) {
    this.openState.set(isOpen);
  }

  /** The element the aid was last pointed at -- unset only before the first field took the focus. */
  get elementComponent(): InputAidElementComponent {
    return this.elementComponentState() as InputAidElementComponent;
  }

  set elementComponent(elementComponent: InputAidElementComponent) {
    this.elementComponentState.set(elementComponent);
  }

  /** Points the aid at the field being typed into. The two are held until the next call -- closing the
      aid does not clear them. */
  setCurrentKeyInputElement(
    focusedElement: HTMLElement,
    elementComponent: InputAidElementComponent
  ): void {
    this.inputElement = focusedElement;
    this.elementComponent = elementComponent;
  }

  close(): void {
    this.isOpen = false;
  }
}
