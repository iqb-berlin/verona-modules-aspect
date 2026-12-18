import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltip, MatTooltipModule } from '@angular/material/tooltip';
import { By } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { Stylings } from 'common/models/elements/property-group-interfaces';
import { Merged } from 'editor/src/app/modules/properties-panel/models/merged-properties';
import { createSpyObj, SpyObj } from 'common/utils/vitest-spy-object';
import {
  MergedCheckboxComponent
} from 'editor/src/app/modules/properties-panel/components/merged-checkbox/merged-checkbox.component';
import {
  MergedMarkerComponent
} from 'editor/modules/editor-shared/components/merged-marker/merged-marker.component';
import { ElementService } from 'editor/src/app/services/element.service';
import { MessageService } from 'editor/src/app/services/message.service';
import {
  ElementStylePropertiesComponent
} from 'editor/src/app/modules/properties-panel/components/element-style-properties/element-style-properties.component';
import {
  NumberFieldBadInputDirective
} from 'editor/modules/editor-shared/directives/number-field-bad-input.directive';
import { NumberFieldDirective } from 'editor/modules/editor-shared/directives/number-field.directive';
import { ColorPickerValuePipe } from 'editor/modules/editor-shared/pipes/color-picker-value.pipe';

describe('ElementStylePropertiesComponent', () => {
  let component: ElementStylePropertiesComponent;
  let fixture: ComponentFixture<ElementStylePropertiesComponent>;
  let elementService: SpyObj<ElementService>;
  let messageService: SpyObj<MessageService>;

  beforeEach(async () => {
    elementService = createSpyObj<ElementService>(['updateSelectedElementsStyleProperty']);
    messageService = createSpyObj<MessageService>(['showWarning']);

    await TestBed.configureTestingModule({
      declarations: [
        ElementStylePropertiesComponent, MergedCheckboxComponent, MergedMarkerComponent,
        NumberFieldDirective, NumberFieldBadInputDirective, ColorPickerValuePipe
      ],
      imports: [
        CommonModule,
        FormsModule,
        MatButtonModule,
        MatCheckboxModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatSelectModule,
        MatTooltipModule,
        TranslateModule.forRoot()
      ],
      providers: [
        { provide: ElementService, useValue: elementService },
        { provide: MessageService, useValue: messageService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ElementStylePropertiesComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('styles', {
      backgroundColor: '#ffffff',
      fontColor: '#000000',
      bold: false,
      italic: false,
      underline: false,
      fontSize: 20
    } as Stylings);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should render fields for the given style properties only', () => {
    const labels = Array.from(
      fixture.nativeElement.querySelectorAll('mat-label') as NodeListOf<HTMLElement>
    ).map(label => label.textContent);
    expect(labels.some(label => label?.includes('propertiesPanel.backgroundColor'))).toBe(true);
    expect(labels.some(label => label?.includes('propertiesPanel.lineHeight'))).toBe(false);
    expect(fixture.nativeElement.querySelector('fieldset')).toBeNull(); // no border styles given
  });

  it('should update the style property when a checkbox is toggled', () => {
    const boldCheckbox = Array.from(
      fixture.nativeElement.querySelectorAll('mat-checkbox') as NodeListOf<HTMLElement>
    ).find(checkbox => checkbox.textContent?.includes('propertiesPanel.bold'));

    boldCheckbox?.querySelector('input')?.click();

    expect(elementService.updateSelectedElementsStyleProperty).toHaveBeenCalledWith('bold', true);
  });

  it('should update the style property when a text value is entered', () => {
    const colorInput = fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement;
    colorInput.value = '#ff0000';
    colorInput.dispatchEvent(new Event('input'));

    expect(elementService.updateSelectedElementsStyleProperty)
      .toHaveBeenCalledWith('backgroundColor', '#ff0000');
  });

  /* The pen beside a colour box opens the colour input that follows the box. That input opens on
     black for `transparent` and for a merged selection - and in the colour dialog of Windows nothing
     picked in the spectrum field changes black, because the field leaves the brightness alone (#1532). */
  describe('the colour pickers', () => {
    const picker = (label: string): HTMLInputElement => {
      const formField = Array.from(
        fixture.nativeElement.querySelectorAll('mat-form-field') as NodeListOf<HTMLElement>
      ).find(field => field.querySelector('mat-label')?.textContent?.includes(label)) as HTMLElement;
      return formField.nextElementSibling as HTMLInputElement;
    };
    const showStyles = async (styles: Partial<Merged<Stylings>>): Promise<void> => {
      fixture.componentRef.setInput('styles', { ...component.styles, ...styles } as unknown as Merged<Stylings>);
      fixture.detectChanges();
      await fixture.whenStable();
    };

    it('should open on the colour the element has', () => {
      expect(picker('propertiesPanel.backgroundColor').type).toBe('color');
      expect(picker('propertiesPanel.backgroundColor').value).toBe('#ffffff');
      expect(picker('propertiesPanel.fontColor').value).toBe('#000000');
    });

    it('should open on a medium grey for a transparent background', async () => {
      await showStyles({ backgroundColor: 'transparent' });

      expect(picker('propertiesPanel.backgroundColor').value).toBe('#808080');
    });

    it('should open on a medium grey for a colour the selection disagrees about', async () => {
      await showStyles({ backgroundColor: null });

      expect(picker('propertiesPanel.backgroundColor').value).toBe('#808080');
    });

    it('should open on a named colour rather than on black', async () => {
      await showStyles({ backgroundColor: 'lightgrey' });

      expect(picker('propertiesPanel.backgroundColor').value).toBe('#d3d3d3');
    });

    it('should write the colour picked there', async () => {
      await showStyles({ backgroundColor: 'transparent' });
      const backgroundPicker = picker('propertiesPanel.backgroundColor');

      backgroundPicker.value = '#3366cc';
      backgroundPicker.dispatchEvent(new Event('input'));

      expect(elementService.updateSelectedElementsStyleProperty)
        .toHaveBeenCalledWith('backgroundColor', '#3366cc');
    });
  });

  /* A toggle button that strikes the chosen option paints it in its background colour, so its
     selection colour does nothing then (#1637). The pen is locked with the field: it opens the picker
     after it, which writes on its own. */
  describe('the selection colour', () => {
    const field = (): HTMLElement => Array.from(
      fixture.nativeElement.querySelectorAll('mat-form-field') as NodeListOf<HTMLElement>
    ).find(formField => formField.querySelector('mat-label')?.textContent
      ?.includes('propertiesPanel.selectionColor')) as HTMLElement;
    const tooltip = (): MatTooltip => fixture.debugElement
      .queryAll(By.directive(MatTooltip))
      .find(anchor => anchor.nativeElement === field())
      ?.injector.get(MatTooltip) as MatTooltip;
    const show = async (selectionColorIgnored: boolean): Promise<void> => {
      fixture.componentRef.setInput('styles', {
        ...component.styles, selectionColor: '#c9e0e0'
      } as unknown as Merged<Stylings>);
      fixture.componentRef.setInput('selectionColorIgnored', selectionColorIgnored);
      fixture.detectChanges();
      await fixture.whenStable();
    };

    it('should lock the field and its pen while it is ignored, and say why', async () => {
      await show(true);

      expect((field().querySelector('input') as HTMLInputElement).disabled).toBe(true);
      expect((field().querySelector('button') as HTMLButtonElement).disabled).toBe(true);
      expect(tooltip().disabled).toBe(false);
      expect(tooltip().message).toBe('propertiesPanel.selectionColorIgnored');
    });

    it('should leave the field and its pen open otherwise', async () => {
      await show(false);

      expect((field().querySelector('input') as HTMLInputElement).disabled).toBe(false);
      expect((field().querySelector('button') as HTMLButtonElement).disabled).toBe(false);
      expect(tooltip().disabled).toBe(true);
    });
  });

  /* With its line colouring off, the field of a colour of the options table is locked, and so is the pen
     beside it: the picker it opens writes on its own (#1639). A selection that disagrees about the switch
     locks both as well. */
  describe('the line colours', () => {
    const field = (label: string): HTMLElement => Array.from(
      fixture.nativeElement.querySelectorAll('mat-form-field') as NodeListOf<HTMLElement>
    ).find(formField => formField.querySelector('mat-label')?.textContent?.includes(label)) as HTMLElement;
    const locks = (label: string): { field: boolean; pen: boolean } => ({
      field: (field(label).querySelector('input') as HTMLInputElement).disabled,
      pen: (field(label).querySelector('button') as HTMLButtonElement).disabled
    });

    [
      { switchKey: 'lineColoring', colorKey: 'lineColoringColor' },
      { switchKey: 'firstLineColoring', colorKey: 'firstLineColoringColor' }
    ].forEach(({ switchKey, colorKey }) => {
      const label = `propertiesPanel.${colorKey}`;
      const show = async (switchValue: boolean | null): Promise<void> => {
        fixture.componentRef.setInput('styles', {
          ...component.styles, [switchKey]: switchValue, [colorKey]: '#c9e0e0'
        } as unknown as Merged<Stylings>);
        fixture.detectChanges();
        await fixture.whenStable();
      };

      it(`should lock the ${colorKey} field and its pen while ${switchKey} is off`, async () => {
        await show(false);

        expect(locks(label)).toEqual({ field: true, pen: true });
      });

      it(`should leave the ${colorKey} field and its pen open while ${switchKey} is on`, async () => {
        await show(true);

        expect(locks(label)).toEqual({ field: false, pen: false });
      });

      it(`should lock the ${colorKey} field and its pen for a mixed ${switchKey}`, async () => {
        await show(null);

        expect(locks(label)).toEqual({ field: true, pen: true });
      });
    });
  });

  /* The four number boxes here wrote into the ElementService straight from the template, so the
     host's guard never covered them: an emptied box sent null into a property declared `number`,
     and the `(change)` handler that patched the display back to 0 assigned into `styles` - with
     one element selected that is the element's own object, so it wrote past the service (#1161).

     They go through `aspectNumberField` now. The directive is in `declarations` rather than pulled
     in through `NumberFieldModule`, for the reason recorded in the dimension-field-set spec. */
  describe('the number boxes', () => {
    const box = (): HTMLInputElement => fixture.nativeElement
      .querySelector('input[type="number"]') as HTMLInputElement;

    const type = (value: string): void => {
      box().value = value;
      box().dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    const leave = async (): Promise<void> => {
      box().dispatchEvent(new Event('blur'));
      fixture.detectChanges();
      await fixture.whenStable();
    };

    it('should write an edited font size', () => {
      type('24');

      expect(elementService.updateSelectedElementsStyleProperty).toHaveBeenCalledWith('fontSize', 24);
    });

    /* `fontSize` is declared `number`, so its box is `required` and an empty one is refused. The
       0 it used to stand in for was destructive here on top of everything else: `font-size: 0px`
       makes the text invisible, and the same box for `lineHeight` collapses it (#1161). */
    it('should refuse a font size left empty and put the box back', async () => {
      type('');
      expect(elementService.updateSelectedElementsStyleProperty).not.toHaveBeenCalled();

      await leave();

      expect(elementService.updateSelectedElementsStyleProperty).not.toHaveBeenCalled();
      expect(box().value).toBe('20');
      expect(messageService.showWarning).toHaveBeenCalledTimes(1);
    });

    it('should refuse a negative font size and put the box back', async () => {
      type('-5');

      await leave();

      expect(elementService.updateSelectedElementsStyleProperty).not.toHaveBeenCalled();
      expect(box().value).toBe('20');
      expect(messageService.showWarning).toHaveBeenCalledTimes(1);
    });

    /* Beside the warning that fades, the box says why under itself (#1523). */
    it('should say at the box why a negative font size was refused', async () => {
      type('-5');
      await leave();
      fixture.detectChanges();

      const formField: HTMLElement = box().closest('mat-form-field') as HTMLElement;
      expect(formField.querySelector('mat-error')?.textContent).toContain('numberFieldRefused.min');
    });

    /* #1153: the border width box committed to `borderRadius`, a copy-paste slip that existed
       because the pattern was written out by hand at every box. Migrating removes it - each box
       names its property once, and the directive holds the rest. What is left to get wrong is that
       one name, so that is what this pins, at the last box rather than the first. */
    it('should commit the border width to the border width', async () => {
      fixture.componentRef.setInput('styles', { ...component.styles, borderRadius: 4, borderWidth: 2 } as Stylings);
      fixture.detectChanges();
      await fixture.whenStable();
      const borderWidthBox = Array.from(
        fixture.nativeElement.querySelectorAll('input[type="number"]') as NodeListOf<HTMLInputElement>
      ).at(-1) as HTMLInputElement;

      borderWidthBox.value = '3';
      borderWidthBox.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      await fixture.whenStable();

      expect(elementService.updateSelectedElementsStyleProperty).toHaveBeenCalledWith('borderWidth', 3);
      expect(elementService.updateSelectedElementsStyleProperty)
        .not.toHaveBeenCalledWith('borderRadius', expect.anything());
      expect(component.styles?.borderRadius).toBe(4);
    });

    /* And nothing at all reaches the service for a refused entry - neither the box's own property
       nor, as in the slip above, someone else's. */
    it('should write nothing for an emptied border width', async () => {
      fixture.componentRef.setInput('styles', { ...component.styles, borderRadius: 4, borderWidth: 2 } as Stylings);
      fixture.detectChanges();
      await fixture.whenStable();
      const borderWidthBox = Array.from(
        fixture.nativeElement.querySelectorAll('input[type="number"]') as NodeListOf<HTMLInputElement>
      ).at(-1) as HTMLInputElement;

      borderWidthBox.value = '';
      borderWidthBox.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      borderWidthBox.dispatchEvent(new Event('blur'));
      fixture.detectChanges();
      await fixture.whenStable();

      expect(elementService.updateSelectedElementsStyleProperty).not.toHaveBeenCalled();
      expect(borderWidthBox.value).toBe('2');
      expect(messageService.showWarning).toHaveBeenCalledTimes(1);
    });
  });

  /* With more than one element selected, a property the elements disagree about is merged to null
     and the box renders empty - which reads like "empty everywhere". The marker says which of the
     two it is; a checkbox has shown this as `indeterminate` since #1136 (#1138). */
  describe('the marker for values the selection disagrees about', () => {
    const marker = (): HTMLElement | null => fixture.nativeElement
      .querySelector('aspect-merged-marker mat-icon');

    it('should mark a font size the selection disagrees about', async () => {
      fixture.componentRef.setInput('styles', { ...component.styles, fontSize: null } as unknown as Merged<Stylings>);
      fixture.detectChanges();
      await fixture.whenStable();

      expect(marker()).not.toBeNull();
    });

    it('should stay away where the selection agrees', async () => {
      fixture.componentRef.setInput('styles', { ...component.styles, fontSize: 20 } as unknown as Merged<Stylings>);
      fixture.detectChanges();
      await fixture.whenStable();

      expect(marker()).toBeNull();
    });
  });
});
