import { Injectable } from '@angular/core';
import { ResponseValueType } from '@iqbspecs/response/response.interface';
import {
  InputElement,
  UIElement
} from 'common/models/elements/element';
import { AudioElement } from 'common/models/elements/audio';
import { TextElement } from 'common/models/elements/text';
import { VideoElement } from 'common/models/elements/video';
import { ImageElement } from 'common/models/elements/image';
import { LikertRowElement } from 'common/models/elements/likert-row';
import { Hotspot, HotspotImageElement } from 'common/models/elements/hotspot-image';
import { DragNDropValueObject } from 'common/models/label-interfaces';
import { InputElementValue } from 'common/models/input-element-interfaces';
import { UIElementType } from 'common/models/ui-element-interfaces';
import { Markable } from 'player/src/app/models/markable.interface';
import { WidgetPeriodicTableElement } from 'common/models/elements/widget-periodic-table';
import { WidgetMoleculeEditorElement } from 'common/models/elements/widget-molecule-editor';
import { StoredHtml } from 'common/utils/stored-html';
import { TextMarkingUtils } from '../classes/text-marking-utils';

type MapElementType = UIElementType | 'geometry-variable';
/**
 * Translates between the two forms an answer has: the value an element component works with, and the
 * value that is stored and handed to the host. Both directions are one big `switch` over the element
 * type -- what differs is not the mechanism but what each type calls an answer.
 */
@Injectable({
  providedIn: 'root'
})
export class ElementModelElementCodeMappingService {
  dragNDropValueObjects: DragNDropValueObject[] = [];

  /** Gives every anchor an empty `class` attribute, so the string matches what the browser renders
      once the marking has added one. See `markingBase`. */
  static modifyAnchors(text: string): string {
    const regEx = /<aspect-anchor /g;
    return text.replace(regEx, '<aspect-anchor class="" ');
  }

  /**
   * The text a marking answer is measured against. Selection marks are stored as CHARACTER OFFSETS
   * taken from what the browser rendered (`TextMarkingUtils.applyMarkingDataToText` emits
   * `element.innerHTML`), and they are restored into the text this returns -- so the two have to be
   * the same string, character for character. `modifyAnchors` exists for exactly that reason, and
   * since #1105 the formulas do too: the display rebuilds them from their LaTeX, so a base that still
   * carried the stored markup would be up to 1600 characters longer per formula and every offset
   * behind it would land inside the markup. The same goes for the filter of #1805: the base is what
   * the display shows, which is why both take it from `StoredHtml.forDisplay`.
   */
  static markingBase(elementModel: TextElement): string {
    return ElementModelElementCodeMappingService
      .modifyAnchors(StoredHtml.forDisplay(elementModel.text));
  }

  /**
   * The value an input element starts with when nothing is stored: its preset. A single-choice preset past the
   * last option the element draws is none. Removing the preset option left one behind until #1923; the dropdown
   * could not be drawn with it, the other types chose nothing but reported it as an answer, which also satisfied
   * *Pflichtfeld* (#1956). It is none for the form control as much as for the element code registered beside it,
   * so that the element neither shows nor reports an answer, and a required one asks for it.
   */
  static presetOf(elementModel: UIElement): InputElementValue {
    const preset = (elementModel as InputElement).value;
    const optionCount = ElementModelElementCodeMappingService.drawnOptionCount(elementModel);
    if (optionCount !== null && typeof preset === 'number' && preset >= optionCount) return null;
    return preset;
  }

  /**
   * How many options a single-choice element draws, or `null` for any other type. A likert row holds no
   * options of its own: it draws one circle for each option of its table, counted in `columnCount`.
   */
  private static drawnOptionCount(elementModel: UIElement): number | null {
    switch (elementModel.type) {
      case 'dropdown':
      case 'radio':
      case 'radio-group-images':
      case 'toggle-button':
        return (elementModel as UIElement & { options: unknown[] }).options.length;
      case 'likert-row':
        return (elementModel as LikertRowElement).columnCount;
      default:
        return null;
    }
  }

  /**
   * The stored value as the element component needs it, which is also how an element gets its initial
   * state: most branches fall back to the element's own value when nothing is stored. Two do not --
   * `text-area-math` and `math-table` start from an empty list. The single-choice types fall back to
   * `presetOf` and treat a stored `null` like nothing stored, except the dropdown: it is the one a test
   * taker can clear, and a cleared choice, written as `null`, stays cleared when the unit is resumed
   * instead of bringing back the preset (#1922).
   *
   * A drop list is the case that needs the service rather than a static method: it stores only the
   * aliases of its items and gets the items themselves back from `dragNDropValueObjects`, which the
   * unit fills as it is built.
   */
  mapToElementModelValue(elementCodeValue: ResponseValueType | undefined, elementModel: UIElement): InputElementValue {
    switch (elementModel.type) {
      case 'text-area-math':
      case 'math-table':
        return (elementCodeValue !== undefined) ?
          JSON.parse(elementCodeValue as string) :
          [];
      case 'widget-periodic-table':
      case 'widget-molecule-editor':
        return (elementCodeValue !== undefined) ?
          elementCodeValue as string :
          (elementModel as WidgetPeriodicTableElement | WidgetMoleculeEditorElement).state;
      case 'tetfolio':
        return (elementCodeValue !== undefined) ? elementCodeValue as string : null;
      case 'drop-list':
        return (elementCodeValue !== undefined) ?
          (elementCodeValue as string[]).map(id => this.getDragNDropValueObjectByAlias(id)) as DragNDropValueObject[] :
          [...(elementModel as unknown as { value: DragNDropValueObject[] }).value];
      case 'hotspot-image':
        return (elementCodeValue !== undefined) ?
          (elementCodeValue as boolean[])
            .map((v, i) => ({ ...(elementModel as HotspotImageElement).value[i], value: v })) :
          (elementModel as HotspotImageElement).value;
      case 'text':
        return (elementCodeValue !== undefined && (elementModel as TextElement).markingMode === 'selection') ?
          TextMarkingUtils
            .restoreMarkedTextIndices(
              elementCodeValue as string[],
              ElementModelElementCodeMappingService.markingBase(elementModel as TextElement)) :
          ElementModelElementCodeMappingService.markingBase(elementModel as TextElement);
      case 'audio':
        return elementCodeValue !== undefined ?
          elementCodeValue as number :
          (elementModel as AudioElement).player.playbackTime;
      case 'video':
        return elementCodeValue !== undefined ?
          elementCodeValue as number :
          (elementModel as VideoElement).player.playbackTime;
      case 'image':
        return elementCodeValue !== undefined ?
          elementCodeValue as boolean :
          (elementModel as ImageElement).magnifierUsed;
      case 'dropdown':
        if (elementCodeValue === null) return null;
        return elementCodeValue !== undefined ?
          elementCodeValue as number - 1 : ElementModelElementCodeMappingService.presetOf(elementModel);
      case 'radio':
      case 'radio-group-images':
      case 'toggle-button':
      case 'likert-row':
        return elementCodeValue !== undefined && elementCodeValue !== null ?
          elementCodeValue as number - 1 : ElementModelElementCodeMappingService.presetOf(elementModel);
      default:
        return elementCodeValue !== undefined ?
          elementCodeValue as InputElementValue : (elementModel as InputElement).value;
    }
  }

  /**
   * The element's value in the form that is stored and coded. Two things worth knowing before reading a
   * stored answer:
   *
   * - The single-choice elements are stored **one-based**: what the component holds as index 0 is
   *   stored as 1, and `null` stays `null`. Coding works on the numbers a task author sees.
   * - A text element stores its markings, not its text, and in which form depends on `markingMode`:
   *   character offsets for free selection, markable indices for word and range marking. A text
   *   without a marking mode stores an empty list.
   */
  static mapToElementCodeValue(elementModelValue: InputElementValue,
                               elementType: MapElementType,
                               options?: Record<string, string>): ResponseValueType {
    switch (elementType) {
      case 'audio':
      case 'video':
        return elementModelValue as number;
      case 'geometry':
      case 'geometry-variable':
      case 'widget-periodic-table':
      case 'widget-molecule-editor':
      case 'tetfolio':
        return elementModelValue as string;
      case 'image':
        return elementModelValue as boolean;
      case 'text-area-math':
      case 'math-table':
        return JSON.stringify(elementModelValue);
      case 'drop-list':
        return (elementModelValue as DragNDropValueObject[]).map(object => object.alias);
      case 'hotspot-image':
        return (elementModelValue as Hotspot[]).map(hotspot => hotspot.value);
      case 'text':
        if (options && options.markingMode === 'selection') {
          return TextMarkingUtils.getMarkedTextIndices(elementModelValue as string);
        }
        if (options && (options.markingMode === 'word' || options.markingMode === 'range')) {
          return ElementModelElementCodeMappingService
            .getMarkedMarkablesInSelectionFormat(elementModelValue as Markable[]);
        }
        return [];
      case 'radio':
      case 'radio-group-images':
      case 'dropdown':
      case 'toggle-button':
      case 'likert-row':
        return elementModelValue !== null ? elementModelValue as number + 1 : null;
      default:
        return elementModelValue as ResponseValueType;
    }
  }

  private getDragNDropValueObjectByAlias(alias: string): DragNDropValueObject | undefined {
    return this.dragNDropValueObjects.find(dropListValue => dropListValue.alias === alias);
  }

  /**
   * The marked markables as `start-end-colour` entries, the same shape a free selection is stored in.
   * Neighbouring markables of one colour are joined into a single entry, so a marked passage is one
   * entry rather than one per word; unmarked markables are left out.
   */
  static getMarkedMarkablesInSelectionFormat(markables: Markable[]): string[] {
    return markables
      .filter((markable: Markable) => !!markable.color)
      .reduce((acc: [number, number, (string | null)][], markable: Markable) => {
        const [start, end, color] = [markable.id, markable.id, markable.color];
        const lastEntry = acc[acc.length - 1];
        if (lastEntry) {
          const [lastStart, lastEnd, lastColor] = lastEntry;
          if (lastColor === color && +lastEnd + 1 === +start) {
            acc[acc.length - 1] = [lastStart, end, color];
            return acc;
          }
        }
        acc.push([start, end, color]);
        return acc;
      }, [])
      .map(e => `${e[0]}-${e[1]}-${e[2]}`);
  }
}
