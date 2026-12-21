// eslint-disable-next-line max-classes-per-file
import {
  ComponentFixture, fakeAsync, flush, TestBed, tick
} from '@angular/core/testing';
import {
  ChangeDetectionStrategy, Component, NgModule, SimpleChange
} from '@angular/core';
import { MathfieldElement, Selector } from 'mathlive';
import { MatButtonToggle, MatButtonToggleChange, MatButtonToggleModule } from '@angular/material/button-toggle';
import { userEvent } from 'vitest/browser';
import { EmptyBoxRestorer } from 'common/modules/math-editor/utils/empty-box-restorer';
import { EmptyScriptDeletion } from 'common/modules/math-editor/utils/empty-script-deletion';
import { ENTER_KEY } from 'common/modules/math-editor/configs/formula-keyboard-presets.config';
import { MathFieldRowsHeightPipe } from 'common/pipes/math-field-rows-height.pipe';
import { MathEditorModule } from 'common/modules/math-editor/math-editor.module';
import { MathInputComponent } from './math-input.component';

/* The properties panel around the preset field is OnPush and is not told of what happens in the field. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<aspect-math-input value="x\\text{abc}" [enableModeSwitch]="true"></aspect-math-input>'
})
class OnPushHostComponent {}

/* The compiler reads an inline template against the module its component belongs to. */
@NgModule({ declarations: [OnPushHostComponent], imports: [MathEditorModule] })
class OnPushHostModule {}

describe('MathInputComponent', () => {
  let component: MathInputComponent;
  let fixture: ComponentFixture<MathInputComponent>;

  const createParseModeChange = (value: string): MatButtonToggleChange => new MatButtonToggleChange(
    null as unknown as MatButtonToggle, value
  );

  /* For a test that cannot be fakeAsync (§7): MathLive announces a change one turn of the event loop after
     it, and tick() does not reach that where the field is set up, moved or typed into in the test. */
  const nextTurn = (): Promise<unknown> => new Promise(resolve => {
    setTimeout(resolve);
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MathInputComponent],
      imports: [MatButtonToggleModule]
    }).compileComponents();

    fixture = TestBed.createComponent(MathInputComponent);
    component = fixture.componentInstance;
    component.value = '1+2';
    fixture.detectChanges();
  });

  /* window.mathVirtualKeyboard is a page-wide singleton, so a spy left on it outlives the test and
     hands its recorded calls to the next spy on the same method. */

  it('should append the math field element to the input container', () => {
    expect(fixture.nativeElement.querySelector('math-field')).toBeTruthy();
  });

  it('should apply the initial value to the math field', () => {
    expect(component.mathFieldElement.getValue()).toBe('1+2');
  });

  // MathLive draws a link only with an http or https address, and otherwise 🚫 for the whole field.
  it('should show the text of a link without an http(s) address and keep its value (#1811)', async () => {
    const linkFixture = TestBed.createComponent(MathInputComponent);
    linkFixture.componentInstance.value = '\\href{www.iqb.de}{Link}';
    const field = linkFixture.componentInstance.mathFieldElement;
    const shownAfterBuild = async (build: () => void): Promise<string | null | undefined> => {
      const mounted = new Promise(resolve => {
        field.addEventListener('mount', resolve, { once: true });
      });
      build();
      await mounted;
      await new Promise(resolve => {
        requestAnimationFrame(resolve);
      });
      return field.shadowRoot?.querySelector('.ML__latex')?.textContent;
    };
    expect(await shownAfterBuild(() => linkFixture.detectChanges())).toBe('Link');
    expect(field.getValue()).toBe('\\href{www.iqb.de}{Link}');
    // A move in the page builds the field anew, and MathLive keeps no macros across it.
    expect(await shownAfterBuild(() => field.parentElement?.appendChild(field))).toBe('Link');
  });

  it('should update the math field value on input changes', () => {
    component.ngOnChanges({
      value: new SimpleChange('1+2', 'x^2', false)
    });
    expect(component.mathFieldElement.getValue()).toBe('x^2');
  });

  // MathLive announces an empty value as text inserted without the text, as it announces a new line (#1696).
  it('should empty the math field when its value is emptied', () => {
    component.ngOnChanges({
      value: new SimpleChange('1+2', '', false)
    });
    expect(component.mathFieldElement.getValue()).toBe('');
  });

  /* The editor's preset field keeps its input when the selection moves on to another formula field. After
     a preset that ends in text the field stood in text mode, took the next preset in as text and saved
     it so: x^2 became \text{x\textasciicircum2} (#1736). */
  it('should take a formula handed in later as a formula while the field is in text mode (#1736)', fakeAsync(() => {
    component.enableModeSwitch = true;
    component.ngOnChanges({ value: new SimpleChange('1+2', '\\text{abc}', false) });
    tick();
    expect(component.mathFieldElement.mode).toBe('text');
    component.ngOnChanges({ value: new SimpleChange('\\text{abc}', 'x^2', false) });
    tick();
    expect(component.mathFieldElement.getValue()).toBe('x^2');
    expect(component.mathFieldElement.mode).toBe('math');
  }));

  /* A field in a test is on the page when it is set up, as in the paging mode CONCAT_SCROLL. A value set
     there from outside went out as input, and the player reported an untouched field as changed (#1734).
     Not fakeAsync (§7) where the field is set up or moved in the test: MathLive's announcement is then
     scheduled from the fixture's NgZone or from its own mount, which tick() does not reach. */
  describe('given a value from outside (#1734)', () => {
    let typedField: MathfieldElement | undefined;

    afterEach(() => {
      typedField?.blur();
      typedField = undefined;
      window.mathVirtualKeyboard.hide();
    });

    it('should not emit a value handed in twice before MathLive announces it', fakeAsync(() => {
      const emitSpy = vi.spyOn(component.valueChange, 'emit');
      component.ngOnChanges({ value: new SimpleChange('1+2', 'x^2', false) });
      component.ngOnChanges({ value: new SimpleChange('x^2', 'x^3', false) });
      tick();
      expect(emitSpy).not.toHaveBeenCalled();
    }));

    it('should not emit the value it is set up with', async () => {
      const presetFixture = TestBed.createComponent(MathInputComponent);
      presetFixture.componentInstance.value = 'x^2';
      const emitSpy = vi.spyOn(presetFixture.componentInstance.valueChange, 'emit');
      presetFixture.detectChanges();
      await nextTurn();
      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should not emit a value handed in later', fakeAsync(() => {
      const emitSpy = vi.spyOn(component.valueChange, 'emit');
      component.ngOnChanges({ value: new SimpleChange('1+2', 'x^2', false) });
      tick();
      expect(emitSpy).not.toHaveBeenCalled();
    }));

    it('should not emit the value a multi-line field gets back after a move in the page', async () => {
      const multilineFixture = TestBed.createComponent(MathInputComponent);
      multilineFixture.componentInstance.value = 'x';
      multilineFixture.componentInstance.multiline = true;
      multilineFixture.detectChanges();
      await nextTurn();
      const field = multilineFixture.componentInstance.mathFieldElement;
      const emitSpy = vi.spyOn(multilineFixture.componentInstance.valueChange, 'emit');
      const mounted = new Promise(resolve => {
        field.addEventListener('mount', resolve, { once: true });
      });
      field.parentElement?.appendChild(field);
      await mounted;
      await nextTurn();
      expect(emitSpy).not.toHaveBeenCalled();
    });

    /* A field set up before its page joins the document, as in the paging mode SEPARATE, hears nothing
       of its value: the first input is the student's own and goes out, even with the value not passed
       over yet. */
    it('should emit the first input after a value that was not announced', async () => {
      const lateFixture = TestBed.createComponent(MathInputComponent);
      const host = lateFixture.nativeElement as HTMLElement;
      const page = host.parentElement as HTMLElement;
      host.remove();
      lateFixture.componentInstance.value = 'x';
      lateFixture.detectChanges();
      const field = lateFixture.componentInstance.mathFieldElement;
      const mounted = new Promise(resolve => {
        field.addEventListener('mount', resolve, { once: true });
      });
      page.appendChild(host);
      await mounted;
      await nextTurn();
      const emitSpy = vi.spyOn(lateFixture.componentInstance.valueChange, 'emit');
      typedField = field;
      field.focus();
      field.executeCommand(['typedText', '2']);
      await nextTurn();
      expect(emitSpy).toHaveBeenCalledWith('x2');
    });
  });

  describe('on a press on the field\'s frame (#1648)', () => {
    /* Inside the padding, so that MathLive takes the press as one on the field and counts it as
       focused -- the state in which only the browser's focus is missing. */
    const pressFrame = (): void => {
      const field = component.mathFieldElement;
      field.style.padding = '8px';
      const frame = field.getBoundingClientRect();
      field.dispatchEvent(new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        buttons: 1,
        clientX: frame.left + 3,
        clientY: frame.top + 3
      }));
    };

    afterEach(() => {
      component.mathFieldElement.blur();
      window.mathVirtualKeyboard.hide();
    });

    it('should take the focus', () => {
      pressFrame();
      expect(document.activeElement).toBe(component.mathFieldElement);
    });
  });

  /* A view can reach the page after its setup, and MathLive has a context menu only while the field is
     on the page. Until #1648 a timer switched it off one turn of the event loop after setup, too early
     for such a field; this one joins the page after that turn. Not fakeAsync (§7): MathLive announces
     the mount in a microtask of its own, which flushMicrotasks() does not reach. */
  it('should switch off the context menu of a field that joins the page after its setup', async () => {
    const lateFixture = TestBed.createComponent(MathInputComponent);
    const host = lateFixture.nativeElement as HTMLElement;
    const page = host.parentElement as HTMLElement;
    host.remove();
    lateFixture.detectChanges();
    await new Promise(resolve => {
      setTimeout(resolve);
    });
    const field = lateFixture.componentInstance.mathFieldElement;
    const mounted = new Promise(resolve => {
      field.addEventListener('mount', resolve, { once: true });
    });
    page.appendChild(host);
    await mounted;
    expect(field.menuItems).toEqual([]);
  });

  /* MathLive puts the value and the cursor into a field it builds without announcing the cursor, and the
     field stood in formula mode after a value ending in text: set up before its page joined the document,
     as in the paging modes separate and buttons, or moved, as in a drag in the editor. Not fakeAsync (§7):
     MathLive announces the mount in a microtask of its own, which flushMicrotasks() does not reach. */
  describe('when MathLive builds the field after its setup (#1727)', () => {
    const mountOf = (field: MathfieldElement): Promise<unknown> => new Promise(resolve => {
      field.addEventListener('mount', resolve, { once: true });
    });

    const setUpOffThePage = async (
      value: string, enableModeSwitch = true
    ): Promise<ComponentFixture<MathInputComponent>> => {
      const lateFixture = TestBed.createComponent(MathInputComponent);
      const host = lateFixture.nativeElement as HTMLElement;
      const page = host.parentElement as HTMLElement;
      host.remove();
      lateFixture.componentInstance.value = value;
      lateFixture.componentInstance.enableModeSwitch = enableModeSwitch;
      lateFixture.detectChanges();
      const mounted = mountOf(lateFixture.componentInstance.mathFieldElement);
      page.appendChild(host);
      await mounted;
      lateFixture.detectChanges();
      return lateFixture;
    };

    it('should stand in text mode after a value ending in text, the switch showing Text', async () => {
      const lateFixture = await setUpOffThePage('y\\text{ Antwort}');
      expect(lateFixture.componentInstance.mathFieldElement.mode).toBe('text');
      const checked = lateFixture.nativeElement.querySelector('.mat-button-toggle-checked') as HTMLElement;
      expect(checked.textContent?.trim()).toBe('Text');
    });

    it('should stay in formula mode after a value ending in a formula', async () => {
      const lateFixture = await setUpOffThePage('\\text{a}x');
      expect(lateFixture.componentInstance.mathFieldElement.mode).toBe('math');
    });

    // The change of mode was a step of its own in the undo history, which Ctrl+Z took back into formula mode.
    it('should stay in text mode after an undo right after the setup', async () => {
      const lateFixture = await setUpOffThePage('y\\text{ Antwort}');
      lateFixture.componentInstance.mathFieldElement.executeCommand('undo');
      expect(lateFixture.componentInstance.mathFieldElement.mode).toBe('text');
    });

    // Without the switch there would be no way back to formulas, and what is typed after the value is one.
    it('should stay in formula mode after a value ending in text in a field without the mode switch', async () => {
      const lateFixture = await setUpOffThePage('y\\text{ Antwort}', false);
      expect(lateFixture.componentInstance.mathFieldElement.mode).toBe('math');
    });

    // On the page at setup, as in the editor: only a value set there loses its mode in a move.
    it('should stand in text mode again after a move in the page', async () => {
      const movedFixture = TestBed.createComponent(MathInputComponent);
      movedFixture.componentInstance.value = 'y\\text{ Antwort}';
      movedFixture.componentInstance.enableModeSwitch = true;
      movedFixture.detectChanges();
      const field = movedFixture.componentInstance.mathFieldElement;
      await new Promise(resolve => {
        setTimeout(resolve);
      });
      const mounted = mountOf(field);
      field.parentElement?.appendChild(field);
      await mounted;
      expect(field.mode).toBe('text');
    });
  });

  /* The properties panel takes its field out of the page when its tab is left. MathLive forgets the mode of a field
     off the page and answers 'math', and the switch, bound to that answer, changed while Angular checked it: NG0100
     and the editor's error dialog (#1906). */
  it('should keep showing Text while a field in text mode is off the page', async () => {
    const textFixture = TestBed.createComponent(MathInputComponent);
    textFixture.componentInstance.value = 'y\\text{ Antwort}';
    textFixture.componentInstance.enableModeSwitch = true;
    textFixture.detectChanges();
    await nextTurn();
    textFixture.detectChanges();
    const checkedLabel = (): string | undefined => (textFixture.nativeElement as HTMLElement)
      .querySelector('.mat-button-toggle-checked')?.textContent?.trim();
    expect(checkedLabel()).toBe('Text');

    textFixture.componentInstance.mathFieldElement.remove();
    textFixture.detectChanges();

    expect(checkedLabel()).toBe('Text');
  });

  it('should update the readonly state of the math field on input changes', () => {
    expect(component.mathFieldElement.readOnly).toBe(false);
    component.ngOnChanges({
      readonly: new SimpleChange(false, true, false)
    });
    expect(component.mathFieldElement.readOnly).toBe(true);
  });

  it('should emit the current math field value on input', () => {
    const emitSpy = vi.spyOn(component.valueChange, 'emit');
    component.mathFieldElement.setValue('a+b', { format: 'latex' });
    component.onInput(new InputEvent('input', { inputType: 'insertText', data: 'b' }));
    expect(emitSpy).toHaveBeenCalledWith('a+b');
  });

  /* With real key presses: the shortcuts are applied only to keys typed on a physical keyboard, which
     MathLive collects across key presses, and not to `insert` or `executeCommand`. */
  describe('typed on a physical keyboard (#760)', () => {
    const typeInto = async (keys: string): Promise<string> => {
      const field = component.mathFieldElement;
      field.setValue('');
      // The browser's focus, which the keys go to. In the test page MathfieldElement.focus() only makes
      // MathLive count the field as focused and leaves the browser's focus on the body.
      HTMLElement.prototype.focus.call(field);
      await userEvent.keyboard(keys);
      return field.getValue();
    };

    afterEach(() => {
      component.mathFieldElement.blur();
      window.mathVirtualKeyboard.hide();
    });

    it('should keep letters and signs as typed', async () => {
      expect(await typeInto('nnnn5mm<=sin')).toBe('nnnn5mm<=sin');
    });

    it('should give * the multiplication sign of the formula keyboard', async () => {
      expect(await typeInto('3*4')).toBe('3\\cdot4');
    });

    /* MathLive builds the field anew after a move, as in a drag in the editor, and keeps only the options
       it has an attribute for -- the shortcuts are not one of them. */
    it('should keep letters and signs as typed after the field was moved in the page', async () => {
      const field = component.mathFieldElement;
      const mounted = new Promise(resolve => {
        field.addEventListener('mount', resolve, { once: true });
      });
      field.parentElement?.appendChild(field);
      await mounted;
      expect(await typeInto('nnnn5mm<=sin')).toBe('nnnn5mm<=sin');
    });
  });

  /* MathLive writes a `!` typed in text mode as `\!` and reads `\!` as a negative thin space, which leaves
     the LaTeX as it was and takes the `!` out of the field. What the field shows is its text; what goes out
     writes each `!` in text as `\!`, also one MathLive has read and would write as `!`. */
  describe('text typed in text mode (#1762)', () => {
    const shownText = (field: MathfieldElement): string => field.getValue('plain-text');

    const typeText = async (keys: string): Promise<void> => {
      const field = component.mathFieldElement;
      field.setValue('');
      HTMLElement.prototype.focus.call(field);
      component.enableModeSwitch = true;
      component.setParseMode(createParseModeChange('text'));
      await userEvent.keyboard(keys);
    };

    afterEach(() => {
      component.mathFieldElement.blur();
      window.mathVirtualKeyboard.hide();
    });

    it('should show a ! of a value handed in', () => {
      component.ngOnChanges({ value: new SimpleChange('1+2', '\\text{a\\!b}', false) });
      expect(shownText(component.mathFieldElement)).toBe('a!b');
    });

    /* The field passes over the announcement of a value it was handed by comparing it with what it would
       send, `!` written as `\!`: compared with the value as MathLive read it, an untouched preset or answer
       with a `!` in text would go out as changed, as in #1734. */
    it('should not emit a value with a ! in text handed in', fakeAsync(() => {
      const emitSpy = vi.spyOn(component.valueChange, 'emit');
      component.ngOnChanges({ value: new SimpleChange('1+2', '\\text{a\\!b}', false) });
      tick();
      expect(emitSpy).not.toHaveBeenCalled();
    }));

    /* MathLive writes the whole value anew after any change, every `!` in text as `\!`; undo brings back the
       value as it was read, which it writes with `!`. */
    it('should write the ! of a value handed in as \\! after an undo back to it', fakeAsync(() => {
      component.ngOnChanges({ value: new SimpleChange('1+2', '\\text{a\\!b}x', false) });
      tick();
      const field = component.mathFieldElement;
      field.executeCommand('moveToMathfieldEnd');
      field.executeCommand(['insert', '2']);
      tick();
      const emitSpy = vi.spyOn(component.valueChange, 'emit');
      field.executeCommand('undo');
      tick();
      expect(emitSpy).toHaveBeenLastCalledWith('\\text{a\\!b}x');
    }));

    it('should show a ! of the value it is set up with', () => {
      const presetFixture = TestBed.createComponent(MathInputComponent);
      presetFixture.componentInstance.value = '\\text{a\\!b}';
      presetFixture.detectChanges();
      expect(shownText(presetFixture.componentInstance.mathFieldElement)).toBe('a!b');
    });

    it('should keep a typed ! after the field was moved in the page', async () => {
      await typeText('a!b');
      const field = component.mathFieldElement;
      const mounted = new Promise(resolve => {
        field.addEventListener('mount', resolve, { once: true });
      });
      field.parentElement?.appendChild(field);
      await mounted;
      expect(shownText(field)).toBe('a!b');
    });

    // A soft keyboard, as on Android, sends a keydown without the key, and the character with the input.
    it('should take a $ in that comes without its key', async () => {
      await typeText('a');
      component.mathFieldElement.executeCommand(['typedText', '$']);
      await Promise.resolve();
      expect(component.mathFieldElement.getValue()).toBe('\\text{a\\$}');
    });

    it('should take a typed $ in, and stay in text mode', async () => {
      await typeText('a$b');
      const field = component.mathFieldElement;
      expect(field.getValue()).toBe('\\text{a\\$b}');
      expect(field.mode).toBe('text');
    });

    it('should show a typed $ once the value is handed in again', async () => {
      await typeText('a$b');
      const value = component.mathFieldElement.getValue();
      component.ngOnChanges({ value: new SimpleChange('1+2', '', false) });
      component.ngOnChanges({ value: new SimpleChange('', value, false) });
      expect(shownText(component.mathFieldElement)).toBe('a$b');
    });

    it('should take a typed $ out again on undo', async () => {
      await typeText('a$');
      component.mathFieldElement.executeCommand('undo');
      expect(component.mathFieldElement.getValue()).toBe('\\text{a}');
    });

    it('should leave a $ typed in formula mode to MathLive', async () => {
      const field = component.mathFieldElement;
      field.setValue('');
      HTMLElement.prototype.focus.call(field);
      await userEvent.keyboard('a$b');
      expect(field.getValue()).toBe('a\\$b');
    });

    /* MathLive writes a `”` as `''` and reads that back as two `’`; it writes two `’` in a row as `''` too,
       and a `“` and two `‘` alike as two backticks. */
    describe('quotation marks (#1770)', () => {
      it.each([
        ['a "', 'a"b', "\\text{a''b}", 'a”b'],
        ['a “', 'a“b', '\\text{a``b}', 'a“b'],
        ["two '", "a''b", "\\text{a’'b}", 'a’’b'],
        ['two backticks', 'a``b', '\\text{a‘`b}', 'a‘‘b'],
        ['German quotation marks', 'a„b“', '\\text{a„b``}', 'a„b“']
      ])('should keep %s typed once the value is handed in again', async (_, keys, stored, shown) => {
        const emitSpy = vi.spyOn(component.valueChange, 'emit');
        await typeText(keys);
        await nextTurn();
        expect(emitSpy).toHaveBeenLastCalledWith(stored);
        component.ngOnChanges({ value: new SimpleChange('1+2', '', false) });
        component.ngOnChanges({ value: new SimpleChange('', stored, false) });
        expect(shownText(component.mathFieldElement)).toBe(shown);
      });

      it("should show '' in text of a value handed in as ” and not emit it", fakeAsync(() => {
        const emitSpy = vi.spyOn(component.valueChange, 'emit');
        component.ngOnChanges({ value: new SimpleChange('1+2', "\\text{a''b}", false) });
        tick();
        expect(shownText(component.mathFieldElement)).toBe('a”b');
        expect(emitSpy).not.toHaveBeenCalled();
      }));

      /* MathLive keeps the value of a field moved in the page as it writes it, with `''` for a `”`. With the
         mode switch, the field takes the mode of its cursor, and its value goes in once more. */
      it.each([
        ['a "', 'a"b', 'a”b'],
        ["two '", "a''b", 'a’’b']
      ])('should keep %s typed after the field was moved in the page', async (_, keys, shown) => {
        await typeText(keys);
        const field = component.mathFieldElement;
        const mounted = new Promise(resolve => {
          field.addEventListener('mount', resolve, { once: true });
        });
        field.parentElement?.appendChild(field);
        await mounted;
        expect(shownText(field)).toBe(shown);
      });

      /* The value last written from the field goes in again after a move only where it differs from what
         MathLive kept in nothing but its quotation marks: the switch converts a selection without an input. */
      it('should keep a selection converted by the switch after the field was moved in the page', async () => {
        const field = component.mathFieldElement;
        component.ngOnChanges({ value: new SimpleChange('1+2', 'ab', false) });
        await nextTurn();
        HTMLElement.prototype.focus.call(field);
        component.enableModeSwitch = true;
        field.selection = { ranges: [[0, field.lastOffset]] };
        component.setParseMode(createParseModeChange('text'));
        await nextTurn();
        const converted = field.getValue();
        const mounted = new Promise(resolve => {
          field.addEventListener('mount', resolve, { once: true });
        });
        field.parentElement?.appendChild(field);
        await mounted;
        expect(field.getValue()).toBe(converted);
      });

      it('should keep a ” after a selection was converted by the switch and the field was moved', async () => {
        const field = component.mathFieldElement;
        component.ngOnChanges({ value: new SimpleChange('1+2', "\\text{a''b}x", false) });
        await nextTurn();
        HTMLElement.prototype.focus.call(field);
        component.enableModeSwitch = true;
        field.selection = { ranges: [[field.lastOffset - 1, field.lastOffset]] };
        component.setParseMode(createParseModeChange('text'));
        await nextTurn();
        const mounted = new Promise(resolve => {
          field.addEventListener('mount', resolve, { once: true });
        });
        field.parentElement?.appendChild(field);
        await mounted;
        expect(shownText(field)).toBe('a”bx');
      });
    });
  });

  describe('on a deletion (#760)', () => {
    afterEach(() => {
      component.mathFieldElement.blur();
      window.mathVirtualKeyboard.hide();
    });

    it('should give an emptied root its box back before it emits the value', fakeAsync(() => {
      const field = component.mathFieldElement;
      field.focus();
      field.setValue('');
      field.insert('\\sqrt{\\placeholder{}}', { selectionMode: 'placeholder' });
      field.insert('2');
      tick();
      const emitSpy = vi.spyOn(component.valueChange, 'emit');
      field.executeCommand('deleteBackward');
      // MathLive announces the change one turn of the event loop later
      tick();
      expect(field.getValue()).toBe('\\sqrt{\\placeholder{}}');
      expect(emitSpy).toHaveBeenLastCalledWith('\\sqrt{\\placeholder{}}');
    }));

    /* The boxes are counted on `beforeinput`, before MathLive deletes. Deleted alone, as in a root with an
       index, the box must not come back, or the root cannot be deleted at all. */
    it('should let a root with an index be deleted to the end', fakeAsync(() => {
      const field = component.mathFieldElement;
      field.focus();
      field.setValue('');
      field.insert('\\sqrt[3]{\\placeholder{}}', { selectionMode: 'placeholder' });
      field.insert('5');
      tick();
      const values = [1, 2, 3].map(() => {
        field.executeCommand('deleteBackward');
        tick();
        return field.getValue();
      });
      expect(values).toEqual(['\\sqrt[3]{\\placeholder{}}', '\\sqrt[3]{}', '']);
    }));

    // An empty |x| saved before #1715 left a single bar that no deletion inside it took
    it('should delete an |x| that was empty before the deletion, before it emits the value (#1715)', fakeAsync(() => {
      const field = component.mathFieldElement;
      field.focus();
      field.setValue('\\left\\vert\\right\\vert');
      field.position = 1;
      tick();
      const emitSpy = vi.spyOn(component.valueChange, 'emit');
      field.executeCommand('deleteBackward');
      tick();
      expect(field.getValue()).toBe('');
      expect(emitSpy).toHaveBeenCalledWith('');
      expect(emitSpy).not.toHaveBeenCalledWith('\\left.\\right\\vert');
    }));

    // Whether the |x| was empty is asked before the deletion: the one that empties it leaves the bar standing
    it('should leave the bar of an |x| standing on the deletion that empties it (#1715)', fakeAsync(() => {
      const field = component.mathFieldElement;
      field.focus();
      field.setValue('\\left.2\\right\\vert');
      field.position = 2;
      tick();
      field.executeCommand('deleteBackward');
      tick();
      expect(field.getValue()).toBe('\\left.\\right\\vert');
    }));

    it('should delete an empty |x| on Delete as well (#1715)', fakeAsync(() => {
      const field = component.mathFieldElement;
      field.focus();
      field.setValue('\\left\\vert\\right\\vert');
      field.position = 1;
      tick();
      field.executeCommand('deleteForward');
      tick();
      expect(field.getValue()).toBe('');
    }));

    // The bar goes before the box is asked for, so the root it stood in gets its box with the same deletion
    it('should give a root its box back with the deletion that removes the bar in it (#1715)', fakeAsync(() => {
      const field = component.mathFieldElement;
      field.focus();
      field.setValue('\\sqrt{\\left.\\right\\vert}');
      field.position = 2;
      tick();
      field.executeCommand('deleteBackward');
      tick();
      expect(field.getValue()).toBe('\\sqrt{\\placeholder{}}');
    }));

    describe('in the base of a log (#1757)', () => {
      const LOG_WITH_EMPTY_BASE = '\\log_{\\placeholder{}}\\left(\\placeholder{}\\right)';

      const typeIntoBase = (...characters: string[]): void => {
        const field = component.mathFieldElement;
        field.focus();
        field.setValue('');
        field.insert(LOG_WITH_EMPTY_BASE, { selectionMode: 'placeholder' });
        characters.forEach(character => field.insert(character));
        tick();
      };

      type Command = 'deleteBackward' | 'deleteForward' | 'deletePreviousWord' | 'deleteNextWord' | 'undo';
      const run = (command: Command): string => {
        component.mathFieldElement.executeCommand(command);
        tick();
        return component.mathFieldElement.getValue();
      };

      // MathLive took the whole log with any character of its base, leaving the bracket
      it('should delete the characters of the base one by one and give it its box back', fakeAsync(() => {
        typeIntoBase('2', '3');
        const emitSpy = vi.spyOn(component.valueChange, 'emit');
        expect(run('deleteBackward')).toBe('\\log_2\\left(\\placeholder{}\\right)');
        expect(emitSpy).toHaveBeenLastCalledWith('\\log_2\\left(\\placeholder{}\\right)');
        expect(run('deleteBackward')).toBe(LOG_WITH_EMPTY_BASE);
        expect(emitSpy).toHaveBeenLastCalledWith(LOG_WITH_EMPTY_BASE);
      }));

      /* Two keys before the next turn of the event loop, as on a busy device: a deletion made only then found
         the caret where it was, lost the second Backspace and let a character in behind the one to go. */
      it('should take every key pressed before the next turn of the event loop', fakeAsync(() => {
        typeIntoBase('2', '3');
        const field = component.mathFieldElement;
        field.executeCommand('deleteBackward');
        field.executeCommand('deleteBackward');
        tick();
        expect(field.getValue()).toBe(LOG_WITH_EMPTY_BASE);
        typeIntoBase('2', '3');
        field.executeCommand('deleteBackward');
        field.insert('7');
        tick();
        expect(field.getValue()).toBe('\\log_{27}\\left(\\placeholder{}\\right)');
      }));

      /* MathLive sets the mode for the caret after a deletion, but not after one made while it announces the
         Backspace: the field stayed in text mode, and the next character went in as text. */
      it('should go back to formula mode after deleting a character typed in text mode', fakeAsync(() => {
        typeIntoBase('2');
        const field = component.mathFieldElement;
        field.mode = 'text';
        field.executeCommand(['typedText', 'a']);
        tick();
        run('deleteBackward');
        field.executeCommand(['typedText', '3']);
        tick();
        expect(field.getValue()).toBe('\\log_{23}\\left(\\placeholder{}\\right)');
      }));

      // The cancelled Backspace took the step for undo; a step of the deletion's own needed a second undo
      it('should undo a Backspace in the base with one undo', fakeAsync(() => {
        typeIntoBase('2', '3');
        run('deleteBackward');
        expect(run('undo')).toBe('\\log_{23}\\left(\\placeholder{}\\right)');
        expect(run('undo')).toBe(LOG_WITH_EMPTY_BASE);
      }));

      // As with a freshly inserted log: the Backspace on the box goes ahead and takes the log
      it('should let the Backspace on the box of the base take the log', fakeAsync(() => {
        typeIntoBase();
        expect(run('deleteBackward')).toBe('\\left(\\placeholder{}\\right)');
      }));

      // MathLive took the whole log with its base, leaving the bracket (#1768)
      it('should put the caret before the log on a Backspace at the start of a filled base (#1768)', fakeAsync(() => {
        typeIntoBase('2', '3');
        const field = component.mathFieldElement;
        field.executeCommand('moveToPreviousChar');
        field.executeCommand('moveToPreviousChar');
        const emitSpy = vi.spyOn(component.valueChange, 'emit');
        expect(run('deleteBackward')).toBe('\\log_{23}\\left(\\placeholder{}\\right)');
        expect(emitSpy).not.toHaveBeenCalled();
        field.insert('5');
        expect(field.getValue()).toBe('5\\log_{23}\\left(\\placeholder{}\\right)');
      }));

      /* MathLive sets the mode for the caret after it moved, but not when it is moved while MathLive announces
         the Backspace: behind text, the field stayed in formula mode (#1768) */
      it('should go into text mode on a Backspace at the start of a base behind text (#1768)', fakeAsync(() => {
        const field = component.mathFieldElement;
        field.focus();
        field.setValue('\\text{ab}\\log_{2}\\left(8\\right)');
        // 0 is the start of the field, 1 and 2 behind a and b, 3 the start of the base
        field.position = 3;
        tick();
        expect(field.mode).toBe('math');
        run('deleteBackward');
        expect(field.mode).toBe('text');
        field.executeCommand(['typedText', 'c']);
        tick();
        expect(field.getValue()).toBe('\\text{abc}\\log_2\\left(8\\right)');
      }));

      // Delete deletes the first character of the base, as MathLive does
      it('should leave a Delete at the start of the base to MathLive (#1768)', fakeAsync(() => {
        typeIntoBase('2', '3');
        const field = component.mathFieldElement;
        field.executeCommand('moveToPreviousChar');
        field.executeCommand('moveToPreviousChar');
        expect(run('deleteForward')).toBe('\\log_3\\left(\\placeholder{}\\right)');
      }));

      // MathLive widened a selection that is all of the base to the whole log (#1768)
      const deletions = ['deleteBackward', 'deleteForward'] as const;
      it.each(deletions)('should give a selected base its box back on %s (#1768)', command => {
        fakeAsync(() => {
          typeIntoBase('2', '3');
          const field = component.mathFieldElement;
          field.selection = { ranges: [[3, 1]] };
          const emitSpy = vi.spyOn(component.valueChange, 'emit');
          expect(run(command)).toBe(LOG_WITH_EMPTY_BASE);
          expect(emitSpy).toHaveBeenLastCalledWith(LOG_WITH_EMPTY_BASE);
          expect(run('undo')).toBe('\\log_{23}\\left(\\placeholder{}\\right)');
          expect(run('undo')).toBe(LOG_WITH_EMPTY_BASE);
        })();
      });

      // The box is for a deletion only: a character typed over the selected base takes its place
      it('should let a character typed over a selected base replace it (#1768)', fakeAsync(() => {
        typeIntoBase('2', '3');
        const field = component.mathFieldElement;
        field.selection = { ranges: [[3, 1]] };
        tick();
        field.executeCommand(['typedText', '5']);
        tick();
        expect(field.getValue()).toBe('\\log_5\\left(\\placeholder{}\\right)');
      }));

      // Alt+Backspace and Alt+Delete widened a word that is all of the base the same way (#1768)
      it('should give the base its box back on Alt+Backspace behind it (#1768)', fakeAsync(() => {
        typeIntoBase('2', '3');
        const emitSpy = vi.spyOn(component.valueChange, 'emit');
        expect(run('deletePreviousWord')).toBe(LOG_WITH_EMPTY_BASE);
        expect(emitSpy).toHaveBeenLastCalledWith(LOG_WITH_EMPTY_BASE);
        expect(run('undo')).toBe('\\log_{23}\\left(\\placeholder{}\\right)');
      }));

      it('should give the base its box back on Alt+Delete before it (#1768)', fakeAsync(() => {
        typeIntoBase('2', '3');
        component.mathFieldElement.position = 1;
        expect(run('deleteNextWord')).toBe(LOG_WITH_EMPTY_BASE);
      }));

      // MathLive deletes the word itself, from where the caret was
      it('should leave Alt+Backspace on part of the base to MathLive (#1768)', fakeAsync(() => {
        typeIntoBase('2', '3');
        component.mathFieldElement.position = 2;
        expect(run('deletePreviousWord')).toBe('\\log_3\\left(\\placeholder{}\\right)');
      }));

      /* A cut widened the same way; it goes ahead, copying the characters, and leaves the box. Its value goes
         out from onInput, as for any deletion MathLive makes (#1768) */
      it('should leave the box of a base that is all cut (#1768)', fakeAsync(() => {
        typeIntoBase('2', '3');
        const field = component.mathFieldElement;
        field.selection = { ranges: [[3, 1]] };
        // As a cut by the keyboard or the menu reaches MathLive; its copy goes into the event
        const cut = new ClipboardEvent('cut', { clipboardData: new DataTransfer(), bubbles: true, composed: true });
        field.shadowRoot?.querySelector('.ML__keyboard-sink')?.dispatchEvent(cut);
        tick();
        expect(field.getValue()).toBe(LOG_WITH_EMPTY_BASE);
        expect(cut.clipboardData?.getData('application/x-latex')).toBe('23');
        field.executeCommand(['typedText', '5']);
        tick();
        expect(field.getValue()).toBe('\\log_5\\left(\\placeholder{}\\right)');
      }));

      /* Undo kept the selection MathLive found when the cut went ahead, which the box had moved on by one: it
         reached past the base, and the next Backspace took the whole log (#1768) */
      it('should select the base again on undoing its cut (#1768)', fakeAsync(() => {
        typeIntoBase('2', '3');
        const field = component.mathFieldElement;
        field.selection = { ranges: [[3, 1]] };
        field.executeCommand('cutToClipboard');
        tick();
        expect(run('undo')).toBe('\\log_{23}\\left(\\placeholder{}\\right)');
        expect(field.getValue(field.selection)).toBe('23');
      }));

      // A base ending in text left the field in text mode, and the box went in as text
      it('should give a selected base ending in text a box of a formula (#1768)', fakeAsync(() => {
        typeIntoBase('2');
        const field = component.mathFieldElement;
        field.mode = 'text';
        field.executeCommand(['typedText', 'a']);
        tick();
        field.selection = { ranges: [[field.position, 1]] };
        tick();
        expect(run('deleteBackward')).toBe(LOG_WITH_EMPTY_BASE);
        field.executeCommand(['typedText', '3']);
        tick();
        expect(field.getValue()).toBe('\\log_3\\left(\\placeholder{}\\right)');
      }));
    });

    describe('in the exponent of a function (#1782)', () => {
      const typeIntoExponent = (structure: string, ...characters: string[]): void => {
        const field = component.mathFieldElement;
        field.focus();
        field.setValue('');
        field.insert(structure, { selectionMode: 'placeholder' });
        characters.forEach(character => field.insert(character));
        tick();
      };

      const backspace = (): string => {
        component.mathFieldElement.executeCommand('deleteBackward');
        tick();
        return component.mathFieldElement.getValue();
      };

      /* MathLive took the whole ln with any character of its exponent, and with the exponent once it was
         empty */
      it('should delete the exponent of ln character by character and keep the ln', fakeAsync(() => {
        typeIntoExponent('\\ln^{\\placeholder{}}', '2', '3');
        const emitSpy = vi.spyOn(component.valueChange, 'emit');
        expect([backspace(), backspace(), backspace()]).toEqual(['\\ln^2', '\\ln^{}', '\\ln']);
        expect(emitSpy).toHaveBeenLastCalledWith('\\ln');
        component.mathFieldElement.insert('5');
        expect(component.mathFieldElement.getValue()).toBe('\\ln5');
      }));

      // The caret went before the last atom of the field once the empty exponent was taken out
      it('should leave the caret behind sin when its empty exponent goes', fakeAsync(() => {
        typeIntoExponent('\\sin^{\\placeholder{}}+7', '2');
        const emitSpy = vi.spyOn(component.valueChange, 'emit');
        expect([backspace(), backspace()]).toEqual(['\\sin^{}+7', '\\sin+7']);
        expect(emitSpy).toHaveBeenLastCalledWith('\\sin+7');
        component.mathFieldElement.insert('5');
        expect(component.mathFieldElement.getValue()).toBe('\\sin5+7');
      }));

      /* MathLive undoes Backspaces in a row with one undo, as in the exponent of sin. The cancelled Backspaces
         took the steps; a step of a deletion's own needed undos of its own. */
      it('should bring the exponent of ln back with one undo, as of sin', fakeAsync(() => {
        typeIntoExponent('\\ln^{\\placeholder{}}', '2', '3');
        backspace();
        backspace();
        backspace();
        component.mathFieldElement.executeCommand('undo');
        tick();
        expect(component.mathFieldElement.getValue()).toBe('\\ln^{23}');
        component.mathFieldElement.executeCommand('undo');
        tick();
        expect(component.mathFieldElement.getValue()).toBe('\\ln^{\\placeholder{}}');
      }));

      /* The caret goes to the end of the base, here into the empty base, as typed with `_`. No character was
         deleted, so the base gets no box: with it, the next Backspace took the whole log (#1715) */
      it('should leave an empty base of log without its box when its empty exponent goes', fakeAsync(() => {
        const field = component.mathFieldElement;
        field.focus();
        field.setValue('\\log_{}^{}+7');
        // 0 is the start of the field, 1 the start of the empty base, 2 in the empty exponent
        field.position = 2;
        tick();
        const emitSpy = vi.spyOn(component.valueChange, 'emit');
        expect(backspace()).toBe('\\log_{}+7');
        expect(emitSpy).toHaveBeenLastCalledWith('\\log_{}+7');
        field.insert('5');
        expect(field.getValue()).toBe('\\log_5+7');
      }));

      // The exponent of x is an atom of its own, which MathLive takes out with the caret behind the x
      it('should leave an empty exponent of x to MathLive', fakeAsync(() => {
        typeIntoExponent('x^{\\placeholder{}}+7', '2');
        const removeSpy = vi.spyOn(EmptyScriptDeletion, 'removeEmptyScript');
        expect([backspace(), backspace()]).toEqual(['x^{}+7', 'x+7']);
        expect(removeSpy).toHaveLastReturnedWith(false);
        component.mathFieldElement.insert('5');
        expect(component.mathFieldElement.getValue()).toBe('x5+7');
      }));
    });

    describe('in another script of a function (#1795)', () => {
      const setUp = (value: string, caret: number): MathfieldElement => {
        const field = component.mathFieldElement;
        field.focus();
        field.setValue(value);
        field.position = caret;
        tick();
        return field;
      };

      type Command = 'deleteBackward' | 'deleteForward' | 'deletePreviousWord' | 'undo';
      const run = (command: Command): string => {
        component.mathFieldElement.executeCommand(command);
        tick();
        return component.mathFieldElement.getValue();
      };

      /* MathLive widened a selection that is all of the exponent to the whole ln. The exponent is left empty,
         as after deleting its characters one by one; one undo brings the characters back, and no step of the
         deletion's own is left between them. */
      const deletions = ['deleteBackward', 'deleteForward'] as const;
      it.each(deletions)('should leave a selected exponent of ln empty on %s', command => {
        fakeAsync(() => {
          const field = setUp('', 0);
          field.insert('\\ln^{\\placeholder{}}', { selectionMode: 'placeholder' });
          field.insert('2');
          field.insert('3');
          tick();
          // 0 is the start of the field, 1 the start of the exponent, 3 behind the 3
          field.selection = { ranges: [[3, 1]] };
          const emitSpy = vi.spyOn(component.valueChange, 'emit');
          expect(run(command)).toBe('\\ln^{}');
          expect(emitSpy).toHaveBeenLastCalledWith('\\ln^{}');
          expect(run('undo')).toBe('\\ln^{23}');
          expect(run('undo')).toBe('\\ln^{\\placeholder{}}');
        })();
      });

      it('should leave the exponent of sin empty on Alt+Backspace behind it', fakeAsync(() => {
        setUp('\\sin^{23}+7', 3);
        const emitSpy = vi.spyOn(component.valueChange, 'emit');
        expect(run('deletePreviousWord')).toBe('\\sin^{}+7');
        expect(emitSpy).toHaveBeenLastCalledWith('\\sin^{}+7');
      }));

      /* A cut widened the same way. It goes ahead, copying the characters, and the box that kept it from
         widening comes out again: the exponent has none from its key. MathLive announces a cut from its own
         listener, which tick() does not reach. */
      it('should leave an exponent that is all cut empty', async () => {
        const field = component.mathFieldElement;
        field.focus();
        field.setValue('\\ln^{23}');
        // 0 is the start of the field, 1 the start of the exponent, 3 behind the 3
        field.selection = { ranges: [[3, 1]] };
        await nextTurn();
        const emitSpy = vi.spyOn(component.valueChange, 'emit');
        // As a cut by the keyboard or the menu reaches MathLive; its copy goes into the event
        const cut = new ClipboardEvent('cut', { clipboardData: new DataTransfer(), bubbles: true, composed: true });
        field.shadowRoot?.querySelector('.ML__keyboard-sink')?.dispatchEvent(cut);
        await nextTurn();
        expect(field.getValue()).toBe('\\ln^{}');
        expect(cut.clipboardData?.getData('application/x-latex')).toBe('23');
        expect(emitSpy).toHaveBeenLastCalledWith('\\ln^{}');
        field.executeCommand(['typedText', '5']);
        expect(field.getValue()).toBe('\\ln^5');
        const history = async (command: 'undo' | 'redo'): Promise<string> => {
          field.executeCommand(command);
          await nextTurn();
          return field.getValue();
        };
        // MathLive had recorded the cut with the box in it, which undo brought back (#1795)
        expect(await history('undo')).toBe('\\ln^{}');
        expect(await history('undo')).toBe('\\ln^{23}');
        expect(field.getValue(field.selection)).toBe('23');
        expect(await history('redo')).toBe('\\ln^{}');
        expect(await history('redo')).toBe('\\ln^5');
      });

      /* A key that comes before MathLive announces the cut, a turn of the event loop later, typed over the box
         while the cut's step for undo still held it */
      it('should take the box out of a cut exponent before the next key', async () => {
        const field = component.mathFieldElement;
        field.focus();
        field.setValue('\\ln^{23}');
        field.selection = { ranges: [[3, 1]] };
        await nextTurn();
        const cut = new ClipboardEvent('cut', { clipboardData: new DataTransfer(), bubbles: true, composed: true });
        field.shadowRoot?.querySelector('.ML__keyboard-sink')?.dispatchEvent(cut);
        // A key is a task of its own: what the cut queued as a microtask comes before it
        await Promise.resolve();
        expect(field.getValue()).toBe('\\ln^{}');
        field.executeCommand(['typedText', '5']);
        await nextTurn();
        field.executeCommand('undo');
        await nextTurn();
        expect(field.getValue()).toBe('\\ln^{}');
      });

      // MathLive took the whole ln with any character of its index, and at the start of a filled index
      it('should delete the index of ln character by character and keep the ln', fakeAsync(() => {
        setUp('\\ln_{23}', 3);
        expect([run('deleteBackward'), run('deleteBackward'), run('deleteBackward')])
          .toEqual(['\\ln_2', '\\ln_{}', '\\ln']);
        component.mathFieldElement.insert('5');
        expect(component.mathFieldElement.getValue()).toBe('\\ln5');
      }));

      it('should put the caret before ln on a Backspace at the start of its filled index', fakeAsync(() => {
        setUp('\\ln_{23}', 1);
        expect(run('deleteBackward')).toBe('\\ln_{23}');
        component.mathFieldElement.insert('5');
        expect(component.mathFieldElement.getValue()).toBe('5\\ln_{23}');
      }));
    });

    it('should ask for the box on a deletion only', () => {
      const restoreSpy = vi.spyOn(EmptyBoxRestorer, 'restore');
      component.onInput(new InputEvent('input', { inputType: 'insertText', data: '2' }));
      expect(restoreSpy).not.toHaveBeenCalled();
      component.onInput(new InputEvent('input', { inputType: 'deleteContentBackward' }));
      expect(restoreSpy).toHaveBeenCalledWith(component.mathFieldElement, expect.any(Number));
    });

    // MathLive hands the type on as `data` too, as WebKit strips `inputType` from the event
    it('should recognise a deletion by the data of the event, as Safari reports it', () => {
      const restoreSpy = vi.spyOn(EmptyBoxRestorer, 'restore');
      component.onInput(new InputEvent('input', { data: 'deleteContentBackward' }));
      expect(restoreSpy).toHaveBeenCalledWith(component.mathFieldElement, expect.any(Number));
    });

    // In Safari, text pasted into the field arrives as `data` without `inputType`, just like a deletion
    it('should not take pasted text beginning with "delete" for a deletion, as Safari reports it (#1725)', () => {
      const restoreSpy = vi.spyOn(EmptyBoxRestorer, 'restore');
      component.onInput(new InputEvent('input', { data: 'deleted' }));
      component.onInput(new InputEvent('input', { data: 'deleteItem' }));
      expect(restoreSpy).not.toHaveBeenCalled();
    });

    /* The base of a log from its key is a box, which MathLive deletes with the whole log; with an exponent
       that has content, only the base goes and the caret before the log (#1800) */
    describe('on the box of the base of a log with an exponent (#1800)', () => {
      const withLog = (value: string): MathfieldElement => {
        const field = component.mathFieldElement;
        field.focus();
        field.setValue(value);
        tick();
        return field;
      };

      const deletion = (command: 'deleteBackward' | 'deleteForward' | 'deletePreviousWord'): string => {
        component.mathFieldElement.executeCommand(command);
        tick();
        return component.mathFieldElement.getValue();
      };

      it.each([
        // 0 is the start of the field, 1 the start of the base, 2 behind its box
        ['a Backspace behind the box', 'deleteBackward', 2],
        ['a Backspace with the box selected', 'deleteBackward', 1],
        ['a Delete with the box selected', 'deleteForward', 1]
      ] as const)('should take out only the base on %s, and emit the value', (_, command, start) => {
        fakeAsync(() => {
          const field = withLog('\\log_{\\placeholder{}}^{23}\\left(8\\right)');
          field.selection = { ranges: [[start, 2]] };
          const emitSpy = vi.spyOn(component.valueChange, 'emit');
          expect(deletion(command)).toBe('\\log^{23}\\left(8\\right)');
          expect(emitSpy).toHaveBeenLastCalledWith('\\log^{23}\\left(8\\right)');
          field.insert('5');
          expect(field.getValue()).toBe('5\\log^{23}\\left(8\\right)');
        })();
      });

      // The cancelled Backspace took the step for undo
      it('should bring the box back with one undo', fakeAsync(() => {
        const field = withLog('\\log_{\\placeholder{}}^{23}\\left(8\\right)');
        field.position = 2;
        deletion('deleteBackward');
        field.executeCommand('undo');
        tick();
        expect(field.getValue()).toBe('\\log_{\\placeholder{}}^{23}\\left(8\\right)');
      }));

      // Its bracket is still the key's: emptied, it gets its box back, and goes whole (#1715)
      it('should keep the bracket of the key once the base is gone', fakeAsync(() => {
        const field = withLog('\\log_{\\placeholder{}}^{23}\\left(8\\right)');
        field.position = 2;
        deletion('deleteBackward');
        field.position = field.lastOffset - 1;
        expect(deletion('deleteBackward')).toBe('\\log^{23}\\left(\\placeholder{}\\right)');
      }));

      /* Base and exponent deleted, the bracket is still the key's: emptied, it gets its box back, and goes
         whole; with content, Backspace at its start takes only the left side, as MathLive does */
      it('should keep the bracket of the key once base and exponent are gone', fakeAsync(() => {
        const field = withLog('\\log\\left(8\\right)');
        field.position = field.lastOffset - 1;
        expect([deletion('deleteBackward'), deletion('deleteBackward')])
          .toEqual(['\\log\\left(\\placeholder{}\\right)', '\\log']);
        field.setValue('\\log\\left(8\\right)');
        // 0 is the start of the field, 1 behind the log, 2 the start of the bracket's content
        field.position = 2;
        expect(deletion('deleteBackward')).toBe('\\log\\left.8\\right)');
      }));

      it.each([
        ['a Delete before the box', 'deleteForward', 1],
        ['an Alt+Backspace behind the box', 'deletePreviousWord', 2]
      ] as const)('should take out only the base on %s, and emit the value', (_, command, caret) => {
        fakeAsync(() => {
          const field = withLog('\\log_{\\placeholder{}}^{23}\\left(8\\right)');
          field.position = caret;
          const emitSpy = vi.spyOn(component.valueChange, 'emit');
          expect(deletion(command)).toBe('\\log^{23}\\left(8\\right)');
          expect(emitSpy).toHaveBeenLastCalledWith('\\log^{23}\\left(8\\right)');
          field.executeCommand('undo');
          tick();
          expect(field.getValue()).toBe('\\log_{\\placeholder{}}^{23}\\left(8\\right)');
        })();
      });

      /* A cut of the box goes ahead, to make its copy, and the base it left empty comes out before the next
         key; undo brings the box back in one step. MathLive announces a cut from its own listener, which
         tick() does not reach. */
      it('should take out the base once its box is cut', async () => {
        const field = component.mathFieldElement;
        field.focus();
        field.setValue('\\log_{\\placeholder{}}^{23}\\left(8\\right)');
        field.selection = { ranges: [[1, 2]] };
        await nextTurn();
        const emitSpy = vi.spyOn(component.valueChange, 'emit');
        const cut = new ClipboardEvent('cut', { clipboardData: new DataTransfer(), bubbles: true, composed: true });
        field.shadowRoot?.querySelector('.ML__keyboard-sink')?.dispatchEvent(cut);
        // A key is a task of its own: what the cut queued as a microtask comes before it
        await Promise.resolve();
        expect(field.getValue()).toBe('\\log^{23}\\left(8\\right)');
        await nextTurn();
        expect(emitSpy).toHaveBeenLastCalledWith('\\log^{23}\\left(8\\right)');
        field.executeCommand('undo');
        await nextTurn();
        expect(field.getValue()).toBe('\\log_{\\placeholder{}}^{23}\\left(8\\right)');
      });

      // Without content in the exponent, the log is as freshly inserted, and goes whole (#1715)
      it('should leave the box of a log without an exponent to MathLive', fakeAsync(() => {
        const field = withLog('\\log_{\\placeholder{}}\\left(8\\right)');
        field.position = 2;
        const removeSpy = vi.spyOn(EmptyScriptDeletion, 'removeBoxedBase');
        expect(deletion('deleteBackward')).not.toContain('\\log');
        expect(removeSpy).toHaveLastReturnedWith(false);
      }));
    });
  });

  /* A dead key, such as ^ or ´, starts a composition, and MathLive deleted the selection it starts over with
     its rules for deletion: all of a part took the whole structure with it (#1772).
     Not fakeAsync (§7): the composition reaches the listeners the field set up with the fixture, whose zone
     runs them and MathLive's announcement on real timers, which tick() does not reach. */
  describe('on a dead key over all of the base of a log (#1772)', () => {
    const LOG_23 = '\\log_{23}\\left(\\placeholder{}\\right)';

    // MathLive places the window of a composition on the next frame; the field has to be on the page by then
    afterEach(async () => {
      await new Promise(resolve => {
        requestAnimationFrame(resolve);
      });
      component.mathFieldElement.blur();
      window.mathVirtualKeyboard.hide();
    });

    const selectBase = async (): Promise<void> => {
      const field = component.mathFieldElement;
      field.focus();
      field.setValue('');
      field.insert(LOG_23);
      // 0 is the start of the field, 1 the start of the base, 3 behind its 3
      field.selection = { ranges: [[3, 1]] };
      await nextTurn();
    };

    // As a browser sends a dead key to MathLive's own input element; `data` is empty when it is called off
    const compose = async (data: string): Promise<void> => {
      const sink = component.mathFieldElement.shadowRoot?.querySelector('[part=keyboard-sink]');
      ['compositionstart', 'compositionupdate', 'compositionend'].forEach(type => {
        sink?.dispatchEvent(new CompositionEvent(type, {
          data: type === 'compositionstart' ? '' : data, bubbles: true, composed: true
        }));
      });
      // MathLive announces the change one turn of the event loop later
      await nextTurn();
    };

    /* MathLive left ^{}\left(☐\right). The value goes out once: with MathLive's input for a character, from
       the field for a ^, which MathLive does not announce */
    it.each([
      ['é', '\\log_{é}\\left(\\placeholder{}\\right)'],
      ['^', '\\log_{^{}}\\left(\\placeholder{}\\right)']
    ])('should put a composed %s into the base and emit the value once', async (character, expected) => {
      await selectBase();
      const emitSpy = vi.spyOn(component.valueChange, 'emit');
      await compose(character);
      expect(component.mathFieldElement.getValue()).toBe(expected);
      expect(emitSpy).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenLastCalledWith(expected);
    });

    // MathLive announces nothing of a composition called off, and the emptied base was left without its box
    it('should give the base its box back and emit the value when the composition is called off', async () => {
      await selectBase();
      const emitSpy = vi.spyOn(component.valueChange, 'emit');
      await compose('');
      const expected = '\\log_{\\placeholder{}}\\left(\\placeholder{}\\right)';
      expect(component.mathFieldElement.getValue()).toBe(expected);
      expect(emitSpy).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenLastCalledWith(expected);
    });
  });

  /* In a read-only field, a selection made by a double click or Ctrl+A was deleted by a dead key, and the
     deletion went out as the answer (#1774). Not fakeAsync, as for #1772: the listeners run on real timers. */
  describe('on a dead key over a selection in a read-only field (#1774)', () => {
    afterEach(async () => {
      await new Promise(resolve => {
        requestAnimationFrame(resolve);
      });
      component.mathFieldElement.blur();
      window.mathVirtualKeyboard.hide();
    });

    const compose = async (data: string): Promise<void> => {
      const sink = component.mathFieldElement.shadowRoot?.querySelector('[part=keyboard-sink]');
      ['compositionstart', 'compositionupdate', 'compositionend'].forEach(type => {
        sink?.dispatchEvent(new CompositionEvent(type, {
          data: type === 'compositionstart' ? '' : data, bubbles: true, composed: true
        }));
      });
      await nextTurn();
    };

    // MathLive left x+ and nothing, and both went out
    it.each([
      ['234 (by a double click)', [5, 2]],
      ['all of it (by Ctrl+A)', [0, 5]]
    ])('should keep the value and emit nothing with %s selected', async (_, range) => {
      component.ngOnChanges({ readonly: new SimpleChange(false, true, false) });
      const field = component.mathFieldElement;
      field.focus();
      field.setValue('x+234');
      field.selection = { ranges: [range as [number, number]] };
      await nextTurn();
      const emitSpy = vi.spyOn(component.valueChange, 'emit');
      await compose('^');
      expect(field.getValue()).toBe('x+234');
      expect(emitSpy).not.toHaveBeenCalled();
    });

    // A composition that emptied a part (#1772) and never ended must not have the next one end it
    it('should emit nothing when a composition left unfinished over an emptied part is followed by one', async () => {
      const field = component.mathFieldElement;
      field.focus();
      field.setValue('\\log_{23}\\left(8\\right)');
      field.selection = { ranges: [[3, 1]] };
      field.shadowRoot?.querySelector('[part=keyboard-sink]')
        ?.dispatchEvent(new CompositionEvent('compositionstart', { data: '', bubbles: true, composed: true }));
      await nextTurn();
      component.ngOnChanges({ readonly: new SimpleChange(false, true, false) });
      const emitSpy = vi.spyOn(component.valueChange, 'emit');
      await compose('');
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  /* MathLive drew the character a composition waits with at the caret of a read-only field: x+234´ while
     the dead key ´ waited for the next key (#1777). The editable field shows that the drawing is seen.
     Not fakeAsync, as for #1772: the listeners run on real timers. */
  describe('while a composition waits in a read-only field (#1777)', () => {
    /** Without MathLive's input element no event would be sent, and nothing drawn would pass for the fix. */
    const dispatch = (type: string, data: string): void => {
      const sink = component.mathFieldElement.shadowRoot?.querySelector('[part=keyboard-sink]');
      if (!sink) throw new Error('MathLive\'s input element [part=keyboard-sink] not found');
      sink.dispatchEvent(new CompositionEvent(type, { data, bubbles: true, composed: true }));
    };

    /** What MathLive has drawn by the next frame. */
    const drawnComposition = async (): Promise<string | undefined> => {
      await new Promise(resolve => {
        requestAnimationFrame(resolve);
      });
      return component.mathFieldElement.shadowRoot?.querySelector('.ML__composition')?.textContent ?? undefined;
    };

    afterEach(async () => {
      dispatch('compositionend', '');
      await nextTurn();
      component.mathFieldElement.blur();
      window.mathVirtualKeyboard.hide();
    });

    it.each([
      ['a dead key', '´'],
      ['the text of an IME', 'にほ']
    ])('should draw nothing for %s', async (_, data) => {
      component.ngOnChanges({ readonly: new SimpleChange(false, true, false) });
      const field = component.mathFieldElement;
      field.focus();
      field.setValue('x+234');
      await nextTurn();
      dispatch('compositionstart', '');
      dispatch('compositionupdate', data);
      expect(await drawnComposition()).toBeUndefined();
    });

    it('should draw the waiting character in an editable field', async () => {
      const field = component.mathFieldElement;
      field.focus();
      field.setValue('x+234');
      await nextTurn();
      dispatch('compositionstart', '');
      dispatch('compositionupdate', '´');
      expect(await drawnComposition()).toBe('´');
    });
  });

  describe('as a multi-line field', () => {
    const createMultilineField = (value: string): MathInputComponent => {
      const multilineFixture = TestBed.createComponent(MathInputComponent);
      multilineFixture.componentInstance.value = value;
      multilineFixture.componentInstance.multiline = true;
      multilineFixture.detectChanges();
      return multilineFixture.componentInstance;
    };

    // The tests focus their fields, which opens the page-wide keyboard; it would stay open into the next.
    afterEach(() => {
      (document.activeElement as HTMLElement | null)?.blur();
      window.mathVirtualKeyboard.hide();
    });

    const pressEnter = (field: MathfieldElement, mode?: 'math' | 'text', modifiers: KeyboardEventInit = {}): void => {
      field.focus();
      field.executeCommand('moveToMathfieldEnd');
      if (mode) field.mode = mode;
      // MathLive listens on its own input element in the shadow root, not on the host.
      const enter = new KeyboardEvent('keydown', {
        ...modifiers, key: 'Enter', code: 'Enter', bubbles: true, composed: true
      });
      field.shadowRoot?.querySelector('[part=keyboard-sink]')?.dispatchEvent(enter);
    };

    const lineCount = (field: MathfieldElement, selector = '.ML__text'): number => {
      const characters = [...(field.shadowRoot?.querySelectorAll(selector) ?? [])];
      return new Set(characters.map(character => Math.round(character.getBoundingClientRect().top))).size;
    };
    const longText = '\\text{Das ist ein sehr langer Satz, der nicht in eine Zeile passt}';
    /* These tests wait for the browser's layout rather than for timers of their own, which is why they
       do not use fakeAsync (§7): MathLive renders only once its fonts are loaded (document.fonts.ready),
       and tick() cannot advance that. They wait for the rendered state instead of a fixed time, with
       room for the first loading of the fonts on a slow machine; vi.waitFor gives up after 1 s. */
    const layout = { timeout: 5000 };
    const rendered = (field: MathfieldElement, selector = '.ML__text'): Promise<void> => vi.waitFor(() => {
      expect(lineCount(field, selector)).toBeGreaterThan(0);
    }, layout);
    const longFormula = 'x^2+y^2+z^2+a^2+b^2+c^2+d^2+e^2=r^2';

    it('should wrap text that is too long for one line', async () => {
      const multiline = createMultilineField(longText);
      multiline.elementRef.nativeElement.style.cssText = 'display: block; width: 200px';
      await vi.waitFor(() => {
        expect(lineCount(multiline.mathFieldElement)).toBeGreaterThan(1);
      }, layout);
    });

    it('should keep a formula that is too long for one line in one piece', async () => {
      const multiline = createMultilineField(longFormula);
      multiline.elementRef.nativeElement.style.cssText = 'display: block; width: 200px';
      const field = multiline.mathFieldElement;
      await rendered(field, '.ML__mathit');
      const variables = [...(field.shadowRoot?.querySelectorAll('.ML__mathit') ?? [])];
      // Too long indeed: a formula that fits would stay on one line under any rule.
      expect(variables[variables.length - 1].getBoundingClientRect().right)
        .toBeGreaterThan(field.getBoundingClientRect().right);
      expect(lineCount(field, '.ML__mathit')).toBe(1);
    });

    /* MathLive follows the cursor sideways but hid the overflow: the end of the formula was out of the mouse's
       reach. The scroll bar itself cannot be measured here, as this browser's scroll bars take no room. */
    it('should let a formula that is too long for one line be scrolled to (#1827)', async () => {
      const multiline = createMultilineField(longFormula);
      multiline.elementRef.nativeElement.style.cssText = 'display: block; width: 200px';
      const field = multiline.mathFieldElement;
      await rendered(field, '.ML__mathit');
      const content = field.shadowRoot?.querySelector('[part=content]') as HTMLElement;
      expect(content.scrollWidth).toBeGreaterThan(content.clientWidth);
      expect(getComputedStyle(content).overflowX).toBe('auto');
    });

    it('should wrap text at the edge of the field beside a formula that is too long for one line', async () => {
      const multiline = createMultilineField(`\\text{Ein Satz }${longFormula}\\text{ und noch ein langer Satz danach}`);
      multiline.elementRef.nativeElement.style.cssText = 'display: block; width: 200px';
      const field = multiline.mathFieldElement;
      await rendered(field);
      const contentRight = field.shadowRoot?.querySelector('[part=content]')?.getBoundingClientRect().right;
      const characters = [...(field.shadowRoot?.querySelectorAll('.ML__text') ?? [])]
        .filter(character => character.textContent?.trim());
      const textRight = Math.max(...characters.map(character => character.getBoundingClientRect().right));
      expect(textRight).toBeLessThanOrEqual(contentRight ?? 0);
    });

    it('should not wrap text inside a fraction', async () => {
      const multiline = createMultilineField(`\\frac{${longText}}{2}`);
      multiline.elementRef.nativeElement.style.cssText = 'display: block; width: 200px';
      await rendered(multiline.mathFieldElement);
      expect(lineCount(multiline.mathFieldElement)).toBe(1);
    });

    it('should keep a wrapped line inside the field when there are several lines', async () => {
      const multiline = createMultilineField(`\\displaylines{${longText}\\\\ \\frac{1}{2}\\\\ ${longText}}`);
      multiline.elementRef.nativeElement.style.cssText = 'display: block; width: 200px';
      const field = multiline.mathFieldElement;
      await rendered(field);
      const fieldTop = field.getBoundingClientRect().top;
      const characters = [...(field.shadowRoot?.querySelectorAll('.ML__text') ?? [])];
      const firstTop = Math.min(...characters.map(character => character.getBoundingClientRect().top));
      const fraction = field.shadowRoot?.querySelector('.ML__mfrac')?.getBoundingClientRect();
      const secondText = characters.slice(characters.length / 2).map(character => character.getBoundingClientRect());
      expect(firstTop).toBeGreaterThanOrEqual(fieldTop);
      expect(Math.min(...secondText.map(rect => rect.top))).toBeGreaterThanOrEqual(fraction?.bottom ?? Infinity);
    });

    it('should grow by one line on Enter after a wrapped line', async () => {
      const multiline = createMultilineField('');
      // As in the Formelfeld: the font size and line height of its wrapper, and the text typed in.
      multiline.elementRef.nativeElement.style.cssText =
        'display: block; width: 200px; font-size: 20px; line-height: 135%';
      const field = multiline.mathFieldElement;
      field.focus();
      field.mode = 'text';
      [...'Das ist ein sehr langer Satz, der nicht in eine Zeile passt'].forEach(character => {
        field.insert(character, { mode: 'text', format: 'latex' });
      });
      await vi.waitFor(() => {
        expect(lineCount(field)).toBeGreaterThan(1);
      }, layout);
      const heightBefore = field.getBoundingClientRect().height;
      const lineHeight = field.shadowRoot?.querySelector('.ML__text')?.getBoundingClientRect().height ?? 0;
      pressEnter(field, 'text');
      await vi.waitFor(() => {
        expect(field.getBoundingClientRect().height).toBeGreaterThan(heightBefore);
      }, layout);
      expect(field.getBoundingClientRect().height - heightBefore).toBeLessThan(lineHeight * 1.3);
    });

    const fieldOfThreeRows = async (lines: number, fontSize: number): Promise<MathfieldElement> => {
      const rowsFixture = TestBed.createComponent(MathInputComponent);
      const input = rowsFixture.componentInstance;
      const text = Array.from({ length: lines }, (_, index) => `\\text{Zeile ${index + 1}}`);
      input.value = `\\displaylines{${text.join('\\\\ ')}}`;
      input.multiline = true;
      input.fixedHeight = new MathFieldRowsHeightPipe().transform(true, fontSize, 3);
      input.elementRef.nativeElement.style.cssText = `display: block; width: 300px; font-size: ${fontSize}px`;
      rowsFixture.detectChanges();
      // The frame the theme gives the field in editor and player (customTheme.scss), which these tests lack.
      input.mathFieldElement.style.border = '1px solid';
      input.mathFieldElement.style.padding = '8px';
      await vi.waitFor(() => {
        expect(lineCount(input.mathFieldElement)).toBe(lines);
      }, layout);
      return input.mathFieldElement;
    };

    /* The height a multi-line math field gets for its rows, held against MathLive's lines in this test
       runner, which lays them out a pixel lower than the player (#1703): were they to grow, a field would
       scroll lines it should show. */
    it.each([16, 20, 24, 32])('should show three lines of text in three rows at font size %i (#1703)', async size => {
      const three = await fieldOfThreeRows(3, size);
      expect(three.scrollHeight).toBeLessThanOrEqual(three.clientHeight);
      const four = await fieldOfThreeRows(4, size);
      expect(four.scrollHeight).toBeGreaterThan(four.clientHeight);
    });

    /* At most font sizes from 26 on, the line the cursor stood in broke before its last word, with room
       to spare: the cursor took itself for narrower than nothing (#1747). The cursor of LaTeX mode, which
       Escape switches to, is drawn the same way. */
    it.each([
      ['text', 26], ['latex', 32]
    ] as const)('should keep the line with the %s cursor in one piece at font size %i (#1747)', async (mode, size) => {
      const multiline = createMultilineField('\\displaylines{\\text{Zeile 1}\\\\ \\text{Zeile 2}}');
      multiline.elementRef.nativeElement.style.cssText = `display: block; width: 400px; font-size: ${size}px`;
      const field = multiline.mathFieldElement;
      field.position = field.lastOffset;
      if (mode === 'latex') field.executeCommand(['switchMode', 'latex']);
      // Counted only once the cursor is drawn: before, the line holds nothing that could break it.
      await vi.waitFor(() => {
        expect(field.shadowRoot?.querySelector(`.ML__${mode}-caret`)).toBeTruthy();
        expect(lineCount(field)).toBe(2);
      }, layout);
    });

    /* A multi-line field draws the cursor as a filled area instead of MathLive's border (#1747); it is to
       be seen in the colour MathLive gives the border, which a single-line field shows as it is. */
    it.each([
      ['text', '.ML__text-caret'], ['latex', '.ML__latex-caret']
    ] as const)('should draw the %s cursor in the colour MathLive gives it (#1747)', async (mode, selector) => {
      const cursorOf = async (multiline: boolean): Promise<{ backgroundColor: string, borderRightColor: string }> => {
        const cursorFixture = TestBed.createComponent(MathInputComponent);
        cursorFixture.componentInstance.value = '\\text{Zeile 1}';
        cursorFixture.componentInstance.multiline = multiline;
        cursorFixture.detectChanges();
        const field = cursorFixture.componentInstance.mathFieldElement;
        field.position = field.lastOffset;
        if (mode === 'latex') field.executeCommand(['switchMode', 'latex']);
        const caret = await vi.waitFor(() => {
          const element = field.shadowRoot?.querySelector(selector);
          expect(element).toBeTruthy();
          return element as Element;
        }, layout);
        // Read at once: creating the next component, TestBed takes this one off the page, and its style with it.
        const { backgroundColor, borderRightColor } = getComputedStyle(caret, '::after');
        return { backgroundColor, borderRightColor };
      };
      const singleLine = await cursorOf(false);
      const multiLine = await cursorOf(true);
      expect(multiLine.backgroundColor).toBe(singleLine.borderRightColor);
    });

    /* MathLive keeps the cursor in view by scrolling its own element, so that is where the height goes. */
    it('should scroll a field of fixed height to the cursor as lines are added below its edge (#1703)', async () => {
      const multiline = createMultilineField('\\text{Zeile 1}');
      multiline.elementRef.nativeElement.style.cssText = 'display: block; width: 300px; font-size: 20px';
      multiline.fixedHeight = new MathFieldRowsHeightPipe().transform(true, 20, 2);
      multiline.ngOnChanges({ fixedHeight: new SimpleChange(null, multiline.fixedHeight, false) });
      const field = multiline.mathFieldElement;
      await rendered(field);
      ['Zeile 2', 'Zeile 3', 'Zeile 4'].forEach(line => {
        pressEnter(field, 'text');
        field.executeCommand(['typedText', line]);
      });
      await vi.waitFor(() => {
        expect(lineCount(field)).toBe(4);
        expect(field.scrollTop).toBeGreaterThan(0);
      }, layout);
    });

    /* In the player, the element's line height adds to the room around MathLive's lines: at 300 %, three
       lines in three rows took 129 px of the 120 the field had, and it scrolled. This test runner lays the
       lines out without that room, so the rule that keeps it out is held here rather than by its effect. */
    it('should keep the element\'s line height out of a field of fixed or minimum height (#1703)', () => {
      const multiline = createMultilineField('\\text{Zeile 1}');
      multiline.elementRef.nativeElement.style.cssText = 'display: block; font-size: 20px; line-height: 300%';
      expect(getComputedStyle(multiline.mathFieldElement).lineHeight).toBe('60px');
      multiline.minHeight = 100;
      multiline.ngOnChanges({ minHeight: new SimpleChange(null, 100, false) });
      expect(getComputedStyle(multiline.mathFieldElement).lineHeight).toBe('normal');
    });

    /* A fixed height scrolls what does not fit, with a scrollbar, and a minimum height holds the field open.
       Switched to single-line or to a height that grows with the content, the field drops what it had. */
    it('should give the field the heights it is handed, and its own back once none is (#1703)', () => {
      const multiline = createMultilineField('\\text{Zeile 1}');
      const { style } = multiline.mathFieldElement;
      multiline.fixedHeight = 120;
      multiline.minHeight = 100;
      multiline.ngOnChanges({
        fixedHeight: new SimpleChange(null, 120, false), minHeight: new SimpleChange(null, 100, false)
      });
      expect([style.height, style.minHeight, style.overflowY]).toEqual(['120px', '100px', 'auto']);
      multiline.fixedHeight = null;
      multiline.minHeight = null;
      multiline.ngOnChanges({
        fixedHeight: new SimpleChange(120, null, false), minHeight: new SimpleChange(100, null, false)
      });
      expect([style.height, style.minHeight, style.overflowY, style.lineHeight]).toEqual(['', '', '', '']);
    });

    /* MathLive switches the browser's touch gestures off in its container. In a field of fixed height a
       swipe is then the only way on a tablet to the lines above or below, so vertical panning is let
       through there, and only there. */
    it('should let a swipe scroll a field of fixed height, and only such a field (#1703)', () => {
      const touchAction = (field: MathfieldElement): string => getComputedStyle(
        field.shadowRoot?.querySelector('.ML__container') as Element
      ).touchAction;
      const multiline = createMultilineField('\\text{Zeile 1}');
      expect(touchAction(multiline.mathFieldElement)).toBe('none');
      multiline.fixedHeight = 100;
      multiline.ngOnChanges({ fixedHeight: new SimpleChange(null, 100, false) });
      expect(touchAction(multiline.mathFieldElement)).toBe('pan-y');
      multiline.fixedHeight = null;
      multiline.ngOnChanges({ fixedHeight: new SimpleChange(100, null, false) });
      expect(touchAction(multiline.mathFieldElement)).toBe('none');
    });

    /* In an element of limited height the field gets what the element has left for it, which the math field
       hands on as a flex column; the container here stands in for it. */
    describe('in an element of limited height (#1753)', () => {
      let container: HTMLElement;
      let fieldFixture: ComponentFixture<MathInputComponent>;
      const createField = (settings: Partial<Pick<MathInputComponent, 'minHeight' | 'fixedHeight' |
      'heightLimited' | 'enableModeSwitch' | 'value'>>): MathInputComponent => {
        fieldFixture = TestBed.createComponent(MathInputComponent);
        Object.assign(fieldFixture.componentInstance, { value: '\\text{Zeile 1}', multiline: true, ...settings });
        container.appendChild(fieldFixture.nativeElement);
        fieldFixture.detectChanges();
        return fieldFixture.componentInstance;
      };

      beforeEach(() => {
        container = document.createElement('div');
        container.style.cssText = 'display: flex; flex-direction: column; width: 300px; font-size: 20px';
        document.body.appendChild(container);
      });

      afterEach(() => container.remove());

      it('should scroll what does not fit, also where it grows with its content', () => {
        container.style.height = '100px';
        const field = createField({ minHeight: 200, heightLimited: true }).mathFieldElement;

        expect(field.getBoundingClientRect().bottom).toBeLessThanOrEqual(container.getBoundingClientRect().bottom);
        expect(field.scrollHeight).toBeGreaterThan(field.clientHeight);
        expect(getComputedStyle(field.shadowRoot?.querySelector('.ML__container') as Element).touchAction)
          .toBe('pan-y');
      });

      it('should shrink below a fixed height', () => {
        container.style.height = '100px';
        const field = createField({ minHeight: 200, fixedHeight: 200, heightLimited: true }).mathFieldElement;

        expect(field.getBoundingClientRect().bottom).toBeLessThanOrEqual(container.getBoundingClientRect().bottom);
      });

      /* The empty rows below the lines lie in MathLive's shadow root, not on the field: a press there has to
         focus the field as a press on its frame does (#1648). */
      it('should take the focus on a press on its empty rows', () => {
        const field = createField({ minHeight: 200, heightLimited: true }).mathFieldElement;
        const box = field.getBoundingClientRect();
        const pressed = field.shadowRoot?.elementFromPoint(box.left + box.width / 2, box.bottom - 20);
        expect(pressed?.matches('.ML__container, .ML__container *')).toBe(false);

        pressed?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, button: 0 }));

        expect(document.activeElement).toBe(field);
        field.blur();
      });

      it('should keep the mode switch as it is, neither stretched across the field nor squeezed', () => {
        const modeSwitch = (input: MathInputComponent): DOMRect => (input.elementRef.nativeElement as HTMLElement)
          .querySelector('.mode-switch')?.getBoundingClientRect() as DOMRect;
        // A formula, which leaves the switch at the mode it starts in.
        const settings = { value: 'x+1', minHeight: 200, enableModeSwitch: true };
        const { width, height } = modeSwitch(createField(settings));

        container.style.height = '80px';
        const limited = modeSwitch(createField({ ...settings, heightLimited: true }));

        expect([limited.width, limited.height]).toEqual([width, height]);
      });

      /* As high as without the limit, where the minimum height on the field makes it 200 px, frame included.
         The frame is the theme's, which the rows inside the field leave out. */
      it('should be as high as its rows where the element has room for them', async () => {
        const theme = document.createElement('style');
        theme.textContent = 'math-field { padding: 8px; border: 1px solid; }';
        container.appendChild(theme);
        const field = createField({ minHeight: 200, heightLimited: true }).mathFieldElement;

        await vi.waitFor(() => expect(field.getBoundingClientRect().height).toBe(200), layout);
        expect(field.style.minHeight).toBe('');
      });

      // A read-only field has no border, so its rows inside have more room to fill than before.
      it('should stay as high as its rows when it becomes read-only', async () => {
        const theme = document.createElement('style');
        theme.textContent = 'math-field { padding: 8px; border: 1px solid; }';
        container.appendChild(theme);
        const field = createField({ minHeight: 200, heightLimited: true }).mathFieldElement;
        await vi.waitFor(() => expect(field.getBoundingClientRect().height).toBe(200), layout);

        fieldFixture.componentRef.setInput('readonly', true);
        fieldFixture.detectChanges();

        expect(getComputedStyle(field).borderTopWidth).toBe('0px');
        await vi.waitFor(() => expect(field.getBoundingClientRect().height).toBe(200), layout);
      });
    });

    it('should not wrap when single-line', async () => {
      component.elementRef.nativeElement.style.cssText = 'display: block; width: 200px';
      component.ngOnChanges({ value: new SimpleChange('1+2', longText, false) });
      await rendered(component.mathFieldElement);
      expect(lineCount(component.mathFieldElement)).toBe(1);
    });

    it('should start a new line on Enter in text mode, and stay in text mode', () => {
      const multiline = createMultilineField('\\text{ab}');
      pressEnter(multiline.mathFieldElement, 'text');
      expect(multiline.mathFieldElement.mode).toBe('text');
      multiline.mathFieldElement.executeCommand(['typedText', 'c']);
      expect(multiline.mathFieldElement.getValue()).toBe('\\displaylines{\\text{ab}\\\\ \\text{c}}');
    });

    // A multi-line field is multi-line for text: a formula gets no new line, nor a field without text mode.
    it('should start no new line on Enter in formula mode (#1696)', () => {
      const multiline = createMultilineField('a+b');
      pressEnter(multiline.mathFieldElement, 'math');
      multiline.mathFieldElement.insert('c');
      expect(multiline.mathFieldElement.getValue()).toBe('a+bc');
      expect(multiline.mathFieldElement.mode).toBe('math');
    });

    // One of MathLive's shortcuts of formula mode, which add the line without a line break.
    it('should start no new line on Ctrl+Enter in formula mode (#1696)', () => {
      const multiline = createMultilineField('a+b');
      pressEnter(multiline.mathFieldElement, 'math', { ctrlKey: true });
      multiline.mathFieldElement.insert('c');
      expect(multiline.mathFieldElement.getValue()).toBe('a+bc');
    });

    /* The Enter key of the formula keyboard fires no keydown: MathLive only runs its command (#1696). In a
       field whose mode cannot be switched, the field is in text mode inside a stored \text{}. */
    it.each([false, true])(
      'should start a new line in text mode with the Enter key of the formula keyboard (mode switch: %s)',
      enableModeSwitch => {
        const multiline = createMultilineField('\\text{ab}');
        multiline.enableModeSwitch = enableModeSwitch;
        const field = multiline.mathFieldElement;
        field.focus();
        field.executeCommand('moveToMathfieldEnd');
        field.mode = 'text';
        field.executeCommand(ENTER_KEY.command as Selector);
        expect(field.mode).toBe('text');
        field.executeCommand(['typedText', 'c']);
        expect(field.getValue()).toBe('\\displaylines{\\text{ab}\\\\ \\text{c}}');
      }
    );

    it('should not start a new line on Enter when single-line', () => {
      pressEnter(component.mathFieldElement);
      expect(component.mathFieldElement.getValue()).toBe('1+2');
    });

    /* MathLive adds a line inside \displaylines whatever the option says: in a value written in the LaTeX
       editor, or in an answer given while every field was multi-line (#1648). */
    it('should not start a new line on Enter when single-line, with a value of several lines (#1696)', () => {
      const singleLineFixture = TestBed.createComponent(MathInputComponent);
      singleLineFixture.componentInstance.value = '\\displaylines{\\text{a}\\\\ \\text{b}}';
      singleLineFixture.detectChanges();
      const field = singleLineFixture.componentInstance.mathFieldElement;
      pressEnter(field, 'text');
      expect(field.getValue()).toBe('\\displaylines{\\text{a}\\\\ \\text{b}}');
    });

    it('should hand on a value of one line as it was stored', () => {
      const multiline = createMultilineField('x^2');
      expect(multiline.mathFieldElement.getValue()).toBe('x^2');
    });

    it('should show a stored multi-line value line by line, not wrapped twice', () => {
      const multiline = createMultilineField('\\displaylines{a\\\\ b}');
      expect(multiline.mathFieldElement.getValue()).toBe('\\displaylines{a\\\\ b}');
    });

    it('should wrap a value that arrives later as well', () => {
      const multiline = createMultilineField('');
      multiline.ngOnChanges({ value: new SimpleChange('', '\\text{y}', false) });
      pressEnter(multiline.mathFieldElement, 'text');
      expect(multiline.mathFieldElement.getValue()).toBe('\\displaylines{\\text{y}\\\\ }');
    });

    /* The editor switches the option on the field it shows (#1696). The cursor stands in text when it does,
       and the value is set anew all the same as a formula with its text. */
    it('should start a new line on Enter once made multi-line after the setup', () => {
      component.value = '\\text{ab}';
      component.ngOnChanges({ value: new SimpleChange('1+2', component.value, false) });
      component.multiline = true;
      component.ngOnChanges({ multiline: new SimpleChange(false, true, false) });
      pressEnter(component.mathFieldElement, 'text');
      component.mathFieldElement.executeCommand(['typedText', 'c']);
      expect(component.mathFieldElement.getValue()).toBe('\\displaylines{\\text{ab}\\\\ \\text{c}}');
    });

    const makeSingleLine = (multiline: MathInputComponent): void => {
      multiline.multiline = false;
      multiline.ngOnChanges({ multiline: new SimpleChange(true, false, false) });
    };

    it('should no longer wrap once made single-line after the setup', async () => {
      const multiline = createMultilineField(longText);
      multiline.elementRef.nativeElement.style.cssText = 'display: block; width: 200px';
      await vi.waitFor(() => {
        expect(lineCount(multiline.mathFieldElement)).toBeGreaterThan(1);
      }, layout);
      makeSingleLine(multiline);
      await vi.waitFor(() => {
        expect(lineCount(multiline.mathFieldElement)).toBe(1);
      }, layout);
    });

    // MathLive makes \displaylines the root of the field, which a value set later does not replace.
    it.each(['', 'a+b'])(
      'should no longer start a new line on Enter once made single-line, with the value "%s"',
      value => {
        const multiline = createMultilineField(value);
        makeSingleLine(multiline);
        pressEnter(multiline.mathFieldElement, 'text');
        expect(multiline.mathFieldElement.getValue()).toBe(value);
      }
    );

    /* In formula mode, the arrow keys keep the cursor in its line (#1696). The line of text below is one made
       in text mode. MathLive gives the field the browser's focus, which the keyboard's commands go to, only
       60 ms after focus(). */
    describe('in formula mode, with a line below', () => {
      const linesValue = '\\displaylines{x+1\\\\ \\text{ab}}';
      const createFocusedField = (value: string): MathfieldElement => {
        const field = createMultilineField(value).mathFieldElement;
        field.focus();
        tick(60);
        return field;
      };
      // Behind the first n characters of the field.
      const placeCursorAfter = (field: MathfieldElement, characters: number): void => {
        field.executeCommand('moveToMathfieldStart');
        Array.from({ length: characters }).forEach(() => field.executeCommand('moveToNextChar'));
      };
      const pressKey = (field: MathfieldElement, key: string, modifiers: KeyboardEventInit = {}): void => {
        field.shadowRoot?.querySelector('[part=keyboard-sink]')?.dispatchEvent(new KeyboardEvent('keydown', {
          ...modifiers, key, code: key, bubbles: true, composed: true
        }));
      };

      it('should keep the cursor in its line on → at its end', fakeAsync(() => {
        const field = createFocusedField(linesValue);
        placeCursorAfter(field, 3);
        pressKey(field, 'ArrowRight');
        field.insert('2');
        expect(field.getValue()).toBe('\\displaylines{x+12\\\\ \\text{ab}}');
        flush();
      }));

      it('should keep the cursor in its line on the → of the formula keyboard at its end', fakeAsync(() => {
        const field = createFocusedField(linesValue);
        placeCursorAfter(field, 3);
        window.mathVirtualKeyboard.executeCommand('performWithFeedback(moveToNextChar)');
        field.insert('2');
        expect(field.getValue()).toBe('\\displaylines{x+12\\\\ \\text{ab}}');
        flush();
      }));

      // After text, MathLive would take the mode of the text left of the cursor, where the switch was set to Formel.
      it('should keep the cursor in its line on ↓, and the field in formula mode', fakeAsync(() => {
        const field = createFocusedField('\\displaylines{\\text{ab}\\\\ \\text{cd}}');
        placeCursorAfter(field, 2);
        field.mode = 'math';
        pressKey(field, 'ArrowDown');
        expect(field.mode).toBe('math');
        field.insert('2');
        expect(field.getValue()).toBe('\\displaylines{\\text{ab}2\\\\ \\text{cd}}');
        flush();
      }));

      // As the cursor stays where it was, so does a selection, rather than shrinking to the cursor.
      it('should keep a selection that Shift+→ would extend into the next line', fakeAsync(() => {
        const field = createFocusedField(linesValue);
        placeCursorAfter(field, 0);
        [1, 2, 3].forEach(() => field.executeCommand('extendSelectionForward'));
        expect(field.mode).toBe('math');
        pressKey(field, 'ArrowRight', { shiftKey: true });
        expect(field.selection.ranges).toEqual([[0, 3]]);
        flush();
      }));

      // An arrow collapses a selection first, also one across two lines, before it moves.
      it('should collapse a selection over two lines to its start on ←', fakeAsync(() => {
        const field = createFocusedField('\\displaylines{x+1\\\\ y+2}');
        placeCursorAfter(field, 1);
        field.selection = { ranges: [[1, 6]], direction: 'forward' };
        pressKey(field, 'ArrowLeft');
        expect(field.selection.ranges).toEqual([[1, 1]]);
        flush();
      }));

      // ↓ collapses the selection to its end, at the end of the line, and only then moves.
      it('should keep the cursor in its line on ↓ from a selection', fakeAsync(() => {
        const field = createFocusedField('\\displaylines{x+1\\\\ y+2}');
        placeCursorAfter(field, 1);
        field.selection = { ranges: [[1, 3]], direction: 'forward' };
        pressKey(field, 'ArrowDown');
        field.insert('z');
        expect(field.getValue()).toBe('\\displaylines{x+1z\\\\ y+2}');
        flush();
      }));

      /* Cmd and an arrow are the Mac's Home and End, which MathLive takes to the start and the end of the
         field; on an iPad with a keyboard as well. MathLive reads the platform from the browser. */
      it('should leave Cmd+→ on a Mac to MathLive', fakeAsync(() => {
        Object.defineProperty(navigator, 'platform', { value: 'MacIntel', configurable: true });
        Object.defineProperty(navigator, 'userAgentData', { value: { platform: 'macOS' }, configurable: true });
        try {
          const field = createFocusedField(linesValue);
          placeCursorAfter(field, 3);
          pressKey(field, 'ArrowRight', { metaKey: true });
          expect(field.position).toBe(field.lastOffset);
        } finally {
          Reflect.deleteProperty(navigator, 'platform');
          Reflect.deleteProperty(navigator, 'userAgentData');
        }
        flush();
      }));

      // A fraction lies in one line.
      it('should still move between the parts of a fraction on ↑', fakeAsync(() => {
        const field = createFocusedField('\\displaylines{\\frac{1}{2}\\\\ \\text{ab}}');
        placeCursorAfter(field, 4);
        pressKey(field, 'ArrowUp');
        field.insert('3');
        expect(field.getValue()).toMatch(/^\\displaylines\{\\frac\{(13|31)\}\{2\}\\\\ \\text\{ab\}\}$/);
        flush();
      }));

      it('should take the cursor on into the next line on → in text mode', fakeAsync(() => {
        const field = createFocusedField('\\displaylines{\\text{ab}\\\\ \\text{cd}}');
        placeCursorAfter(field, 2);
        expect(field.mode).toBe('text');
        pressKey(field, 'ArrowRight');
        field.insert('2');
        expect(field.getValue()).toBe('\\displaylines{\\text{ab}\\\\ 2\\text{cd}}');
        flush();
      }));
    });

    /* Moved in the page, as by a drag in the editor, MathLive builds the field anew from a value of one
       line that it keeps without `\displaylines`, with the cursor in its text. */
    it('should start a new line on Enter after the field was moved in the page', async () => {
      const field = createMultilineField('\\text{a}').mathFieldElement;
      const mounted = new Promise(resolve => {
        field.addEventListener('mount', resolve, { once: true });
      });
      field.parentElement?.appendChild(field);
      await mounted;
      pressEnter(field, 'text');
      expect(field.getValue()).toBe('\\displaylines{\\text{a}\\\\ }');
    });
  });

  it('should not show the mode switch by default', () => {
    expect(fixture.nativeElement.querySelector('mat-button-toggle-group')).toBeNull();
  });

  it('should show the mode switch when enabled', () => {
    fixture.componentRef.setInput('enableModeSwitch', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('mat-button-toggle-group')).toBeTruthy();
  });

  /* A value that ends in text leaves the field in text mode, as an answer that is resumed. Set up after the
     switch was first checked, the field changed the mode under it, which Angular reports in development mode. */
  it('should show text on the mode switch from the start for a value that ends in text (#1726)', () => {
    const textFixture = TestBed.createComponent(MathInputComponent);
    textFixture.componentInstance.value = '\\text{Die Lösung}';
    textFixture.componentInstance.enableModeSwitch = true;
    textFixture.detectChanges();
    const checked = textFixture.nativeElement.querySelector('mat-button-toggle.mat-button-toggle-checked');
    expect(checked?.textContent?.trim()).toBe('Text');
  });

  it('should emit focusIn and show the virtual keyboard on focus in', () => {
    const emitSpy = vi.spyOn(component.focusIn, 'emit');
    const showSpy = vi.spyOn(window.mathVirtualKeyboard, 'show');
    component.onFocusIn();
    expect(emitSpy).toHaveBeenCalledWith(component.mathFieldElement);
    expect(showSpy).toHaveBeenCalled();
  });

  it('should set a keyboard layout for every configured preset on focus in', () => {
    component.mathKeyboardPresets = ['math', 'greek'];
    component.onFocusIn();
    expect(window.mathVirtualKeyboard.layouts.length).toBe(2);
  });

  it('should offer the Enter key on the letters of a multi-line field only (#1696)', () => {
    const offersEnterKey = (): boolean => window.mathVirtualKeyboard.layouts
      .some(layout => typeof layout !== 'string' && 'layers' in layout && layout.layers
        .some(layer => typeof layer !== 'string' && !!layer.rows?.flat().includes(ENTER_KEY)));
    component.mathKeyboardPresets = ['math', 'latin'];
    component.onFocusIn();
    expect(offersEnterKey()).toBe(false);
    component.multiline = true;
    component.onFocusIn();
    expect(offersEnterKey()).toBe(true);
  });

  /* Every assignment rebuilds the keyboard and drops it back to its first layer; on the iPad the
     focus comes back into the field after every key tap (#1600). */
  it('should not assign the keyboard layouts again when they are unchanged', () => {
    component.mathKeyboardPresets = ['math', 'greek'];
    component.onFocusIn();
    const layoutsSetter = vi.spyOn(window.mathVirtualKeyboard, 'layouts', 'set');
    component.onFocusIn();
    expect(layoutsSetter).not.toHaveBeenCalled();
  });

  it('should assign the keyboard layouts when another field has other presets', () => {
    component.mathKeyboardPresets = ['math', 'greek'];
    component.onFocusIn();
    component.mathKeyboardPresets = ['math'];
    component.onFocusIn();
    expect(window.mathVirtualKeyboard.layouts.length).toBe(1);
  });

  describe('the input mode and the keyboard (#1692)', () => {
    // On the formula keyboard, the tabs read 123, abc and αβγ. Tests above leave the keyboard open.
    beforeEach(() => {
      component.mathKeyboardPresets = ['math', 'latin', 'greek'];
      window.mathVirtualKeyboard.hide();
    });

    // The tests focus the field, which opens the page-wide keyboard; it would stay open into the next.
    afterEach(() => {
      (document.activeElement as HTMLElement | null)?.blur();
      window.mathVirtualKeyboard.hide();
    });

    // MathLive gives the field the browser's focus, and with it the focusin, only 60 ms after focus().
    const focusField = (): void => {
      component.mathFieldElement.focus();
      tick(60);
      component.mathFieldElement.executeCommand('moveToMathfieldEnd');
    };

    const openTab = (): string | undefined => document
      .querySelector('.ML__keyboard .MLK__layer.is-visible .MLK__toolbar .selected')?.textContent?.trim();

    const pressTab = (label: string): void => {
      Array.from(document.querySelectorAll('.ML__keyboard .MLK__layer.is-visible [data-layer]'))
        .find(tab => tab.textContent?.trim() === label)
        ?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));
    };

    // What a key of the Greek layout does: MathLive inserts its formula in formula mode.
    const pressGreekAlpha = (): void => {
      component.mathFieldElement.executeCommand(['insert', '\\alpha', { mode: 'math', format: 'latex' }]);
    };

    it('should open the keyboard on the letters when the switch is set to text', fakeAsync(() => {
      component.enableModeSwitch = true;
      component.setParseMode(createParseModeChange('text'));
      tick(60);
      expect(openTab()).toBe('abc');
      flush();
    }));

    // Safari leaves the focus in the field when the switch is pressed, and the keyboard stays open.
    it('should turn an open keyboard to the tab of the mode the switch is set to', fakeAsync(() => {
      component.enableModeSwitch = true;
      focusField();
      expect(openTab()).toBe('123');
      component.setParseMode(createParseModeChange('text'));
      expect(openTab()).toBe('abc');
      component.setParseMode(createParseModeChange('math'));
      expect(openTab()).toBe('123');
      flush();
    }));

    it('should stay in text mode and on the chosen tab when a Greek letter is typed in text', fakeAsync(() => {
      component.enableModeSwitch = true;
      focusField();
      component.setParseMode(createParseModeChange('text'));
      component.mathFieldElement.executeCommand(['typedText', 'a']);
      pressTab('αβγ');
      pressGreekAlpha();
      expect(component.mathFieldElement.mode).toBe('text');
      expect(openTab()).toBe('αβγ');
      component.mathFieldElement.executeCommand(['typedText', 'b']);
      expect(component.mathFieldElement.getValue()).toMatch(/\\alpha\\text\{b\}$/);
      flush();
    }));

    /* A deletion takes the field into formula mode where it ends in a formula, as before: the box an
       emptied fraction gets back is a formula's, not the text \\placeholder{}. The start of a numerator is
       no start of a line. */
    it('should give an emptied fraction its box back after a deletion in text mode', fakeAsync(() => {
      const field = component.mathFieldElement;
      component.enableModeSwitch = true;
      field.setValue('');
      component.setParseMode(createParseModeChange('text'));
      tick(60);
      field.executeCommand(['insert', '\\frac{#@}{#?}', { mode: 'math', format: 'latex' }]);
      field.executeCommand(['typedText', '3']);
      tick();
      field.executeCommand('deleteBackward');
      // MathLive announces the change one turn of the event loop later
      tick();
      expect(field.getValue()).toBe('\\frac{\\placeholder{}}{\\placeholder{}}');
      flush();
    }));

    // The fraction key selects the box of the numerator; formula mode is entered there, not behind it.
    it('should keep the cursor in the box of a fraction when switched to formula mode (#1720)', fakeAsync(() => {
      const field = component.mathFieldElement;
      component.enableModeSwitch = true;
      field.setValue('');
      component.setParseMode(createParseModeChange('text'));
      tick(60);
      field.executeCommand(['insert', '\\frac{#@}{#?}', { mode: 'math', format: 'latex' }]);
      component.setParseMode(createParseModeChange('math'));
      expect(field.getValue()).toBe('\\frac{\\placeholder{}}{\\placeholder{}}');
      field.executeCommand(['typedText', 'x']);
      expect(field.getValue()).toBe('\\frac{x}{\\placeholder{}}');
      flush();
    }));

    it('should keep the box of a fraction when switched to text mode (#1720)', fakeAsync(() => {
      const field = component.mathFieldElement;
      component.enableModeSwitch = true;
      field.setValue('');
      component.setParseMode(createParseModeChange('math'));
      tick(60);
      field.executeCommand(['insert', '\\frac{#@}{#?}', { mode: 'math', format: 'latex' }]);
      component.setParseMode(createParseModeChange('text'));
      expect(field.getValue()).toBe('\\frac{\\placeholder{}}{\\placeholder{}}');
      field.executeCommand(['typedText', 'a']);
      expect(field.getValue()).toBe('\\frac{\\text{a}}{\\placeholder{}}');
      flush();
    }));

    describe('undo and redo after the switch to formula mode in the box of a fraction (#1720)', () => {
      const typeXInBox = (): MathfieldElement => {
        const field = component.mathFieldElement;
        component.enableModeSwitch = true;
        field.setValue('');
        component.setParseMode(createParseModeChange('text'));
        tick(60);
        field.executeCommand(['insert', '\\frac{#@}{#?}', { mode: 'math', format: 'latex' }]);
        component.setParseMode(createParseModeChange('math'));
        field.executeCommand(['typedText', 'x']);
        tick();
        return field;
      };
      // MathLive announces each step one turn of the event loop later.
      const repeat = (field: MathfieldElement, command: 'undo' | 'redo', times: number): void => {
        for (let i = 0; i < times; i++) {
          field.executeCommand(command);
          tick();
        }
      };

      /* One undo more than it takes, to the field as it was before the switch to text: from there, redo goes
         forward only while it is marked as well. */
      it('should go back to the empty field and forward to the x again', fakeAsync(() => {
        const field = typeXInBox();
        repeat(field, 'undo', 4);
        expect(field.getValue()).toBe('');
        repeat(field, 'redo', 4);
        expect(field.getValue()).toBe('\\frac{x}{\\placeholder{}}');
        flush();
      }));

      // The undo brings back text mode without a change of mode to announce; the switch shows it, and an
      // emptied line keeps it as after the switch pressed (#1692).
      it('should stay in text mode when the fraction is deleted after an undo into text mode', fakeAsync(() => {
        const field = typeXInBox();
        repeat(field, 'undo', 2);
        for (let i = 0; i < 4 && field.getValue() !== ''; i++) {
          field.executeCommand('deleteBackward');
          tick();
        }
        expect(field.getValue()).toBe('');
        expect(field.mode).toBe('text');
        flush();
      }));

      // Two undos go back to before the switch: text mode, with the box selected as the fraction key left it.
      it('should put what is typed after an undo into the box', fakeAsync(() => {
        const field = typeXInBox();
        repeat(field, 'undo', 2);
        expect(field.mode).toBe('text');
        field.executeCommand(['typedText', 'a']);
        expect(field.getValue()).toBe('\\frac{\\text{a}}{\\placeholder{}}');
        flush();
      }));
    });

    /* Where nothing stands left of the cursor, MathLive falls back to formula mode. Multi-line, as in the
       Formelfeld. */
    describe('at the start of a line, with the switch showing text', () => {
      let formulaField: MathInputComponent;
      const switchTo = (mode: 'math' | 'text'): void => formulaField.setParseMode(createParseModeChange(mode));
      const createFormulaField = (): MathfieldElement => {
        const formulaFixture = TestBed.createComponent(MathInputComponent);
        formulaField = formulaFixture.componentInstance;
        formulaField.enableModeSwitch = true;
        formulaField.multiline = true;
        formulaFixture.detectChanges();
        return formulaField.mathFieldElement;
      };
      const typeInTextMode = (): MathfieldElement => {
        const field = createFormulaField();
        switchTo('text');
        tick(60);
        field.executeCommand(['typedText', 'ab']);
        return field;
      };

      // MathLive listens on its own input element in the shadow root, not on the host.
      const pressKey = (field: MathfieldElement, key: string): void => {
        field.shadowRoot?.querySelector('[part=keyboard-sink]')?.dispatchEvent(new KeyboardEvent('keydown', {
          key, code: key, bubbles: true, composed: true
        }));
      };
      const pressEnter = (field: MathfieldElement): void => pressKey(field, 'Enter');

      // The switch shows text wherever the cursor stands after text, without being pressed.
      it('should stay in text mode when text the cursor was placed after is deleted', fakeAsync(() => {
        const field = createFormulaField();
        formulaField.ngOnChanges({ value: new SimpleChange('', '\\text{Die Lösung}', false) });
        field.focus();
        tick(60);
        field.executeCommand('moveToMathfieldEnd');
        expect(field.mode).toBe('text');
        field.executeCommand('selectAll');
        field.executeCommand('deleteBackward');
        expect(field.mode).toBe('text');
        flush();
      }));

      // As an answer that is resumed.
      it('should stay in text mode when an answer in text the field starts with is deleted', fakeAsync(() => {
        const answerFixture = TestBed.createComponent(MathInputComponent);
        formulaField = answerFixture.componentInstance;
        formulaField.value = '\\text{Die Lösung}';
        formulaField.enableModeSwitch = true;
        formulaField.multiline = true;
        answerFixture.detectChanges();
        const field = formulaField.mathFieldElement;
        field.focus();
        tick(60);
        expect(field.mode).toBe('text');
        field.executeCommand('selectAll');
        field.executeCommand('deleteBackward');
        expect(field.mode).toBe('text');
        flush();
      }));

      // Escape opens a LaTeX command, and a second one closes it again.
      it('should let a LaTeX command opened at the start of a line be closed again', fakeAsync(() => {
        const field = typeInTextMode();
        field.executeCommand('selectAll');
        field.executeCommand('deleteBackward');
        pressKey(field, 'Escape');
        expect(field.mode).toBe('latex');
        pressKey(field, 'Escape');
        expect(field.mode).not.toBe('latex');
        flush();
      }));

      it('should go into formula mode at the start of a line once the switch is turned off', fakeAsync(() => {
        const field = typeInTextMode();
        formulaField.enableModeSwitch = false;
        field.executeCommand('selectAll');
        field.executeCommand('deleteBackward');
        expect(field.mode).toBe('math');
        flush();
      }));

      // Only text deleted at once leaves empty lines behind that nobody made.
      it('should keep empty lines made on purpose when a character after them is deleted', fakeAsync(() => {
        const field = createFormulaField();
        switchTo('text');
        tick(60);
        pressEnter(field);
        pressEnter(field);
        field.executeCommand(['typedText', 'x']);
        field.executeCommand('deleteBackward');
        // MathLive announces the change one turn of the event loop later
        tick();
        expect(field.getValue()).toBe('\\displaylines{\\\\ \\\\ }');
        flush();
      }));

      it('should stay in text mode when what was typed is deleted again', fakeAsync(() => {
        const field = typeInTextMode();
        field.executeCommand('deleteBackward');
        field.executeCommand('deleteBackward');
        expect(field.getValue()).toBe('');
        expect(field.mode).toBe('text');
        field.executeCommand(['typedText', 'c']);
        expect(field.getValue()).toBe('\\text{c}');
        flush();
      }));

      it('should stay in text mode when everything is selected and deleted', fakeAsync(() => {
        const field = typeInTextMode();
        field.executeCommand('selectAll');
        field.executeCommand('deleteBackward');
        expect(field.getValue()).toBe('');
        expect(field.mode).toBe('text');
        flush();
      }));

      // MathLive would keep the lines, empty, and the field their height.
      it('should go back to one empty line when text on several lines is selected and deleted', fakeAsync(() => {
        const field = typeInTextMode();
        pressEnter(field);
        field.executeCommand(['typedText', 'cd']);
        pressEnter(field);
        field.executeCommand(['typedText', 'ef']);
        const emitSpy = vi.spyOn(formulaField.valueChange, 'emit');
        field.executeCommand('selectAll');
        field.executeCommand('deleteBackward');
        // MathLive announces the change one turn of the event loop later
        tick();
        expect(field.getValue()).toBe('');
        expect(emitSpy).toHaveBeenLastCalledWith('');
        expect(field.mode).toBe('text');
        field.executeCommand(['typedText', 'g']);
        expect(field.getValue()).toBe('\\text{g}');
        flush();
      }));

      it('should stay in text mode when a line below text is emptied', fakeAsync(() => {
        const field = typeInTextMode();
        pressEnter(field);
        field.executeCommand(['typedText', 'cd']);
        field.executeCommand('deleteBackward');
        field.executeCommand('deleteBackward');
        // MathLive announces the change one turn of the event loop later; the line above keeps the field.
        tick();
        expect(field.getValue()).toBe('\\displaylines{\\text{ab}\\\\ }');
        expect(field.mode).toBe('text');
        field.executeCommand(['typedText', 'e']);
        expect(field.getValue()).toBe('\\displaylines{\\text{ab}\\\\ \\text{e}}');
        flush();
      }));

      // As after a click into the space empty lines leave in the field.
      it('should stay in text mode on an empty line the cursor is moved onto', fakeAsync(() => {
        const field = typeInTextMode();
        pressEnter(field);
        field.executeCommand('moveUp');
        field.executeCommand('moveDown');
        expect(field.getValue()).toBe('\\displaylines{\\text{ab}\\\\ }');
        expect(field.mode).toBe('text');
        flush();
      }));

      it('should go into formula mode at the start of a line when the switch is set to it', fakeAsync(() => {
        const field = typeInTextMode();
        field.executeCommand('selectAll');
        field.executeCommand('deleteBackward');
        switchTo('math');
        expect(field.mode).toBe('math');
        flush();
      }));
    });

    // Only the change of mode a typed sign brings is called off, not the one of the next cursor move.
    it('should let the cursor moved right after a sign typed in text take the field into a formula', fakeAsync(() => {
      component.enableModeSwitch = true;
      focusField();
      component.setParseMode(createParseModeChange('text'));
      component.mathFieldElement.executeCommand(['typedText', 'a']);
      component.mathFieldElement.executeCommand('moveToPreviousChar');
      expect(component.mathFieldElement.mode).toBe('math');
      flush();
    }));

    /* Return in a single-line field adds no line, and so no selection ends its mark; a deletion that follows
       before the next turn of the event loop is not marked all the same. */
    it('should let a deletion right after Return take the field into a formula', fakeAsync(() => {
      const field = component.mathFieldElement;
      component.enableModeSwitch = true;
      field.setValue('x\\text{a}');
      focusField();
      field.mode = 'text';
      field.executeCommand('commit');
      field.executeCommand('deleteBackward');
      expect(field.mode).toBe('math');
      flush();
    }));

    it('should let a formula take the field out of text mode when the mode cannot be switched', fakeAsync(() => {
      focusField();
      component.mathFieldElement.mode = 'text';
      component.mathFieldElement.executeCommand(['typedText', 'a']);
      pressGreekAlpha();
      expect(component.mathFieldElement.mode).toBe('math');
      flush();
    }));

    /* Return in a single-line field adds no line, and so no selection would end a mark: it is not marked in
       a field whose mode cannot be switched, and a formula right after it is no text. */
    it('should let a formula right after Return take the field out of text mode', fakeAsync(() => {
      const field = component.mathFieldElement;
      field.setValue('x\\text{a}');
      focusField();
      field.mode = 'text';
      field.executeCommand('commit');
      pressGreekAlpha();
      expect(field.mode).toBe('math');
      flush();
    }));
  });

  it('should emit focusOut and hide the virtual keyboard at once when the focus moves to another element', () => {
    const emitSpy = vi.spyOn(component.focusOut, 'emit');
    const hideSpy = vi.spyOn(window.mathVirtualKeyboard, 'hide');
    component.onFocusOut(new FocusEvent('focusout', { relatedTarget: document.createElement('input') }));
    expect(emitSpy).toHaveBeenCalledWith(component.mathFieldElement);
    expect(hideSpy).toHaveBeenCalled();
  });

  describe('on a focus out that does not name another element (#1600)', () => {
    /* What a tap on a key of the formula keyboard gives on the iPad: it is only acted on once it is
       clear that the field did not get its focus back. */
    let emitSpy: ReturnType<typeof vi.spyOn>;
    let hideSpy: ReturnType<typeof vi.spyOn>;

    const focusAfterwards = (element: Element | null): void => {
      vi.spyOn(document, 'activeElement', 'get').mockReturnValue(element);
    };

    beforeEach(() => {
      emitSpy = vi.spyOn(component.focusOut, 'emit');
      hideSpy = vi.spyOn(window.mathVirtualKeyboard, 'hide');
    });

    it('should not act before it is clear where the focus went', fakeAsync(() => {
      focusAfterwards(document.body);
      component.onFocusOut(new FocusEvent('focusout'));
      expect(emitSpy).not.toHaveBeenCalled();
      expect(hideSpy).not.toHaveBeenCalled();
      tick();
      expect(emitSpy).toHaveBeenCalledTimes(1);
    }));

    it('should emit focusOut and hide the virtual keyboard when the field has not got its focus back', fakeAsync(() => {
      focusAfterwards(document.body);
      component.onFocusOut(new FocusEvent('focusout'));
      tick();
      expect(emitSpy).toHaveBeenCalledWith(component.mathFieldElement);
      expect(hideSpy).toHaveBeenCalled();
    }));

    it('should keep the virtual keyboard open when the field has got its focus back', fakeAsync(() => {
      focusAfterwards(component.mathFieldElement);
      component.onFocusOut(new FocusEvent('focusout'));
      tick();
      expect(emitSpy).not.toHaveBeenCalled();
      expect(hideSpy).not.toHaveBeenCalled();
    }));

    it('should treat a focus out into the virtual keyboard the same way', fakeAsync(() => {
      const keyboard = document.createElement('div');
      keyboard.className = 'ML__keyboard';
      const keycap = keyboard.appendChild(document.createElement('div'));
      focusAfterwards(component.mathFieldElement);
      component.onFocusOut(new FocusEvent('focusout', { relatedTarget: keycap }));
      tick();
      expect(emitSpy).not.toHaveBeenCalled();
      expect(hideSpy).not.toHaveBeenCalled();
    }));

    it('should emit focusOut but leave the keyboard to the math field that has the focus by now', fakeAsync(() => {
      focusAfterwards(new MathfieldElement());
      component.onFocusOut(new FocusEvent('focusout'));
      tick();
      expect(emitSpy).toHaveBeenCalledWith(component.mathFieldElement);
      expect(hideSpy).not.toHaveBeenCalled();
    }));

    it('should report a focus out only once for the two events of one blur', fakeAsync(() => {
      focusAfterwards(document.body);
      component.onFocusOut(new FocusEvent('focusout'));
      component.onFocusOut(new FocusEvent('focusout'));
      tick();
      expect(emitSpy).toHaveBeenCalledTimes(1);
    }));
  });
});

describe('MathInputComponent in an OnPush component', () => {
  it('should show the mode of the place the cursor is moved to (#1903)', async () => {
    await TestBed.configureTestingModule({ imports: [OnPushHostModule] }).compileComponents();
    const hostFixture = TestBed.createComponent(OnPushHostComponent);
    const shownMode = (): string | undefined => {
      hostFixture.detectChanges();
      return hostFixture.nativeElement.querySelector('.mat-button-toggle-checked')?.textContent.trim();
    };
    expect(shownMode()).toBe('Text');
    await hostFixture.whenStable();
    expect(shownMode()).toBe('Text');
    const field: MathfieldElement = hostFixture.nativeElement.querySelector('math-field');

    field.executeCommand('moveToMathfieldStart');
    field.executeCommand('moveToNextChar');
    expect(field.mode).toBe('math');
    expect(shownMode()).toBe('Formel');

    field.executeCommand('moveToMathfieldEnd');
    expect(field.mode).toBe('text');
    expect(shownMode()).toBe('Text');
  });
});
