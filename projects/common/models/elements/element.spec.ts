import { ElementFactory } from 'common/utils/element-factory';
import { AbstractIDService } from 'common/models/id-interfaces';
import { UIElementProperties, UIElementType } from 'common/models/ui-element-interfaces';
import { UIElement } from 'common/models/elements/element';
import { ELEMENT_DEFAULTS, GROUP_SECTIONS } from 'common/models/elements/element-registry';
import { PropertyGroupGenerators } from 'common/models/elements/property-group-interfaces';
import { IDError } from 'common/classes/id-error';

describe('UIElement setProperty alias validation', () => {
  let element: UIElement;

  const idServiceStub: AbstractIDService = {
    getAndRegisterNewID: () => 'text_1',
    register: () => {},
    unregister: () => {},
    isAliasAvailable: () => true,
    changeAlias: () => {}
  };

  beforeEach(() => {
    element = ElementFactory.createElement({
      type: 'text',
      id: 'text_1',
      alias: 'text_1'
    } as unknown as UIElementProperties);
    element.idService = idServiceStub;
  });

  it('should accept aliases with letters, digits, underscore and dash', () => {
    element.setProperty('alias', 'var_1-neu');
    expect(element.alias).toBe('var_1-neu');
  });

  it('should reject aliases with umlauts', () => {
    expect(() => element.setProperty('alias', 'März')).toThrowError(/invalidCharacters/);
    expect(() => element.setProperty('alias', 'Lösung1')).toThrowError(/invalidCharacters/);
  });

  it('should reject aliases with trailing whitespace', () => {
    expect(() => element.setProperty('alias', 'weiter ')).toThrowError(/space/);
  });

  /* The registry compares regardless of letter case, so it has to know which name is the element's own:
     otherwise `text_1` could not become `Text_1` (#1129). */
  it('should ask for availability leaving out the alias the element holds', () => {
    const isAliasAvailable = vi.fn(() => true);
    element.idService = { ...idServiceStub, isAliasAvailable };

    element.setProperty('alias', 'Text_1');

    expect(isAliasAvailable).toHaveBeenCalledWith('Text_1', 'text_1');
    expect(element.alias).toBe('Text_1');
  });

  it('should reject an alias the registry does not consider free', () => {
    element.idService = { ...idServiceStub, isAliasAvailable: () => false };

    expect(() => element.setProperty('alias', 'Wert')).toThrowError(/taken/);
    expect(element.alias).toBe('text_1');
  });

  /* The editor shows the reason translated, so the error names its key (#1523). */
  it('should name the translation key of the reason it refuses an alias for', () => {
    const keyOf = (alias: string): string | undefined => {
      try {
        element.setProperty('alias', alias);
      } catch (error) {
        return (error as IDError).translationKey;
      }
      return undefined;
    };

    expect(keyOf('März')).toBe('idContainsInvalidCharacters');
    expect(keyOf('weiter ')).toBe('idContainsSpace');
    element.idService = { ...idServiceStub, isAliasAvailable: () => false };
    expect(keyOf('Wert')).toBe('idTaken');
  });

  /* The Verona contract sets no maximum length, therefore neither does Aspect (#1129). */
  it('should accept aliases longer than 20 characters', () => {
    const longAlias = 'a'.repeat(21);
    element.setProperty('alias', longAlias);
    expect(element.alias).toBe(longAlias);
  });
});

/* Which styling keys an element ends up with is decided by the group its class builds, and by nothing
   else (#1187). Before, ModelNormalizer rebuilt the group from four hand-kept lists and the
   constructors deferred to the result -- so frame, audio and video, whose declared styling has no font
   member at all, carried six of them, and the panel offered sliders that render nothing. */
describe('the styling group an element keeps', () => {
  const FONT_KEYS = ['bold', 'italic', 'underline', 'fontColor', 'fontSize'];

  /* Realistic payloads for the compound types; a bare `{ type }` never reaches their children. */
  const stylingOf = (type: UIElementType, styling?: Record<string, unknown>): Record<string, unknown> => {
    const blueprint: Record<string, unknown> = { type, id: `${type}_1`, alias: `${type}_1` };
    if (type === 'likert') blueprint.rows = [];
    if (styling) blueprint.styling = styling;
    return (ElementFactory.createElement(blueprint as unknown as UIElementProperties)
      .styling ?? {}) as Record<string, unknown>;
  };

  it('should give frame, audio and video no font styling', () => {
    (['frame', 'audio', 'video'] as UIElementType[]).forEach(type => {
      expect(Object.keys(stylingOf(type)).filter(key => FONT_KEYS.includes(key))).toEqual([]);
    });
  });

  /* The elements that declare no styling at all, because not one of their templates reads one. The
     first six had the basic group until #1226 -- from the base class, not from any declaration of
     their own -- and the inspector offered six controls for it that rendered nothing. In the shipped
     master they had no group either: there the base field was optional and unset. Tetfolio joined
     with an empty group from the start (its iframe document brings its own styles). */
  it('should give the elements that declare no styling an empty group', () => {
    (['image', 'geometry', 'trigger', 'hotspot-image', 'marking-panel', 'likert-row',
      'tetfolio'] as UIElementType[])
      .forEach(type => {
        expect(stylingOf(type)).toEqual({});
        expect(stylingOf(type, { backgroundColor: 'red', fontSize: 40 })).toEqual({});
      });
  });

  /* The widgets apply exactly two styling values -- the colours of the button that opens them. They
     declared eleven until #1230, so the inspector offered eight controls that did nothing; the borders
     in the periodic table come from its stylesheet, not from the model. */
  it('should give the two widgets only the two colours they render', () => {
    (['widget-molecule-editor', 'widget-periodic-table'] as UIElementType[]).forEach(type => {
      expect(Object.keys(stylingOf(type)).sort()).toEqual(['backgroundColor', 'fontColor']);
    });
  });

  /* The narrowings below are held by a name rather than only by the editor baseline: the generic
     sweeps further down compare a group against itself and stay green if a declaration comes back. */
  it('should give spell-correct no line height', () => {
    expect(stylingOf('spell-correct').lineHeight).toBeUndefined();
  });

  it('should give radio-group-images no background colour', () => {
    expect(Object.keys(stylingOf('radio-group-images')).sort())
      .toEqual(['bold', 'fontColor', 'fontSize', 'italic', 'underline']);
  });

  /* The cloze component never applied one; a stored value is dropped on the next load (#1882). */
  it('should give a cloze no background colour, also when a stored one is loaded', () => {
    expect(Object.keys(stylingOf('cloze', { backgroundColor: 'rgb(255, 0, 0)' })).sort())
      .toEqual(['bold', 'fontColor', 'fontSize', 'italic', 'lineHeight', 'underline']);
  });

  /* Same realistic payloads as `stylingOf`: a bare `{ type }` never reaches a compound's children. */
  const elementOf = (type: UIElementType, extra: Record<string, unknown> = {}): Record<string, unknown> => {
    const blueprint = {
      type, id: `${type}_1`, alias: `${type}_1`, ...extra
    };
    return ElementFactory.createElement(blueprint as unknown as UIElementProperties) as
      unknown as Record<string, unknown>;
  };

  /* `label` comes from the InputElement base class, so an element that does not render one has to
     drop it -- and by deleting rather than blanking, or the panel's merge brings the field back for a
     mixed selection (#1233). */
  it('should leave no label on the elements that render none', () => {
    (['hotspot-image', 'likert-row', 'text-field-simple', 'toggle-button', 'drop-list'] as UIElementType[])
      .forEach(type => {
        expect(Object.prototype.hasOwnProperty.call(elementOf(type), 'label')).toBe(false);
      });
  });

  /* The row's own first column ratio had no reader: both grids are built from the TABLE's value, which
     the likert template hands down as an input. The table keeps its own (#1234). */
  it('should leave no first column ratio on a likert row', () => {
    expect(Object.prototype.hasOwnProperty.call(elementOf('likert-row'), 'firstColumnSizeRatio'))
      .toBe(false);
    expect(elementOf('likert', { rows: [] }).firstColumnSizeRatio)
      .toBe(ELEMENT_DEFAULTS.likert.firstColumnSizeRatio);
  });

  it('should keep the border group of a frame and the background of a video', () => {
    expect(Object.keys(stylingOf('frame')).sort())
      .toEqual(['backgroundColor', 'borderColor', 'borderRadius', 'borderStyle', 'borderWidth']);
    expect(stylingOf('video')).toEqual({ backgroundColor: ELEMENT_DEFAULTS.video.styling.backgroundColor });
  });

  it('should still give a text element its font styling', () => {
    expect(Object.keys(stylingOf('text'))).toEqual(expect.arrayContaining(FONT_KEYS));
  });

  it('should give the border group to the element types that declare it, and to no others', () => {
    expect(stylingOf('button').borderWidth).toBeDefined();
    expect(stylingOf('table').borderWidth).toBeDefined();
    expect(stylingOf('text').borderWidth).toBeUndefined();
    expect(stylingOf('likert').borderWidth).toBeUndefined();
  });

  /* The VALUES of the extra styling defaults, which no type checks. Radio's is the cautionary one:
     the 100 that #1177 wrote into the table was the `undefined || 100` the model had been falling
     back to, not a value anyone had picked - a radio group rendered 135 up to the 2.12 release, and
     does again since #1235. The spell-correct entry #1177 added at the same time is gone again --
     that element renders no line height at all (#1232). */
  it('should lift the extra styling defaults of an element into its group', () => {
    expect(stylingOf('radio').lineHeight).toBe(135);
    expect(stylingOf('cloze').lineHeight).toBe(180);
    expect(stylingOf('toggle-button').selectionColor).toBe('#c9e0e0');
    expect(stylingOf('drop-list').itemBackgroundColor).toBe('#c9e0e0');
    expect(stylingOf('math-table').helperRowColor).toBe('transparent');
  });

  /* The other half of the contract: a key the element declares survives a load with its stored value,
     which is what the catalogue in ModelNormalizer was for (#1177, #1185). */
  it('should keep stored values for the keys an element declares', () => {
    expect(stylingOf('likert', { lineColoring: false, lineHeight: 200 }))
      .toEqual(expect.objectContaining({ lineColoring: false, lineHeight: 200 }));
    expect(stylingOf('toggle-button', { selectionColor: '#123456' }).selectionColor).toBe('#123456');
    expect(stylingOf('text', { lineHeight: 210 }).lineHeight).toBe(210);
  });

  /* The three cases above name three of the 25 merge sites, and a class that forgets its merge loses
     every stored styling value it has -- silently, exactly the failure class the four lists in
     ModelNormalizer produced. So this sweep asks the question of every key of every type: store a
     value that differs from the element's own and see whether it survives. It also covers element
     classes that do not exist yet (#1187 review). */
  it('should keep a stored value for every key of every element group', () => {
    const differing = (value: unknown): unknown => {
      if (typeof value === 'boolean') return !value;
      if (typeof value === 'number') return value + 7;
      if (typeof value === 'string') return `${value}-stored`;
      return value;
    };

    const lost = (Object.keys(ELEMENT_DEFAULTS) as UIElementType[]).flatMap(type => {
      const stored = Object.fromEntries(
        Object.entries(stylingOf(type)).map(([key, value]) => [key, differing(value)])
      );
      const merged = stylingOf(type, stored);
      return Object.keys(stored).filter(key => merged[key] !== stored[key]).map(key => `${type}.${key}`);
    });

    expect(lost).toEqual([]);
  });

  /* A sweep rather than three cases: storing every styling key there is must widen no element's group.
     This is the direction the type machinery structurally cannot see -- it checks that declared keys
     survive, not that undeclared ones stay out (#1187). Two of the keys below are retired rather than
     unknown: `font` was a styling property until #1182, and stored units still carry it. */
  it('should widen no element group, whatever a stored unit carries', () => {
    const everyStylingKey = {
      backgroundColor: 'red',
      fontColor: 'blue',
      font: 'Arial',
      fontSize: 99,
      bold: true,
      italic: true,
      underline: true,
      borderWidth: 9,
      borderColor: 'green',
      borderStyle: 'dotted',
      borderRadius: 9,
      lineHeight: 199,
      itemBackgroundColor: 'pink',
      lineColoring: true,
      lineColoringColor: 'grey',
      firstLineColoring: true,
      firstLineColoringColor: 'grey',
      selectionColor: 'grey',
      helperRowColor: 'grey',
      keyTheModelNeverKnew: 'x'
    };
    const widened = (Object.keys(ELEMENT_DEFAULTS) as UIElementType[])
      .filter(type => Object.keys(stylingOf(type, everyStylingKey)).length !== Object.keys(stylingOf(type)).length);

    expect(widened).toEqual([]);
  });
});

/* The same rule for the fourth group: which elements have a `player` group is decided by their class,
   and a stored group reaches only the ones that declare it. Until #1241 the base class copied any
   stored group onto any element, and ModelNormalizer built one for images -- which showed the media
   options button in the inspector, where it did nothing. */
describe('the player group an element keeps', () => {
  /* A complete group, as a stored unit carries it -- the guard in PlayerElement demands every member,
     so a partial literal would send audio down its fallback branch instead. */
  const STORED_PLAYER = PropertyGroupGenerators.generatePlayerProps({ minRuns: 3, defaultVolume: 0.5 });

  const playerOf = (type: UIElementType): unknown => {
    const blueprint: Record<string, unknown> = {
      type, id: `${type}_1`, alias: `${type}_1`, player: { ...STORED_PLAYER }
    };
    if (type === 'likert') blueprint.rows = [];
    return (ElementFactory.createElement(blueprint as unknown as UIElementProperties) as UIElement).player;
  };

  it('should hand a stored player group to exactly the element types that declare one', () => {
    const withGroup = (Object.keys(ELEMENT_DEFAULTS) as UIElementType[])
      .filter(type => playerOf(type) !== undefined);

    expect(withGroup.sort()).toEqual(['audio', 'video']);
  });

  it('should keep the stored values for an element that declares the group', () => {
    expect(playerOf('audio')).toMatchObject({ minRuns: 3, defaultVolume: 0.5 });
  });
});

/* The groups have their sweeps above; this is the same question for the element's own properties.
   Each constructor takes them over one line at a time, and a line that is missing, or that asks
   `if (element.x)` instead of `!== undefined`, loses a stored value on every load -- silently, the
   failure class of #1139. Reading the 31 classes is the only other way to know, so the sweep asks every
   type for every key its default element carries -- read off the built element rather than off
   ELEMENT_DEFAULTS, whose entries are partial: a field the class initializes itself, such as
   `isRelevantForPresentationComplete`, is asked as well, and so is one a new class adds (#1309).

   Keys with a primitive value only. Arrays and objects become models or groups rather than copies and
   are not asked here. */
describe('the own properties an element keeps', () => {
  const allTypes = Object.keys(ELEMENT_DEFAULTS) as UIElementType[];
  const NOT_STORED_VALUES = ['id', 'alias', 'type', 'idService', ...GROUP_SECTIONS];

  /* Built through the factory, as a unit is loaded: the normalizer fills what the blueprint leaves out,
     so the stored values are the only thing that differs from a default element. */
  const build = (type: UIElementType, stored: Record<string, unknown> = {}): Record<string, unknown> => {
    const blueprint: Record<string, unknown> = {
      type, id: `${type}_1`, alias: `${type}_1`, ...stored
    };
    if (type === 'likert') blueprint.rows = [];
    return ElementFactory.createElement(blueprint as unknown as UIElementProperties) as
      unknown as Record<string, unknown>;
  };

  const primitiveDefaultsOf = (type: UIElementType): [string, unknown][] => Object.entries(build(type))
    .filter(([key, value]) => !NOT_STORED_VALUES.includes(key) &&
      value !== undefined && (value === null || typeof value !== 'object'));

  /* Falsy wherever the type of the default allows it, because that is what a truthiness check drops --
     and only where it differs from the default, since a dropped `false` that equals the default is no
     loss. Every key that may be null has null as its default, so 0 and '' stand in for the falsy values
     such a key can hold besides it: a page-navigation button stores `actionParam: 0`. */
  const differingFrom = (fallback: unknown): unknown[] => {
    if (typeof fallback === 'boolean') return [!fallback];
    if (typeof fallback === 'number') return [fallback === 0 ? 7 : 0];
    if (typeof fallback === 'string') return [fallback === '' ? 'stored' : ''];
    if (fallback === null) return ['stored', 0, ''];
    return [];
  };

  /* The two truthiness checks there are, on purpose: neither '' nor null is a value of
     'fill' | 'outline', so falling back to the default is the better answer to such a unit. The sweep
     cannot know a union's members, and these are the only keys where that matters. */
  const FALLS_BACK_ON_PURPOSE = [['text-field', 'appearance'], ['text-area', 'appearance']] as const;

  it('should keep a stored value that differs from the default, for every own property of every type', () => {
    const lost = allTypes.flatMap(type => primitiveDefaultsOf(type)
      .filter(([key]) => !FALLS_BACK_ON_PURPOSE.some(([t, k]) => t === type && k === key))
      .flatMap(([key, fallback]) => differingFrom(fallback)
        .filter(stored => build(type, { [key]: stored })[key] !== stored)
        .map(stored => `${type}.${key} = ${JSON.stringify(stored)}`)));

    // A sweep over nothing is green as well: the keys of a class, of its base and of UIElement.
    expect(primitiveDefaultsOf('text-area').map(([key]) => key))
      .toEqual(expect.arrayContaining(['showWordCount', 'required', 'isRelevantForPresentationComplete']));
    expect(lost).toEqual([]);
  });

  /* Held rather than only skipped, or the exemption would outlive the reason for it. */
  it('should fall back to the default for an appearance that is no value of its type', () => {
    FALLS_BACK_ON_PURPOSE.forEach(([type, key]) => {
      expect(build(type, { [key]: '' })[key]).toBe(build(type)[key]);
    });
  });
});
