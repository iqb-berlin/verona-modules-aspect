import { VariableValue } from '@iqbspecs/variable-info/variable-info.interface';
import { DropListElement, DropListProperties } from 'common/models/elements/drop-list';
import { DragNDropValueObject } from 'common/models/label-interfaces';

describe('DropListElement', () => {
  const item = (listID: string, alias: string): DragNDropValueObject => ({
    text: alias,
    imgSrc: null,
    imgFileName: '',
    imgPosition: 'above',
    id: alias,
    alias,
    originListID: listID,
    originListIndex: 0,
    audioSrc: null,
    audioFileName: ''
  });

  const list = (id: string, aliases: string[], properties: Partial<DropListProperties> = {}): DropListElement => (
    new DropListElement({
      type: 'drop-list', id, alias: id, value: aliases.map(alias => item(id, alias)), ...properties
    } as DropListProperties));

  const values = (dropList: DropListElement, dropLists: DropListElement[]): string[] => dropList
    .getVariableInfos(dropLists)[0].values.map((value: VariableValue) => value.value as string);

  /* A list nothing can be dragged into still holds its own items, or those that are left of them. */
  it('should name its own items as values of a list nothing is dragged into (#1925)', () => {
    const start = list('start', ['a', 'b'], { connectedTo: ['target'] });
    const target = list('target', []);

    expect(values(start, [start, target])).toEqual(['a', 'b']);
  });

  it('should name the items that reach a list through another one (#1925)', () => {
    const first = list('first', ['a'], { connectedTo: ['middle'] });
    const middle = list('middle', ['b'], { connectedTo: ['last'] });
    const last = list('last', [], { connectedTo: ['first'] });

    expect(values(last, [first, middle, last]).sort()).toEqual(['a', 'b']);
  });

  it('should pass no item through a list that takes back only its own', () => {
    const first = list('first', ['a'], { connectedTo: ['copies'] });
    const copies = list('copies', ['b'], { connectedTo: ['last'], copyOnDrop: true });
    const placeholders = list('placeholders', ['c'], { connectedTo: ['last'], permanentPlaceholders: true });
    const last = list('last', []);
    const dropLists = [first, copies, placeholders, last];

    expect(values(last, dropLists).sort()).toEqual(['b', 'c']);
    expect(values(copies, dropLists)).toEqual(['b']);
  });
});
