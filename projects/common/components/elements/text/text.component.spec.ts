import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { By } from '@angular/platform-browser';
import { TextElement, TextProperties } from 'common/models/elements/text';
import { MarkingData } from 'common/models/marking-data';
import { PropertyGroupGenerators } from 'common/models/elements/property-group-interfaces';
import { SafeResourceHTMLPipe } from 'common/pipes/safe-resource-html.pipe';
import { TextComponent } from './text.component';

@Component({
  selector: 'aspect-text-marking-bar',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
class MockTextMarkingBarComponent {
  @Input() highlightableYellow!: boolean;
  @Input() highlightableTurquoise!: boolean;
  @Input() highlightableOrange!: boolean;
  @Input() sticky!: boolean;
  @Input() markingMode!: 'selection' | 'word' | 'range';
  @Input() showHint!: boolean;
  @Input() selectedColor!: string;
  @Output() markingDataChanged = new EventEmitter<MarkingData>();
}

describe('TextComponent', () => {
  let component: TextComponent;
  let fixture: ComponentFixture<TextComponent>;

  const createTextElement = (properties: Partial<TextProperties> = {}): TextElement => new TextElement({
    type: 'text',
    id: 'test-id',
    alias: 'test-alias',
    text: '<p>Test text</p>',
    markingMode: 'selection',
    markingPanels: [],
    highlightableOrange: false,
    highlightableTurquoise: false,
    highlightableYellow: false,
    hasSelectionPopup: false,
    columnCount: 1,
    styling: {
      ...PropertyGroupGenerators.generateBasicStyleProps(),
      lineHeight: 135
    },
    ...properties
  } as Partial<TextProperties>);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        TextComponent,
        MockTextMarkingBarComponent,
        SafeResourceHTMLPipe
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TextComponent);
    component = fixture.componentInstance;
    component.elementModel = createTextElement();
  });

  it('should render the text of the element model', () => {
    fixture.detectChanges();
    const textContainer: HTMLElement = fixture.nativeElement.querySelector('.text-container');
    expect(textContainer.querySelector('p')?.textContent).toBe('Test text');
  });

  it('should render the saved text instead of the element model text', () => {
    fixture.componentRef.setInput('savedText', '<p>Saved text</p>');
    fixture.detectChanges();
    const textContainer: HTMLElement = fixture.nativeElement.querySelector('.text-container');
    expect(textContainer.textContent).toContain('Saved text');
    expect(textContainer.textContent).not.toContain('Test text');
  });

  it('should show the marking bar only when a highlight color is enabled', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('aspect-text-marking-bar')).toBeNull();

    fixture.componentRef.setInput('elementModel', createTextElement({ highlightableYellow: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('aspect-text-marking-bar')).not.toBeNull();
  });

  it('should emit selectedColorChanged when the selected color changes', () => {
    fixture.detectChanges();
    const emitSpy = vi.spyOn(component.selectedColorChanged, 'emit');
    component.selectedColor.next('yellow');
    expect(emitSpy).toHaveBeenCalledWith('yellow');
  });

  it('should emit textSelectionStart on pointerdown in selection mode with highlightable colors', () => {
    fixture.componentRef.setInput('elementModel', createTextElement({
      markingMode: 'selection', highlightableYellow: true
    }));
    fixture.detectChanges();
    const emitSpy = vi.spyOn(component.textSelectionStart, 'emit');
    const event = new PointerEvent('pointerdown');
    fixture.nativeElement.querySelector('.text-container').dispatchEvent(event);
    expect(emitSpy).toHaveBeenCalledWith(event);
  });

  it('should NOT emit textSelectionStart when nothing is highlightable or mode is not selection', () => {
    fixture.detectChanges();
    const emitSpy = vi.spyOn(component.textSelectionStart, 'emit');
    component.startTextSelection(new PointerEvent('pointerdown'));
    expect(emitSpy).not.toHaveBeenCalled();

    fixture.componentRef.setInput('elementModel', createTextElement({
      markingMode: 'word', highlightableYellow: true
    }));
    component.startTextSelection(new PointerEvent('pointerdown'));
    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('should only show the hint for an incomplete marking range in range mode', () => {
    fixture.componentRef.setInput('elementModel', createTextElement({
      markingMode: 'range', highlightableYellow: true
    }));
    fixture.detectChanges();
    expect(component.markingRange).not.toBeNull();

    component.markingRange?.next({ first: 1, second: null });
    expect(component.showHint).toBe(true);

    component.markingRange?.next({ first: 1, second: 5 });
    expect(component.showHint).toBe(false);
  });

  it('should show the chosen colour on the marking bar (#1903)', () => {
    fixture.componentRef.setInput('elementModel', createTextElement({ highlightableYellow: true }));
    fixture.detectChanges();

    component.selectedColor.next('yellow');
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('aspect-text-marking-bar')).componentInstance.selectedColor)
      .toBe('yellow');
  });

  it('should show the hint once the start of a range is chosen (#1903)', () => {
    fixture.componentRef.setInput('elementModel', createTextElement({
      markingMode: 'range', highlightableYellow: true
    }));
    fixture.detectChanges();
    const bar = fixture.debugElement.query(By.css('aspect-text-marking-bar')).componentInstance;
    expect(bar.showHint).toBe(false);

    component.markingRange?.next({ first: 1, second: null });
    fixture.detectChanges();

    expect(bar.showHint).toBe(true);
  });

  describe('images in the text', () => {
    const createImageSource = (width: number, height: number): string => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      return canvas.toDataURL();
    };

    const renderImageInElementOf100px = async (img: string): Promise<HTMLImageElement> => {
      fixture.nativeElement.style.display = 'block';
      fixture.nativeElement.style.width = '100px';
      fixture.componentRef.setInput('elementModel', createTextElement({ text: `<p>${img}</p>` }));
      fixture.detectChanges();
      const image: HTMLImageElement = fixture.nativeElement.querySelector('.text-container img');
      await image.decode();
      return image;
    };

    it('should shrink an image wider than the element to its width and keep the aspect ratio', async () => {
      const image = await renderImageInElementOf100px(`<img src="${createImageSource(400, 200)}">`);
      expect(image.getBoundingClientRect().width).toBe(100);
      expect(image.getBoundingClientRect().height).toBe(50);
    });

    it('should leave an image narrower than the element at its own size', async () => {
      const image = await renderImageInElementOf100px(`<img src="${createImageSource(60, 30)}">`);
      expect(image.getBoundingClientRect().width).toBe(60);
      expect(image.getBoundingClientRect().height).toBe(30);
    });

    it('should shrink a floating image so that it fits into the element together with its margin', async () => {
      const image = await renderImageInElementOf100px(
        `<img src="${createImageSource(400, 200)}" style="float: right; margin-left: 10px;">`
      );
      const container: HTMLElement = fixture.nativeElement.querySelector('.text-container');
      expect(image.getBoundingClientRect().width).toBe(90);
      expect(image.getBoundingClientRect().left - 10).toBe(container.getBoundingClientRect().left);
    });
  });

  describe('startsWithText', () => {
    it('should say yes for a text that begins with a line of text', () => {
      expect(TextComponent.startsWithText(createTextElement({ text: '<p>Text</p>' }))).toBe(true);
    });

    it('should say no for a text that begins with a picture', () => {
      expect(TextComponent.startsWithText(createTextElement({ text: '<img src="picture.png"><p>Text</p>' })))
        .toBe(false);
    });

    it('should say no while the marking bar stands above the text', () => {
      expect(TextComponent.startsWithText(createTextElement({ highlightableYellow: true }))).toBe(false);
      expect(TextComponent.startsWithText(createTextElement({ highlightableTurquoise: true }))).toBe(false);
      expect(TextComponent.startsWithText(createTextElement({ highlightableOrange: true }))).toBe(false);
    });
  });
});
