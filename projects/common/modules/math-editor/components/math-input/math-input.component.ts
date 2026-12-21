import {
  afterNextRender,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  ChangeDetectionStrategy
} from '@angular/core';
import { MacroDefinition, MathfieldElement, ParseMode } from 'mathlive';
import { MatButtonToggleChange } from '@angular/material/button-toggle';
import { MathKeyboardPreset } from 'common/models/input-element-interfaces';
import { MathKeyboardAdapter } from 'common/modules/math-editor/utils/math-keyboard-adapter';
import { MathKeyboardLayouts } from 'common/modules/math-editor/utils/math-keyboard-layouts';
import { EmptyBoxRestorer } from 'common/modules/math-editor/utils/empty-box-restorer';
import { EmptyKeyBracketRemover } from 'common/modules/math-editor/utils/empty-key-bracket-remover';
import { CompositionOverSelection } from 'common/modules/math-editor/utils/composition-over-selection';
import { TextModeLatex } from 'common/modules/math-editor/utils/text-mode-latex';
import { LogScriptDeletion } from 'common/modules/math-editor/utils/log-script-deletion';
import { EmptyScriptDeletion } from 'common/modules/math-editor/utils/empty-script-deletion';
import { SelectedScriptDeletion } from 'common/modules/math-editor/utils/selected-script-deletion';
import { MathliveModel } from 'common/modules/math-editor/utils/mathlive-model';

@Component({
  selector: 'aspect-math-input',
  templateUrl: './math-input.component.html',
  styleUrls: ['./math-input.component.scss'],
  host: {
    '[class.height-limited]': 'heightLimited'
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class MathInputComponent implements OnInit, OnChanges, OnDestroy {
  @Input() value!: string;
  @Input() fullWidth: boolean = true;
  @Input() readonly: boolean = false;
  @Input() enableModeSwitch: boolean = false;
  @Input() mathKeyboardPresets: MathKeyboardPreset[] = [];
  @Input() placeholder: string = '';
  /** Lets Enter start a new line in text mode (`onBeforeInput`) and wraps text that is too long for one; a
      formula stays on one line.
      MathLive adds a row only inside a multi-line environment, so the field gets its value wrapped in
      `\displaylines{}`; MathLive drops the wrapper again from a value of one line, which is therefore
      stored as before. Wrapping is display only: it changes nothing in the value. The letters of the
      formula keyboard get an Enter key for text mode (#1696). Can change after the setup: the editor
      switches it on the field it shows. */
  @Input() multiline: boolean = false;
  /** The height of the field in pixels, frame included, for the rows a multi-line math field is set to
      (#1703). What does not fit scrolls. `null` leaves the field as high as its content, as the formula
      area and the preset field keep it. See `updateHeight`. */
  @Input() fixedHeight: number | null = null;
  /** The height below which the field does not shrink while it grows with its content (#1703). */
  @Input() minHeight: number | null = null;
  /** Whether the field keeps within the height its element leaves it (#1753): set for a multi-line field
      whose element has a maximum height in a dynamically positioned section. That height can be less than
      its rows or its content, and the field scrolls what does not fit, as at a fixed height. See
      `updateHeight`. */
  @Input() heightLimited: boolean = false;
  @Output() valueChange: EventEmitter<string> = new EventEmitter();
  @Output() focusIn: EventEmitter<MathfieldElement> = new EventEmitter();
  @Output() focusOut: EventEmitter<MathfieldElement> = new EventEmitter();
  @ViewChild('inputRef', { static: true }) inputRef!: ElementRef;

  protected readonly window = window;

  /** MathLive keeps its content on one line (`nowrap`, `width: min-content`) and lets it scroll sideways.
      These rules let text wrap at its spaces, at the field's width (`width: auto`). A formula stays in
      one piece: a break between the boxes MathLive builds it from would part an exponent from its base,
      a unit from its number, and the inside of a root or a fraction. For the same reason only text
      directly in a line wraps, not text inside a fraction or a root. A formula wider than the field runs
      out of it sideways, and the field then scrolls sideways as a whole, with all its lines. MathLive
      follows the cursor there but hides the overflow; a scroll bar shows that there is more and lets it
      be reached with the mouse (#1827).
      Each line is capped at the field's width (`100cqw` of the content, which is made the container):
      the boxes MathLive lays around the lines grow to their widest content, so a formula that does not
      fit would widen them all, and text beside or below it would wrap only past the field's edge.
      The rules rest on MathLive's internal classes and markup and go into its shadow root, which no
      stylesheet outside reaches.
      The rows of `\displaylines` (the lines made with Enter) are boxes of a height MathLive measured for
      one line, hung from their baseline; a wrapped row would grow upwards out of the field and over the
      row above. So those rows -- and only they, by child selectors, not the fractions or exponents
      inside them, which are built the same way -- are laid out as plain blocks of their own height.
      The two struts beside the block are left out as well: MathLive sizes them for unwrapped rows, and
      below the last row they added most of a line of empty space.
      The cursors of text and of LaTeX mode are lines MathLive draws as a right border and takes back with
      a negative margin of the same width. The browser rounds a border down to whole pixels but leaves a
      margin as it is. Wherever the width came out at a fraction of a pixel -- at most font sizes from 26
      on, and in a page zoomed to 90, 110 or 125 % at smaller ones too -- the line of text the cursor stood
      in took itself for narrower than its text, and in Chrome and Firefox its last word wrapped (#1747).
      Drawn as a filled padding of the same width, which is not rounded, the cursor takes no room. The
      cursor of a formula sits in a box of its own and takes no room as it is. */
  private static readonly WRAP_STYLE = MathInputComponent.createWrapStyle();

  /** MathLive keeps the browser from handling touch gestures in the field (`touch-action: none` on its
      container), so that a tap is not held back for a double tap. A swipe in a field of fixed height then
      had nothing to scroll it; vertical panning is let through, a double tap still zooms nothing. A
      vertical drag scrolls the field rather than select text (#1703). */
  private static readonly PAN_STYLE = '.ML__container { touch-action: pan-y !important; }';

  /** The box in MathLive's shadow root that holds its container, and the rows of a field of limited height
      (see `updateHeight`). MathLive gives it no class of its own. */
  private static readonly ROWS_BOX = 'span:has(> .ML__container)';

  /** The input shortcuts of the field, in place of MathLive's own table of 259, which turned what was
      typed on a physical keyboard into something else: nn into ∩, mm into the unit millimetre, sin into
      the function, <= into ≤ (#760). The formula keyboard never triggered them, as MathLive clears the
      keys it collects for a shortcut after every key pressed on it; typed keys now stay as typed as well.
      The one shortcut kept gives `*` the multiplication sign of the formula keyboard's × key. */
  private static readonly INLINE_SHORTCUTS = { '*': '\\cdot' };

  /** The commands of MathLive's keyboard shortcuts that add a line in formula mode, Ctrl+Enter and Alt+Enter
      among them. They add it directly, without the line break that `onBeforeInput` lets through only in text
      mode, and are taken out of the field's shortcuts (#1696). */
  private static readonly ROW_COMMANDS: readonly string[] = ['addRowAfter', 'addRowBefore'];

  /** The macro that stands in for MathLive's `\href`: the field shows the text of a link and nothing else, and
      writes the link back as it came (`expand: false`). MathLive draws a link only with an http or https
      address, and otherwise 🚫 in place of the whole field, as for `\href{www.iqb.de}{Link}`, which the editor
      took up to 3.1.2 and showed as "Link" (#1811). The text is one block (`captureSelection`): an edit inside
      it would leave the link written as it came. A link with an http(s) address opens no page on a click
      either, as nothing in the player is to lead out of it. A screen reader announces the link as "href",
      without its text: MathLive reads out the content only of its own macros. */
  private static readonly HREF_MACRO: MacroDefinition = {
    args: 2, def: '#2', captureSelection: true, expand: false
  };

  mathFieldElement: MathfieldElement = new MathfieldElement({
    mathVirtualKeyboardPolicy: 'manual'
  });

  /** The rules of `WRAP_STYLE` in MathLive's shadow root, while the field is multi-line. */
  private wrapStyle?: HTMLStyleElement;

  /** The rule of `PAN_STYLE` in MathLive's shadow root, while the field scrolls. */
  private panStyle?: HTMLStyleElement;

  /** The rows of `minHeight` in MathLive's shadow root, while the field's height is limited. */
  private rowsStyle?: HTMLStyleElement;

  /** Whether MathLive has built the field before, see `onMount`. */
  private mountedBefore = false;

  /** Whether the field was on the page when it was set up. MathLive built it at once then, and the value
      set from outside took the field into the mode of its cursor; see `takeCursorMode`. */
  private builtOnSetup = false;

  /** How many boxes the field held before the change under way, see `onInput`. MathLive announces a change
      before it makes it (`beforeinput`) and after it only one turn of the event loop later (`input`). A
      deletion in a script of a function, such as the base of a log or an exponent, may be replaced within its
      `beforeinput`, and `keepFunctionOfScript` reads the count right then; it has to be taken before. */
  private boxesBeforeInput = 0;

  /** The empty bracket of a key, such as |x|, that the deletion under way started in, see `onInput`. Taken
      on `beforeinput`, as `boxesBeforeInput` is. */
  private emptyKeyBracketBeforeInput: object | undefined;

  /** Whether the composition under way started over a selection that was all of one part, which was emptied
      for it, see `onCompositionStart`. */
  private partEmptiedByComposition = false;

  /** Whether MathLive announced an input since the last composition over an emptied part ended, see
      `endComposition`. */
  private inputSinceComposition = false;

  /** Whether a change made in text mode is under way, see `onModeChange`. */
  private textInputUnderway = false;

  /** The mode the switch shows: the last one the field went into, see `onModeChange`. The switch reads it
      rather than the field's `mode`: a field taken out of the page, as the properties panel's is when its tab
      is left, has forgotten its mode and answers 'math', which changed the switch while it was being checked
      (NG0100, #1906). */
  modeShown: ParseMode = 'math';

  /** Whether the deletion under way removes a selection, see `removeEmptyLines`. */
  private selectionDeleted = false;

  /** Where an arrow key found the cursor in formula mode, and the selection with it, until the move is made,
      see `keepLine`. */
  private moveStart?: { position: number; selection: MathfieldElement['selection']; collapsed: boolean };

  /** Whether the change under way is a line break, whose line MathLive announces next, see `onBeforeInput`. */
  private lineBreakUnderway = false;

  /** The value last put into the field from outside (`setFieldValue`), until an input changes it. MathLive
      announces a value set while the field is on the page as input, one turn of the event loop later, and
      `onInput` reported it as an answer nobody had given: in the paging mode `CONCAT_SCROLL`, where a page
      is part of the document already when its fields are set up, an untouched field went out as changed
      (#1734). Every input that leaves the field at this value is passed over, however many announcements
      come; one the student makes without changing the value has nothing new to report either.
      `silenceNotifications` would keep the announcement back as well, but it also keeps back the change of
      mode the value brings, which the switch and `onModeChange` go by (#1692). */
  private valueSetFromOutside?: string;

  /** The field's value as it last went out, was set from outside or was changed by the switch, see `onMount`. */
  private valueWritten?: string;

  /** Whether `setFieldValue` is putting a value into the field just now. */
  private settingValueFromOutside = false;

  /** Held so that the two focusout events of one blur -- the browser's and mathlive's own -- are acted on once. */
  private focusOutTimeout?: ReturnType<typeof setTimeout>;

  constructor(public elementRef: ElementRef, private ngZone: NgZone, private injector: Injector,
              private changeDetectorRef: ChangeDetectorRef) {}

  /** The field is set up before the template is first checked: a value that ends in text puts it into text
      mode, and the switch, bound to the mode, would find it changed after its check (#1726). */
  ngOnInit(): void {
    this.setupMathField();
    MathKeyboardAdapter.listen();
    MathKeyboardAdapter.keyboard.addEventListener('math-virtual-keyboard-command', this.onKeyboardCommand);
  }

  /** The keyboard is the page's, and outlives the field. */
  ngOnDestroy(): void {
    MathKeyboardAdapter.keyboard.removeEventListener('math-virtual-keyboard-command', this.onKeyboardCommand);
  }

  private setupMathField(): void {
    // Before the field joins the page, so that its first mount is heard as well.
    this.mathFieldElement.addEventListener('mount', this.onMount);
    this.inputRef.nativeElement.appendChild(this.mathFieldElement);
    this.builtOnSetup = this.mathFieldElement.isConnected;
    this.mathFieldElement.readOnly = this.readonly;
    this.mathFieldElement.placeholder = this.placeholder;
    this.updateWrapStyle();
    this.updateHeight();
    this.setFieldValue(this.toFieldValue(this.value));
    this.mathFieldElement.addEventListener('pointerdown', this.onFramePointerDown);
    this.mathFieldElement.addEventListener('mode-change', this.onModeChange);
    this.mathFieldElement.addEventListener('selection-change', this.endTextInput);
    // Before MathLive, which listens on its own input element in the shadow root.
    this.mathFieldElement.addEventListener('keydown', this.onMoveKey, { capture: true });
    this.mathFieldElement.addEventListener('compositionstart', this.onCompositionStart, { capture: true });
    this.mathFieldElement.addEventListener('compositionupdate', this.onCompositionUpdate, { capture: true });
    // After MathLive, which has put the composed character in by then
    this.mathFieldElement.addEventListener('compositionend', this.endComposition);
    this.mathFieldElement.addEventListener('selection-change', this.keepLine);
  }

  /** In a field whose input mode can be switched, what is typed or inserted in text mode leaves the field in
      text mode (#1692): the keys of the formula keyboard but the letters insert formulas, and MathLive then
      put the field into formula mode, so that after an α the switch showed Formel and further letters
      became variables. MathLive announces a change before it makes it (`beforeinput`, see `onBeforeInput`)
      and lets a change of mode be called off. The cursor moved into a formula makes no change, and its
      change of mode goes through.

      MathLive takes the mode from what stands left of the cursor. At the start of a line nothing does, and
      MathLive falls back to formula mode: in a field that was emptied, on a line that was emptied, on an
      empty line the cursor was moved or clicked onto. Where the switch shows text, the field stays in text
      mode there instead, whether the switch was pressed or the cursor was placed after text, as in an answer
      that is resumed. Only the change from text is called off: a LaTeX command closed at the start of a line
      goes into formula mode, as MathLive has it. A deletion that ends in a formula still takes the field into
      formula mode, and the box an emptied structure gets back is a formula's (`onInput`). During the
      event, `mode` is the mode MathLive changes to.

      In a multi-line field, whether its mode can be switched or not, a new line started in text mode stays in
      text mode: MathLive starts each line in formula mode, where a space is not typed at all, and a line of
      text is to be followed by another.
      This holds for Return and the Enter key of the formula keyboard alike, which fires no keydown
      (#1696). */
  private readonly onModeChange = (event: Event): void => {
    const fallbackAtLineStart = this.enableModeSwitch && this.modeShown === 'text' &&
      this.mathFieldElement.mode === 'math' && this.isAtLineStart();
    if (!this.settingValueFromOutside && (this.textInputUnderway || fallbackAtLineStart)) {
      event.preventDefault();
    } else {
      this.showMode(this.mathFieldElement.mode);
    }
  };

  /** MathLive's events are none of the template's, so Angular is told that the switch has to be drawn again: the
      properties panel around the preset field is drawn only then (#1903). */
  private showMode(mode: ParseMode): void {
    this.modeShown = mode;
    this.changeDetectorRef.markForCheck();
  }

  /** Whether the cursor stands at the start of a line: of the field, or of a line of a multi-line field.
      MathLive names a place by the atom left of it; at the start of a line, that is the line's own empty
      first atom, at the top of the tree. The start of a numerator or of a radicand lies deeper. */
  private isAtLineStart(): boolean {
    return this.isLineStartAt(this.mathFieldElement.position);
  }

  private isLineStartAt(offset: number): boolean {
    const atom = this.mathFieldElement.getElementInfo(offset);
    return atom?.depth === 0 && atom.latex === '';
  }

  /** MathLive announces the selection of a change last, after the change of mode it brings. */
  private readonly endTextInput = (): void => {
    this.textInputUnderway = false;
  };

  /** In formula mode, the arrow keys keep the cursor in its line (#1696): those of a physical keyboard and
      those of the formula keyboard. Lines are for text, and at the end or the start of one, ← and → went on
      into the next line, ↑ and ↓ into the line above or below. They still move between the parts of a
      fraction, which lie in one line. A click or a tap on another line takes the cursor there, and the
      other keys that move it, as Home and End and their Mac form Cmd and an arrow, do what MathLive has
      them do. An arrow first collapses a selection, to its start or its end, also across lines; only where
      the cursor goes from there is checked.
      MathLive changes the mode for the new place before anything hears of the move, and has no event that
      lets it be called off. So the place is noted before the move -- on the keydown of an arrow, or on the
      command of the formula keyboard, which fires no keydown --, and the cursor is set back once the move is
      made, when MathLive announces the selection, still within the same call. A selection is set back as it
      was, as one that Shift and an arrow would extend into another line. Back there, the field stays in
      formula mode, also where MathLive would take the mode of the text left of the cursor. */
  private readonly keepLine = (): void => {
    const start = this.moveStart;
    if (!start) return;
    if (!start.collapsed && this.mathFieldElement.selectionIsCollapsed) {
      this.noteMoveStart();
      return;
    }
    this.moveStart = undefined;
    if (!this.lineStartBetween(start.position, this.mathFieldElement.position)) return;
    // Before the cursor goes back: while the switch shows text, formula mode at the start of a line is called off.
    this.showMode('math');
    this.mathFieldElement.selection = start.selection;
    this.mathFieldElement.mode = 'math';
  };

  /** A keydown that something other than a keyboard dispatches may be a plain `Event`, without a key. */
  private readonly onMoveKey = (event: Event): void => {
    if (event instanceof KeyboardEvent && event.key.startsWith('Arrow') && !event.metaKey) this.startMove();
  };

  /** Before MathLive, which deletes the selection on its own input element in the shadow root when a
      composition starts, as a dead key such as ^ or ´ starts one.
      Where the selection may not be changed -- in a read-only field, by MathLive's own rule, which it asks
      for a key typed but not here -- the selection is given up for the caret: MathLive deleted it, and the
      deletion went out as the answer (#1774). A selection is made there by a double click or Ctrl+A. The
      composed character MathLive refuses itself, as it refuses a typed one.
      Elsewhere, a selection that is all of one part of a structure -- a filled base of log, the box of a
      root -- is emptied, so that the composition deletes only the selection, not the whole structure (#1772),
      see `CompositionOverSelection`. */
  private readonly onCompositionStart = (): void => {
    const field = this.mathFieldElement;
    if (!field.isSelectionEditable) {
      field.selection = { ranges: [[field.position, field.position]] };
      // Nothing is emptied for this composition, whatever one before it left unfinished
      this.partEmptiedByComposition = false;
      return;
    }
    this.partEmptiedByComposition = CompositionOverSelection.emptySelectedPart(field);
  };

  /** Before MathLive, which listens on its own input element in the shadow root and draws the character a
      composition is waiting with -- the ´ of a dead key, the text of an IME -- at the caret, without asking
      whether the field may be changed (#1777). Where it may not, in a read-only field, the update does not reach
      MathLive and nothing is drawn. The composed character MathLive refuses itself, as it refuses a typed
      one. */
  private readonly onCompositionUpdate = (event: Event): void => {
    if (!this.mathFieldElement.isSelectionEditable) event.stopPropagation();
  };

  /** Once a composition over a part that `onCompositionStart` emptied has ended (#1772), a composition
      that was called off leaves the part as a deletion would, with its box back. The boxes are counted now:
      since the part was emptied, nothing was deleted. The value goes out with MathLive's input, one turn of
      the event loop later, where MathLive announces one: for a composed character, not for a composed ^,
      which starts an exponent, nor for a composition called off. Where it announces none, the value goes out
      from here -- MathLive announced the deletion of the selection, which it no longer makes. */
  private readonly endComposition = (event: Event): void => {
    if (!this.partEmptiedByComposition) return;
    this.partEmptiedByComposition = false;
    if (!(event instanceof CompositionEvent && event.data)) {
      EmptyBoxRestorer.restore(this.mathFieldElement, EmptyBoxRestorer.countBoxes(this.mathFieldElement));
    }
    this.inputSinceComposition = false;
    // After MathLive's announcement, which it made wait for the same turn
    setTimeout(() => {
      if (!this.inputSinceComposition) this.emitValue();
    });
  };

  /** Each command of the formula keyboard goes to the field that has the focus. */
  private readonly onKeyboardCommand = (event: Event): void => {
    if (event instanceof CustomEvent && MathInputComponent.isMoveCommand(event.detail) &&
      this.mathFieldElement.hasFocus()) {
      this.startMove();
    }
  };

  /** A move that MathLive does not make, as at the end of the field, is unmarked on the next turn of the
      event loop, as in `onBeforeInput`. */
  private startMove(): void {
    if (this.mathFieldElement.mode !== 'math') return;
    this.noteMoveStart();
    this.ngZone.runOutsideAngular(() => setTimeout(() => {
      this.moveStart = undefined;
    }));
  }

  private noteMoveStart(): void {
    this.moveStart = {
      position: this.mathFieldElement.position,
      selection: this.mathFieldElement.selection,
      collapsed: this.mathFieldElement.selectionIsCollapsed
    };
  }

  /** Whether a line starts between two places of the cursor, the later one included: whether a move from one
      to the other leaves its line. */
  private lineStartBetween(from: number, to: number): boolean {
    for (let offset = Math.min(from, to) + 1; offset <= Math.max(from, to); offset += 1) {
      if (this.isLineStartAt(offset)) return true;
    }
    return false;
  }

  /** Whether a command of the formula keyboard moves the cursor. Its arrows run `moveToPreviousChar` and
      `moveToNextChar`, wrapped in `performWithFeedback`, which MathLive hands on as text or as a list. */
  private static isMoveCommand(command: unknown): boolean {
    const selectors: unknown[] = Array.isArray(command) ? command : [command];
    return selectors.some(selector => typeof selector === 'string' && /(^|\()move/.test(selector));
  }

  /** MathLive builds the field each time it joins the page: the first time, possibly later than the
      setup, and anew after every move in the page, as in a drag in the editor. Its context menu is
      switched off then, its input shortcuts are replaced and the keyboard shortcuts of `ROW_COMMANDS` are
      taken out, as all three exist only while the field is on the page and setting them before throws;
      MathLive keeps none of them across a move, and takes the input shortcuts as a constructor option only
      with a warning. `HREF_MACRO` joins MathLive's own macros, which can be read only on the page and are
      not kept across a move either. A field built anew comes from what
      MathLive kept of the old one, which is the value as text, and the text of one line has no
      `\displaylines`: a multi-line field gets it back, or Enter starts no new line. Read back by MathLive,
      the text also lost every `!` typed in text mode, with the LaTeX unchanged (`TextModeLatex`, #1762), so
      every field built anew gets its value set again. MathLive kept a `”` as `''`, and read that back as two
      `’` (#1770): so the value last written from the field goes in again, as long as it differs from what
      MathLive kept in nothing but its quotation marks. A change that went out without an input announcing it
      leaves what MathLive kept. The first build keeps the value the setup gave it.
      The value goes in as a formula: told no mode, MathLive would take the mode at the cursor, and a cursor
      in text would make text of all of it.
      MathLive puts the value and the cursor into a field it builds without announcing the cursor, and so
      without taking the mode from it: a field with the mode switch whose value ends in text stood in
      formula mode (#1727), see `takeCursorMode`. */
  private readonly onMount = (): void => {
    this.mathFieldElement.menuItems = [];
    this.mathFieldElement.inlineShortcuts = MathInputComponent.INLINE_SHORTCUTS;
    this.mathFieldElement.keybindings = this.mathFieldElement.keybindings.filter(keybinding => (
      typeof keybinding.command !== 'string' || !MathInputComponent.ROW_COMMANDS.includes(keybinding.command)));
    this.mathFieldElement.macros = { ...this.mathFieldElement.macros, href: MathInputComponent.HREF_MACRO };
    if (this.mountedBefore) {
      const kept = this.fieldValue();
      const written = this.valueWritten;
      const value = written !== undefined && TextModeLatex.sameApartFromQuotes(written, kept) ? written : kept;
      this.setFieldValue(this.toFieldValue(value));
    }
    if (this.enableModeSwitch && (this.mountedBefore || !this.builtOnSetup)) this.takeCursorMode();
    // Only on the page has the field the padding and border its rows are measured against.
    if (this.heightLimited) this.updateHeight();
    this.mountedBefore = true;
  };

  /** Lets the field take the mode of its cursor, as a field on the page takes it from a value set from
      outside: in the paging modes separate and buttons a page joins the document only after its fields are
      set up, and a drag in the editor builds the field anew (#1727). The value goes in once more through
      `setFieldValue`, emptied silently first, as MathLive leaves a value it already holds as it is. The
      emptying goes in formula mode: in text mode MathLive announces it as text typed (`beforeinput`) even
      when told to be silent, and `onBeforeInput` would take it for the student's. In a field just built,
      MathLive starts the undo history afresh with the value: a change of mode would be a step of its own in
      it, and Ctrl+Z would take the field back into formula mode. `toFieldValue`, because `getValue()` leaves
      out the `\displaylines` of a value of one line, and a multi-line field would become single-line. The
      cursor goes where MathLive puts it for every value set from outside. Not on the first build of a field
      that was on the page when it was set up (`builtOnSetup`): its mode is right already. Only in a field
      whose mode can be switched: in one without the switch, a student taken into text mode could not get
      back to formulas, and what is typed after the value is to be a formula. */
  private takeCursorMode(): void {
    const value = this.toFieldValue(this.mathFieldElement.getValue());
    this.mathFieldElement.setValue('', { silenceNotifications: true, mode: 'math' });
    this.setFieldValue(value);
  }

  /** Puts a value into the field that does not come from the student: the element's own, an answer that is
      resumed, the field's own after a move or after Mehrzeilig was switched. See `valueSetFromOutside`.

      The value is LaTeX whatever mode the field stands in. MathLive reads what is set in the field's
      current mode, and a cursor in text made text of all of it: the editor's preset field, which keeps its
      input when the selection moves on, took the next preset in as text after one that ends in text, and
      x^2 became \text{x\textasciicircum2} (#1736). For the same reason the mode the value brings is the
      field's, not one the student chose: `onModeChange` lets its change of mode through, though
      `onBeforeInput` took the setting for text typed in text mode, and the switch then shows the mode the
      value leaves the field in -- text mode for one that ends in text, as an answer that is resumed.
      MathLive writes a `!` typed in text as `\!`, which it reads as a space, and a `”` as `''`, which it reads
      as two `’`: `TextModeLatex` (#1762, #1770). */
  private setFieldValue(value: string): void {
    this.settingValueFromOutside = true;
    try {
      this.mathFieldElement.setValue(TextModeLatex.forReading(value), { format: 'latex', mode: 'math' });
    } finally {
      this.settingValueFromOutside = false;
    }
    this.valueSetFromOutside = this.fieldValue();
    this.valueWritten = this.valueSetFromOutside;
    this.showMode(this.mathFieldElement.mode);
  }

  /** The field's value as it goes out: a `!` in text as `\!`, also one MathLive has read and writes as `!`,
      and two `’` in a row apart from a `”`, which MathLive writes alike (`TextModeLatex`, #1762, #1770). */
  private fieldValue(): string {
    const field = this.mathFieldElement;
    return TextModeLatex.forWriting(field.getValue(), MathliveModel.textCharactersOf(field));
  }

  /** A press on the field's own frame -- its padding and border -- or on MathLive's container around
      its content reaches MathLive, which counts the field as focused but leaves the browser's focus
      where it was: no cursor, no keyboard. The fork (`@iqb/mathlive`) focused the field there (#1648).
      So the focus is moved here, on the element itself, which hands it on into the field
      (`delegatesFocus`); `MathfieldElement.focus()` would do nothing, as MathLive already counts the
      field as focused. The place is told by the element first hit: `target` names the field for a
      press anywhere in it. The container matters for a multi-line field, whose container reaches up to
      where a single-line field has its frame, and so does the box around it (`ROWS_BOX`) in a field of
      limited height, which holds the empty rows below the lines. */
  private readonly onFramePointerDown = (event: PointerEvent): void => {
    const field = this.mathFieldElement;
    const pressed = event.composedPath()[0];
    const outsideContent = pressed === field ||
      (pressed instanceof Element && pressed.matches(`[part=container], ${MathInputComponent.ROWS_BOX}`));
    if (!outsideContent || field.ownerDocument.activeElement === field) return;
    HTMLElement.prototype.focus.call(field, { preventScroll: true });
  };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.value && !changes.value.firstChange &&
      changes.value.currentValue !== this.fieldValue()) {
      this.setFieldValue(this.toFieldValue(changes.value.currentValue));
    }
    if (changes.placeholder && this.mathFieldElement) {
      this.mathFieldElement.placeholder = changes.placeholder.currentValue;
    }
    if (changes.readonly && this.mathFieldElement) {
      this.mathFieldElement.readOnly = changes.readonly.currentValue;
      // A read-only field has no border (`.read-only`), which the template sets only after this.
      if (this.heightLimited) afterNextRender(() => this.updateHeight(), { injector: this.injector });
    }
    if (changes.multiline && !changes.multiline.firstChange) {
      this.updateWrapStyle();
      if (!this.multiline) this.rebuildField();
      this.setFieldValue(this.toFieldValue(this.value));
    }
    if ((changes.fixedHeight && !changes.fixedHeight.firstChange) ||
      (changes.minHeight && !changes.minHeight.firstChange) ||
      (changes.heightLimited && !changes.heightLimited.firstChange)) {
      this.updateHeight();
    }
  }

  /** The height goes on MathLive's own element, which so becomes the box that scrolls: MathLive keeps the
      cursor in view by scrolling that element, as lines are added below its edge (`scrollIntoView`), and
      would not scroll a box around it. Its line height is set to `normal`: the element's own line height,
      which the math field's "Zeilenhöhe" sets, adds to the room around MathLive's lines -- 2 px at 200 %,
      up to 17 px at 300 % -- and would leave the rows short of their lines. The lines themselves take
      their height from MathLive (#1703).
      With a limited height the element's layout hands the field what is left, and a fixed height is only
      where it starts from. The minimum height cannot stay on the element, where it would beat the limit
      (#1753): it goes inside, onto the box that holds MathLive's container, less the field's padding and
      border, so that the rows are room to be filled -- as high as before where the element has space for
      them, scrolled where it has not. MathLive holds its container itself at `min-height: auto
      !important`. The padding and border come from the theme and are read from the field, which has them
      only on the page: it is measured again when it joins it (`onMount`), and when it becomes read-only or
      editable, which takes its border away or gives it back. */
  private updateHeight(): void {
    const { style } = this.mathFieldElement;
    const { minHeight } = this;
    const fixed = this.fixedHeight !== null;
    const scrolls = fixed || this.heightLimited;
    const rowsInside = this.heightLimited && minHeight !== null;
    style.height = fixed ? `${this.fixedHeight}px` : '';
    style.overflowY = scrolls ? 'auto' : '';
    style.minHeight = minHeight !== null && !rowsInside ? `${minHeight}px` : '';
    style.lineHeight = fixed || minHeight !== null ? 'normal' : '';
    if (!scrolls) {
      this.panStyle?.remove();
      this.panStyle = undefined;
    } else if (!this.panStyle) {
      this.panStyle = this.addShadowStyle(MathInputComponent.PAN_STYLE);
    }
    this.rowsStyle?.remove();
    this.rowsStyle = rowsInside ? this.addShadowStyle(this.createRowsStyle(minHeight)) : undefined;
  }

  private createRowsStyle(minHeight: number): string {
    const field = getComputedStyle(this.mathFieldElement);
    const frame = [field.paddingTop, field.paddingBottom, field.borderTopWidth, field.borderBottomWidth]
      .reduce((sum, width) => sum + (parseFloat(width) || 0), 0);
    return `${MathInputComponent.ROWS_BOX} { display: block; min-height: ${minHeight - frame}px; }`;
  }

  /** MathLive makes a value in `\displaylines` the root of the field itself, and a value set later only
      replaces what is inside it: the field stays multi-line. Moved in the page, the field is built anew
      from its value as text (see `onMount`), and the text of one line has no `\displaylines`. A value of
      several lines stays as it is. */
  private rebuildField(): void {
    this.inputRef.nativeElement.appendChild(this.mathFieldElement);
  }

  /** Puts the rules of `WRAP_STYLE` into MathLive's shadow root while the field is multi-line, and takes
      them out again when it is made single-line. */
  private updateWrapStyle(): void {
    if (!this.multiline) {
      this.wrapStyle?.remove();
      this.wrapStyle = undefined;
    } else if (!this.wrapStyle) {
      this.wrapStyle = this.addShadowStyle(MathInputComponent.WRAP_STYLE);
    }
  }

  private static createWrapStyle(): string {
    const row = '.ML__multiline_environment > .col-align-l > .ML__vlist-t > .ML__vlist-r';
    const line = `${row} > .ML__vlist > span > span`;
    const struts = '.ML__latex:has(> .ML__multiline_environment) > :is(.ML__strut, .ML__strut--bottom)';
    const carets = ':is(.ML__text-caret, .ML__latex-caret)::after';
    return `
      ${carets} { border-right: none !important; padding-right: var(--_caret-width); }
      .ML__text-caret::after { background: var(--_caret-color); }
      .ML__latex-caret::after { background: var(--_latex-color); }
      .ML__latex, .ML__base { width: auto !important; }
      .ML__content { container-type: inline-size; overflow-x: auto !important; }
      ${line} > .ML__text { white-space: pre-wrap !important; }
      ${row} > .ML__vlist { height: auto !important; }
      ${row} > .ML__vlist > span { position: static !important; display: block !important; height: auto !important; }
      ${row} > .ML__vlist > span + span { margin-top: 0.2em; }
      ${row} > .ML__vlist > span > .ML__pstrut { display: none !important; }
      ${line} { height: auto !important; max-width: 100cqw; }
      ${row}:not(:first-child) { display: none !important; }
      ${struts} { display: none !important; }`;
  }

  /** Rules for MathLive's shadow root, which no stylesheet outside reaches. A `<style>` of its own per field
      rather than one shared constructed sheet: `new CSSStyleSheet()` throws in Safari before 16.4, and
      would take every math input down with it. */
  private addShadowStyle(rules: string): HTMLStyleElement {
    const style = this.mathFieldElement.ownerDocument.createElement('style');
    style.textContent = rules;
    this.mathFieldElement.shadowRoot?.appendChild(style);
    return style;
  }

  private toFieldValue(value: string | undefined): string {
    if (!this.multiline || value?.startsWith('\\displaylines{')) return value || '';
    return `\\displaylines{${value || ''}}`;
  }

  // eslint-disable-next-line
  setFocus(offset?: number): void {
    this.mathFieldElement.focus();
  }

  /** The keyboard turns to the tab of the new mode (#1692) here, not on the focus: Safari leaves the focus
      in the field when the switch is pressed, so no focusin follows. A closed keyboard opens on it.
      MathLive converts what is selected into the new mode, and a box converts into nothing. The key of a
      fraction or root selects its first box, so the switch pressed after it took the box away (#1720): the
      mode is changed with the cursor in front of the box, and the box is selected again afterwards. */
  setParseMode(event: MatButtonToggleChange) {
    const field = this.mathFieldElement;
    const box = field.getValue(field.selection, 'latex') === '\\placeholder{}' ? field.selection : undefined;
    // Before the mode is set: while the switch shows text, formula mode at the start of a line is called off.
    this.modeShown = event.value;
    if (box) field.position = box.ranges[0][0];
    field.mode = event.value;
    // MathLive converts a selection into the new mode without an input announcing it (`onMount`).
    this.valueWritten = this.fieldValue();
    if (box) field.selection = box;
    field.focus();
    MathKeyboardAdapter.showLayout(this.openingIndex());
  }

  /** Also marks something typed or inserted in text mode for `onModeChange` -- in a field whose mode can be
      switched, and a new line in a multi-line field --, until MathLive announces its selection
      (`endTextInput`). A change that ends without one is unmarked on the next turn of the event loop; not on
      the next microtask, which zone.js runs as soon as this listener returns, before the change is made. A
      deletion is not marked: it takes the field into formula mode where it ends in a formula, as before, and
      the box an emptied structure gets back after it is a formula's (`onInput`). A new line is announced
      twice, as the line break and as the line MathLive then adds (`isNewRow`), and stays marked until its
      selection. In a field whose mode can be switched, undo and redo are marked in both modes (#1720): the
      step they bring back has its own mode, which MathLive would otherwise change for the cursor it brings
      back, recording a step of its own that every further undo returned to.
      Only a multi-line field in text mode gets the new line (#1696). Everywhere else the line is called off,
      not the line break, so that Return and the Enter key of the formula keyboard do what they do in a
      single-line field. That covers a field without „Mehrzeilig“ whose value has several lines, where
      MathLive would add the line all the same. The line is told by coming right after the line break:
      announced on its own, it looks like an empty value set from outside. MathLive's shortcuts that add a
      line without a line break are taken out in `onMount` (`ROW_COMMANDS`).
      A deletion that would take a function with its base or exponent, or put the caret elsewhere, is handled
      here, see `keepFunctionOfScript` for which ones are cancelled and replaced, with their value going out
      from here, and which go ahead. */
  onBeforeInput(event: Event) {
    if (this.insertDollar(event)) return;
    const newRow = this.lineBreakUnderway && MathInputComponent.isNewRow(event);
    this.lineBreakUnderway = MathInputComponent.isLineBreak(event);
    if (this.lineBreakUnderway) {
      this.ngZone.runOutsideAngular(() => setTimeout(() => {
        this.lineBreakUnderway = false;
      }));
    }
    if (newRow && !(this.multiline && this.mathFieldElement.mode === 'text')) {
      event.preventDefault();
      return;
    }
    this.boxesBeforeInput = EmptyBoxRestorer.countBoxes(this.mathFieldElement);
    this.emptyKeyBracketBeforeInput = MathInputComponent.isDeletion(event) ?
      EmptyKeyBracketRemover.emptyKeyBracketAt(this.mathFieldElement) : undefined;
    this.selectionDeleted = MathInputComponent.isDeletion(event) && !this.mathFieldElement.selectionIsCollapsed;
    this.textInputUnderway = !MathInputComponent.isDeletion(event) && (this.textInputUnderway ||
      (this.enableModeSwitch && MathInputComponent.isHistory(event)) ||
      (this.mathFieldElement.mode === 'text' &&
        (this.enableModeSwitch || (this.multiline && MathInputComponent.isLineBreak(event)))));
    if (this.textInputUnderway) {
      this.ngZone.runOutsideAngular(() => setTimeout(this.endTextInput));
    }
    this.keepFunctionOfScript(event);
  }

  /** A deletion in a script of a function, which MathLive would turn into deleting the whole function, is
      cancelled and replaced right away. A script that is all selected, or all of it the word of Alt+Backspace
      or Alt+Delete, is left empty, and the base of a log gets its box back (`SelectedScriptDeletion`, #1768,
      #1795). In the base of a log, an exponent of log or ln and an index of ln (`LogScriptDeletion`): a
      Backspace at the start of the filled script only moves the caret out of it (#1768, #1782, #1795), and
      one after a character deletes that character alone (#1757, #1782, #1795).
      A Backspace in an empty exponent of a function, or in the empty limit of lim or of an integral, takes
      the script out and leaves the caret behind the function (`EmptyScriptDeletion`, #1782, #1794), where
      MathLive put the caret elsewhere, or took ln and log whole; an empty base of log the caret is then left
      in gets no box, which the next Backspace would take with the log (#1715). So does a base that is only
      its box, if the log has an exponent with content: on a Backspace behind the box, a Delete before it, a
      Backspace or Delete with it selected, Alt+Backspace or Alt+Delete whose word it is, and a cut of it,
      once MathLive has cut; the log stays, the caret goes before it (#1800). A caret only moved changes no
      value. A cut of all of a script goes ahead, as it has to make its copy, once a box is in behind the
      selection (#1768, #1795); MathLive then announces it as any deletion. Out of a script other than the
      base of a log, the box comes out again as soon as MathLive has cut and recorded the cut: in a microtask,
      before any other key reaches the field, which would type over the box. */
  private keepFunctionOfScript(event: Event): void {
    const field = this.mathFieldElement;
    if (MathInputComponent.isCut(event)) {
      if (SelectedScriptDeletion.keepScriptOfCut(field)) {
        queueMicrotask(() => SelectedScriptDeletion.removeBoxOfCut(field));
      } else if (EmptyScriptDeletion.boxOfBaseIsSelected(field)) {
        queueMicrotask(() => EmptyScriptDeletion.removeBaseLeftByCut(field));
      }
      return;
    }
    const word = MathInputComponent.wordDeletion(event);
    if (word) {
      if (SelectedScriptDeletion.deleteWordTakingScript(field, word === 'backward')) {
        this.endReplacedDeletion(event);
      }
      return;
    }
    const backward = MathInputComponent.isBackwardDeletion(event);
    if (!backward && !MathInputComponent.isForwardDeletion(event)) return;
    if (EmptyScriptDeletion.removeBoxedBase(field, backward) ||
      (backward && EmptyScriptDeletion.removeEmptyScript(field))) {
      // Only an empty part went, no character: a base the caret is left in stays without a box
      event.preventDefault();
      this.emitValue();
      return;
    }
    if (backward && LogScriptDeletion.leaveScriptAtStart(field)) {
      event.preventDefault();
      return;
    }
    if (SelectedScriptDeletion.deleteSelectedScript(field) ||
      (backward && LogScriptDeletion.deleteCharacterTakingLog(field))) this.endReplacedDeletion(event);
  }

  /** Cancels the deletion MathLive is announcing, which was replaced by a deletion of its own: of characters,
      or of a selection. MathLive announces nothing of a deletion made while it announces another, so what
      `onInput` does after a deletion is done here: the base gets its box back if it was emptied, and the
      value goes out. The boxes were counted for the cancelled deletion. */
  private endReplacedDeletion(event: Event): void {
    event.preventDefault();
    EmptyBoxRestorer.restore(this.mathFieldElement, this.boxesBeforeInput);
    this.emitValue();
  }

  /** MathLive takes a `$` typed in text mode for the start of a formula, as in pasted text such as
      `Preis $x$`, and inserted nothing (#1762). Its change is called off, and the `$` goes in as the
      character instead, in the form formula mode gives it and MathLive reads back: `\$`. Taken from the
      change MathLive announces, not from the key: a soft keyboard, as on Android, sends a keydown without
      the key and the character with the input. The formula keyboard has no `$`. Returns whether it did.
      Inserted once MathLive has finished the change it announced: it records an undo step after it, and the
      first undo would have brought back the same `$`. */
  private insertDollar(event: Event): boolean {
    if (!(event instanceof InputEvent) || event.data !== '$' || this.mathFieldElement.mode !== 'text') return false;
    event.preventDefault();
    queueMicrotask(() => {
      this.mathFieldElement.executeCommand(['insert', '\\text{\\$}', { mode: 'math', format: 'latex' }]);
    });
    return true;
  }

  /** After a deletion, before the value goes out: a bracket of a key, such as |x|, that was empty already is
      deleted (#1715), a structure that was emptied, such as a root or |x|, gets its box back (#760, #1715),
      and a field left with nothing but empty lines is emptied (#1692). The bracket goes first, so that the
      part it was in gets its box with the same input. The bracket is taken from the field before the
      removal, as the removal is a deletion of its own and notes again. The input that only announces a value
      set from outside does not go out (#1734), see `emitValue`. */
  onInput(event: Event) {
    this.inputSinceComposition = true;
    if (MathInputComponent.isDeletion(event)) {
      const emptyKeyBracket = this.emptyKeyBracketBeforeInput;
      if (emptyKeyBracket) {
        const forward = MathInputComponent.isForwardDeletion(event);
        EmptyKeyBracketRemover.remove(this.mathFieldElement, emptyKeyBracket, forward);
      }
      EmptyBoxRestorer.restore(this.mathFieldElement, this.boxesBeforeInput);
      this.removeEmptyLines();
    }
    if (this.enableModeSwitch && MathInputComponent.isHistory(event)) {
      // The mode came back with the step, without a change of mode to announce (`onBeforeInput`).
      this.modeShown = this.mathFieldElement.mode;
      this.selectBoxAfterHistory();
    }
    this.emitValue();
  }

  /** Sends the field's value out, unless it only announces a value set from outside (#1734). */
  private emitValue(): void {
    const value = this.fieldValue();
    this.valueWritten = value;
    if (value === this.valueSetFromOutside) return;
    this.valueSetFromOutside = undefined;
    this.valueChange.emit(value);
  }

  /** After an undo or a redo: a box was selected in the step brought back when the switch was pressed there,
      but the step keeps the cursor `setParseMode` put in front of the box, so what was typed next landed
      beside it. An empty box directly behind the cursor is selected again (#1720). */
  private selectBoxAfterHistory(): void {
    const field = this.mathFieldElement;
    const position = field.position;
    if (field.selectionIsCollapsed && field.getValue(position, position + 1, 'latex') === '\\placeholder{}') {
      field.selection = { ranges: [[position, position + 1]] };
    }
  }

  /** Text deleted across several lines at once, as when all of it is selected, leaves the lines behind,
      empty: `\displaylines{\\ }` for two. The field kept their height, and the value went out as an answer.
      The field is set back to its empty value instead, a single line. Only a deleted selection does this:
      lines deleted one by one go with their characters, and empty lines left after a single character are
      ones the student made. The reset is silent, so the field keeps its mode, and the value goes out from
      `onInput`. `setValue` adds a step to the undo history: undo brings the text back, and the step before
      that is the copy of it MathLive takes before every deletion, so the next undo seems to do nothing. */
  private removeEmptyLines(): void {
    if (!this.selectionDeleted || !/^\\displaylines\{(\\\\\s*)+\}$/.test(this.mathFieldElement.getValue())) return;
    this.mathFieldElement.setValue(this.toFieldValue(''), { format: 'latex', silenceNotifications: true });
  }

  /** Whether MathLive's `beforeinput` or `input` is of a deletion. Safari strips `inputType` from the event,
      so MathLive also hands it on as `data` — but only when the input brings no text, and pasted text is
      there instead. Only a whole deletion type of the Input Events specification counts, so that pasted text
      such as "deleted" or "deleteItem" does not (#1725). */
  private static isDeletion(event: Event): boolean {
    return event instanceof InputEvent && MathInputComponent.DELETION_TYPE.test(event.inputType || event.data || '');
  }

  /** The deletion types of the Input Events specification, of which MathLive sends a part. */
  private static readonly DELETION_TYPE =
    /^delete(Content(Backward|Forward)?|(Word|SoftLine|HardLine)(Backward|Forward)|EntireSoftLine|By(Drag|Cut))$/;

  /** Whether MathLive's `beforeinput` or `input` is of an undo or a redo, read as `isDeletion` reads its own. */
  private static isHistory(event: Event): boolean {
    return event instanceof InputEvent && ['historyUndo', 'historyRedo'].includes(event.inputType || event.data || '');
  }

  /** Whether MathLive's `beforeinput` is of a deletion backward, by Backspace, read as `isDeletion` reads its
      own. */
  private static isBackwardDeletion(event: Event): boolean {
    return event instanceof InputEvent && (event.inputType || event.data) === 'deleteContentBackward';
  }

  /** Whether MathLive's `beforeinput` or `input` is of a deletion forward, by Delete, read as `isDeletion`
      reads its own. */
  private static isForwardDeletion(event: Event): boolean {
    return event instanceof InputEvent && (event.inputType || event.data) === 'deleteContentForward';
  }

  /** The direction of the word MathLive's `beforeinput` deletes, by Alt+Backspace or Alt+Delete, read as
      `isDeletion` reads its own; `undefined` if it deletes none. */
  private static wordDeletion(event: Event): 'backward' | 'forward' | undefined {
    const type = event instanceof InputEvent ? event.inputType || event.data : undefined;
    if (type === 'deleteWordBackward') return 'backward';
    return type === 'deleteWordForward' ? 'forward' : undefined;
  }

  /** Whether MathLive's `beforeinput` is of a cut, read as `isDeletion` reads its own. */
  private static isCut(event: Event): boolean {
    return event instanceof InputEvent && (event.inputType || event.data) === 'deleteByCut';
  }

  /** Whether MathLive's `beforeinput` is of Return or of the Enter key, read as `isDeletion` reads its own. */
  private static isLineBreak(event: Event): boolean {
    return event instanceof InputEvent && (event.inputType || event.data) === 'insertLineBreak';
  }

  /** Whether MathLive's `beforeinput` could be of the line it adds after a line break inside
      `\displaylines`. MathLive announces the line as `insertText` without the text, and so hands on the type
      as `data`, as for `isDeletion`. It does the same for an empty value, which is why `onBeforeInput` asks
      only right after a line break. Text typed, inserted or pasted carries itself. */
  private static isNewRow(event: Event): boolean {
    return event instanceof InputEvent && event.data === 'insertText';
  }

  /** A keyboard that was closed opens on the tab of `openingIndex`; one that is open keeps its tab, see
      `MathKeyboardAdapter.open`. */
  onFocusIn() {
    this.updateKeyboardLayout();
    this.focusIn.emit(this.mathFieldElement);
    MathKeyboardAdapter.open(this.openingIndex());
  }

  /** The tab the keyboard opens on, and turns to when the switch is pressed: in a field whose input mode
      can be switched the one of the mode (#1692), the first otherwise. Typing, moving the cursor and undo
      leave the tab as it is, so that a tab the student chose stays. */
  private openingIndex(): number {
    if (!this.enableModeSwitch) return 0;
    const mode = this.mathFieldElement.mode === 'text' ? 'text' : 'math';
    return MathKeyboardLayouts.openingIndex(this.mathKeyboardPresets, mode);
  }

  /** Assigns the layouts only when they differ from the keyboard's: mathlive rebuilds the keyboard on
      every assignment, with new layer IDs, and so drops back to the first layer. On the iPad the focus
      bounces back into the field after every key tap, and the layout jumped back to the first one
      after each character (#1600). */
  private updateKeyboardLayout(): void {
    const layouts = MathKeyboardLayouts.select(this.mathKeyboardPresets, this.multiline);
    const currentLayouts = MathKeyboardAdapter.keyboard.layouts;
    if (currentLayouts.length === layouts.length &&
      layouts.every((layout, index) => currentLayouts[index] === layout)) return;
    MathKeyboardAdapter.keyboard.layouts = layouts;
  }

  onFocusOut(event: FocusEvent) {
    /* On the iPad every tap on a key of the formula keyboard takes the focus away from the field for
       a moment, without a relatedTarget, and the field has it back at once. Closing the keyboard on
       that focusout closed it after every character, and since mathlive still counted the field as
       focused, tapping it again opened nothing (#1600). Such a focusout, and one into the keyboard
       itself, is therefore only acted on when the field has not got its focus back a moment later.
       One that names another element as the new focus is acted on at once as before. */
    if (event.relatedTarget && !MathKeyboardAdapter.contains(event.relatedTarget)) {
      this.focusOut.emit(this.mathFieldElement);
      MathKeyboardAdapter.keyboard.hide();
      return;
    }
    clearTimeout(this.focusOutTimeout);
    this.focusOutTimeout = setTimeout(() => {
      const focusedElement = this.mathFieldElement.ownerDocument.activeElement;
      if (focusedElement === this.mathFieldElement) return;
      this.focusOut.emit(this.mathFieldElement);
      this.hideKeyboardUnlessMathFieldFocused();
    });
  }

  /** A field that has the focus by now has already shown the keyboard for itself -- the focus out of the
      field left behind can arrive after it, mathlive's own focusout as well. */
  private hideKeyboardUnlessMathFieldFocused(): void {
    if (!(this.mathFieldElement.ownerDocument.activeElement instanceof MathfieldElement)) {
      MathKeyboardAdapter.keyboard.hide();
    }
  }
}
