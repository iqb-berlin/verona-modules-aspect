import { MathfieldElement } from 'mathlive';
import { CompositionOverSelection } from './composition-over-selection';

/* MathLive builds its model when the field joins the page. The class is asked here as the field asks it, when
   a composition starts; the composition is then the one a browser sends for a dead key, to MathLive's own
   input element. That the field asks before MathLive is tested in `MathInputComponent`. */
describe('CompositionOverSelection (#1772)', () => {
  const LOG_WITH_BASE = '\\log_{\\placeholder{}}\\left(\\placeholder{}\\right)';
  let field: MathfieldElement;

  beforeEach(() => {
    field = new MathfieldElement();
    document.body.appendChild(field);
    field.focus();
  });

  // MathLive places the window of the composition on the next frame, which needs the field on the page
  afterEach(async () => {
    await new Promise(resolve => {
      requestAnimationFrame(resolve);
    });
    field.remove();
  });

  const compose = (data: string): void => {
    const sink = field.shadowRoot?.querySelector('[part=keyboard-sink]');
    ['compositionstart', 'compositionupdate', 'compositionend'].forEach(type => {
      sink?.dispatchEvent(new CompositionEvent(type, {
        data: type === 'compositionstart' ? '' : data, bubbles: true, composed: true
      }));
    });
  };

  const insert = (structure: string, ...characters: string[]): void => {
    field.insert(structure, { selectionMode: 'placeholder' });
    characters.forEach(character => field.insert(character));
  };

  // 0 is the start of the field, 1 the start of the first part, then one offset for each character
  const selectFirstPart = (characters: number): void => {
    field.selection = { ranges: [[1 + characters, 1]] };
  };

  /* MathLive took the whole structure with the selection: ^{}\left(8\right) was left of the log, nothing of
     the root, 4 of the fraction */
  it.each([
    ['all of a filled base of log', () => {
      field.setValue('\\log_{23}\\left(8\\right)');
      selectFirstPart(2);
    }, '^', '\\log_{^{}}\\left(8\\right)'],
    ['the box of a freshly inserted log', () => insert(LOG_WITH_BASE), 'é', '\\log_{é}\\left(\\placeholder{}\\right)'],
    ['the box of a root', () => insert('\\sqrt{\\placeholder{}}'), 'é', '\\sqrt{é}'],
    ['all of a filled root', () => {
      insert('\\sqrt{\\placeholder{}}', '2', '3');
      selectFirstPart(2);
    }, '^', '\\sqrt{^{}}'],
    ['the box of a numerator', () => insert('\\frac{\\placeholder{}}{4}'), 'é', '\\frac{é}{4}']
  ])('should keep the structure when a composition starts over %s', (_, setUp, character, expected) => {
    setUp();
    expect(CompositionOverSelection.emptySelectedPart(field)).toBe(true);
    compose(character);
    expect(field.getValue()).toBe(expected);
  });

  it('should leave the emptied part without its box until the composition ends', () => {
    field.setValue('\\log_{23}\\left(8\\right)');
    selectFirstPart(2);
    CompositionOverSelection.emptySelectedPart(field);
    expect(field.getValue()).toBe('\\log_{}\\left(8\\right)');
    expect(field.selectionIsCollapsed).toBe(true);
  });

  /* The emptying records no step of its own: undo goes back past the composed character to the selection.
     Inserted, not set: a value set clears what undo can go back to. */
  it('should let undo bring back the part as it was before the composition', () => {
    field.insert('\\log_{23}\\left(8\\right)');
    selectFirstPart(2);
    CompositionOverSelection.emptySelectedPart(field);
    compose('é');
    field.executeCommand('undo');
    expect(field.getValue()).toBe('\\log_{23}\\left(8\\right)');
  });

  // Part of a part, which MathLive deletes alone; the whole field, which is no part; nothing selected
  it.each([
    ['the end of a base', () => {
      field.setValue('\\log_{23}\\left(8\\right)');
      field.selection = { ranges: [[3, 2]] };
    }, '\\log_{2^{}}\\left(8\\right)'],
    ['the start of a base', () => {
      field.setValue('\\log_{23}\\left(8\\right)');
      field.selection = { ranges: [[2, 1]] };
    }, '\\log_{^{}3}\\left(8\\right)'],
    ['the whole field', () => {
      field.setValue('\\log_{23}\\left(8\\right)');
      field.executeCommand('selectAll');
    }, '^{}'],
    ['nothing', () => field.setValue('\\log_{23}\\left(8\\right)'), '\\log_{23}\\left(8\\right)^{}']
  ])('should leave a composition with %s selected to MathLive', (_, setUp, expected) => {
    setUp();
    expect(CompositionOverSelection.emptySelectedPart(field)).toBe(false);
    compose('^');
    expect(field.getValue()).toBe(expected);
  });

  // The lines of a multi-line field are the cells of the field itself, which MathLive does not widen
  it('should leave a whole line of a multi-line field to MathLive', () => {
    field.setValue('\\displaylines{ab\\\\cd}');
    field.selection = { ranges: [[0, 2]] };
    const value = field.getValue();
    expect(CompositionOverSelection.emptySelectedPart(field)).toBe(false);
    expect(field.getValue()).toBe(value);
  });

  it('should leave a read-only field as it is', () => {
    field.setValue('\\log_{23}\\left(8\\right)');
    field.readOnly = true;
    selectFirstPart(2);
    expect(CompositionOverSelection.emptySelectedPart(field)).toBe(false);
    expect(field.getValue()).toBe('\\log_{23}\\left(8\\right)');
  });

  // In text mode MathLive announced the emptying as text typed by the student, before the composition began
  it('should empty a part of text without announcing it', () => {
    field.setValue('\\sqrt{\\text{ab}}');
    // Behind the b, where the field goes into text mode, and from there to the start of the root's body
    field.position = 3;
    field.executeCommand('extendToGroupStart');
    expect(field.mode).toBe('text');
    const beforeInput = vi.fn();
    field.addEventListener('beforeinput', beforeInput);
    expect(CompositionOverSelection.emptySelectedPart(field)).toBe(true);
    expect(field.getValue()).toBe('\\sqrt{}');
    expect(beforeInput).not.toHaveBeenCalled();
  });
});
