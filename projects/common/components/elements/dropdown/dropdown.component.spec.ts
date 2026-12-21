import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ReactiveFormsModule, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { userEvent } from 'vitest/browser';
import { DropdownElement, DropdownProperties } from 'common/models/elements/dropdown';
import { SafeResourceHTMLPipe } from 'common/pipes/safe-resource-html.pipe';
import { ReadOnlyGuardDirective } from 'common/directives/read-only-guard.directive';
import { redraw } from 'common/utils/vitest-redraw';
import { DropdownComponent } from './dropdown.component';

describe('DropdownComponent', () => {
  let component: DropdownComponent;
  let fixture: ComponentFixture<DropdownComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DropdownComponent, SafeResourceHTMLPipe, ReadOnlyGuardDirective],
      imports: [
        ReactiveFormsModule,
        MatSelectModule,
        MatFormFieldModule
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DropdownComponent);
    component = fixture.componentInstance;
    component.elementModel = new DropdownElement({
      type: 'dropdown',
      id: 'test-id',
      alias: 'test-alias',
      options: [{ text: 'Option 1' }, { text: 'Option 2' }],
      dimensions: {
        width: 150,
        height: 30,
        isWidthFixed: false,
        isHeightFixed: true,
        minHeight: null,
        minWidth: 40
      }
    } as Partial<DropdownProperties>);
    component.parentForm = new UntypedFormGroup({
      'test-id': new UntypedFormControl(null)
    });
    fixture.detectChanges();
  });

  it('should display label if not in clozeContext', () => {
    fixture.componentRef.setInput('clozeContext', false);
    component.elementModel.label = 'Test Label';
    redraw(fixture);
    const labelElement = fixture.nativeElement.querySelector('mat-label');
    expect(labelElement.textContent).toContain('Test Label');
  });

  /* Removing the preset option left the preset past the end of the list until #1923, and the dropdown threw while
     drawing it: the unit did not load. Such a unit shows the dropdown empty. */
  it('should show nothing for a preset past the end of the list (#1923)', () => {
    component.parentForm.get('test-id')?.setValue(5);

    fixture.detectChanges();

    expect((fixture.nativeElement.querySelector('.mat-mdc-select-value') as HTMLElement).textContent?.trim()).toBe('');
  });

  it('should NOT display label if in clozeContext', () => {
    fixture.componentRef.setInput('clozeContext', true);
    fixture.detectChanges();
    const labelElement = fixture.nativeElement.querySelector('mat-label');
    expect(labelElement).toBeNull();
  });

  /* Material sizes and colours the chosen option and the list from tokens of its own, so nothing of
     what the element says about its font reached them: the size set in the panel moved the label and
     nothing else, and inside a cloze, where there is no label, it did nothing at all (#1435). The
     list is a second place because it is rendered into an overlay outside the component. */
  describe('the font of the chosen option and the list', () => {
    /* Measured where the text is drawn rather than on the element the style is written to: Material
       puts its own tokens on the box in between, and an underline does not even cross into it. */
    const chosenOption = (): HTMLElement => fixture.nativeElement
      .querySelector('.mat-mdc-select-value') as HTMLElement;

    const openList = async (): Promise<HTMLElement> => {
      (fixture.nativeElement.querySelector('.mat-mdc-select-trigger') as HTMLElement).click();
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      return document.querySelector('.mat-mdc-option') as HTMLElement;
    };

    [true, false].forEach(clozeContext => {
      it(`should size the chosen option with the element's font size, clozeContext=${clozeContext}`, () => {
        fixture.componentRef.setInput('clozeContext', clozeContext);
        component.elementModel.styling.fontSize = 28;
        redraw(fixture);

        expect(window.getComputedStyle(chosenOption()).fontSize).toBe('28px');
      });
    });

    it('should size the list with the same font size', async () => {
      component.elementModel.styling.fontSize = 28;
      redraw(fixture);

      const option = await openList();

      expect(window.getComputedStyle(option).fontSize).toBe('28px');
    });

    it('should carry the rest of the font settings as well', () => {
      component.elementModel.styling = {
        ...component.elementModel.styling,
        fontColor: 'rgb(0, 96, 100)',
        bold: true,
        italic: true,
        underline: true
      };
      redraw(fixture);

      const style = window.getComputedStyle(chosenOption());
      expect(style.color).toBe('rgb(0, 96, 100)');
      expect(style.fontWeight).toBe('700');
      expect(style.fontStyle).toBe('italic');
      expect(style.textDecorationLine).toBe('underline');
    });

    /* The theme pins the line of the chosen option to 24px while the glyphs grow with the size, and
       Material hides what overflows -- so a larger font lost the tops and tails of its letters. */
    it('should give a large font room to be read', () => {
      component.elementModel.styling.fontSize = 40;
      redraw(fixture);

      expect(chosenOption().scrollHeight).toBeLessThanOrEqual(chosenOption().clientHeight);
      expect(window.getComputedStyle(chosenOption()).lineHeight).toBe('normal');
    });

    /* The arrow is drawn from two sizes Material takes from its own tokens -- 10x5px for the box and
       24x24px for the drawing in it -- and neither followed the font, so it stayed put while the text
       grew (#1443). Read at 32px, where the expected values are twice Material's own. */
    it('should grow the arrow with the font size', () => {
      component.elementModel.styling.fontSize = 32;
      redraw(fixture);

      const arrow = fixture.nativeElement.querySelector('.mat-mdc-select-arrow') as HTMLElement;
      const drawing = arrow.querySelector('svg') as SVGSVGElement;
      expect(window.getComputedStyle(arrow).width).toBe('20px');
      expect(window.getComputedStyle(arrow).height).toBe('10px');
      expect(window.getComputedStyle(drawing).width).toBe('48px');
    });
  });

  /* Opening and the arrow keys of the closed select were never locked, and the class that was to lock
     the options went onto elements Material renders into an overlay outside the component, where the
     rule never reached them: a click opened the list, an arrow key changed the choice (#1799). Only
     real input takes these paths. */
  describe('read-only (#1799)', () => {
    const select = (): MatSelect => fixture.debugElement.query(By.directive(MatSelect)).componentInstance;

    beforeEach(() => {
      component.elementModel.readOnly = true;
      component.elementFormControl.setValue(0);
      fixture.detectChanges();
    });

    it('should stay closed on a click', async () => {
      await userEvent.click(fixture.nativeElement.querySelector('.mat-mdc-select-trigger'));

      expect(select().panelOpen).toBe(false);
    });

    it('should keep the answer on an arrow key', async () => {
      fixture.nativeElement.querySelector('mat-select').focus();

      await userEvent.keyboard('{ArrowDown}');

      expect(component.elementFormControl.value).toBe(0);
    });
  });

  /* The colour reaches Material's generated wrapper through a CSS variable, and the rule that reads it
     used to sit inside the cloze block -- so a standalone dropdown kept the theme background (#1388).
     Measured on the rendered wrapper, not on the variable: the variable was set correctly all along. */
  [true, false].forEach(clozeContext => {
    it(`should paint the background colour on the wrapper, clozeContext=${clozeContext}`, () => {
      fixture.componentRef.setInput('clozeContext', clozeContext);
      component.elementModel.styling.backgroundColor = 'rgb(255, 215, 0)';
      redraw(fixture);
      const wrapper = fixture.nativeElement.querySelector('.mat-mdc-text-field-wrapper');
      expect(window.getComputedStyle(wrapper).backgroundColor).toBe('rgb(255, 215, 0)');
    });
  });
});
