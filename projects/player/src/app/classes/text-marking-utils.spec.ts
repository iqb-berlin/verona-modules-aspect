import { TextComponent } from 'common/components/elements/text/text.component';
import { TextMarkingUtils } from './text-marking-utils';

describe('TextMarkingUtils', () => {
  it('should get an array with selections ', () => {
    const text =
      'Lorem <aspect-marked style="background-color: rgb(249, 248, 113);">ipsum</aspect-marked> dolor sit amet';
    const expectedArray = ['6-11-#f9f871'];
    expect(TextMarkingUtils.getMarkedTextIndices(text)).toEqual(expectedArray);
  });

  it('should mark a text with given selections ', () => {
    const text = 'Lorem ipsum dolor sit amet';
    const expectedText =
      'Lorem <aspect-marked style="background-color: rgb(249, 248, 113);">ipsum</aspect-marked> dolor sit amet';
    const markings = ['6-11-#f9f871'];
    expect(TextMarkingUtils.restoreMarkedTextIndices(markings, text)).toEqual(expectedText);
  });

  /* The text is written into the component from outside, so it has to be told to show it. */
  it('should have the text drawn again with the marked selection (#1903)', () => {
    const container = document.createElement('div');
    container.textContent = 'Lorem ipsum';
    document.body.appendChild(container);
    const textComponent = {
      textContainerRef: { nativeElement: container },
      elementModel: { id: 'text_1' },
      elementValueChanged: { emit: vi.fn() },
      markForCheck: vi.fn()
    };
    window.getSelection()?.setBaseAndExtent(container.firstChild as Node, 6, container.firstChild as Node, 11);

    TextMarkingUtils.applyMarkingDataToText('mark', '#f9f871', textComponent as unknown as TextComponent);

    expect(textComponent).toMatchObject({
      savedText: expect.stringMatching(/<aspect-marked.*>ipsum<\/aspect-marked>/)
    });
    expect(textComponent.markForCheck).toHaveBeenCalled();
    container.remove();
  });
});
