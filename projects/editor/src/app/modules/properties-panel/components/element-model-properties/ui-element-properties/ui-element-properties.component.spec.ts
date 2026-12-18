// eslint-disable-next-line max-classes-per-file
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  Component, EventEmitter, Input, Output, SimpleChange,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { UIElement } from 'common/models/elements/element';
import { MathFieldElement } from 'common/models/elements/math-field';
import { UIElementType, UIElementValue } from 'common/models/ui-element-interfaces';
import {
  PanelSection
} from 'editor/src/app/modules/properties-panel/models/panel-sections';
import { createSpyObj, SpyObj } from 'common/utils/vitest-spy-object';
import {
  MergedCheckboxComponent
} from 'editor/src/app/modules/properties-panel/components/merged-checkbox/merged-checkbox.component';
import { ElementService } from 'editor/src/app/services/element.service';
import { SelectionService } from 'editor/src/app/services/selection.service';
import { By } from '@angular/platform-browser';
import { UnitService } from 'editor/src/app/services/unit.service';
import { BehaviorSubject } from 'rxjs';
import { VariableInfo } from '@iqbspecs/variable-info/variable-info.interface';
import { VariableInfoFinding } from 'editor/src/app/models/variable-info-finding';
import { AliasIssuesPipe } from 'editor/src/app/modules/properties-panel/pipes/alias-issues.pipe';
import { AliasRefusalPipe } from 'editor/src/app/modules/properties-panel/pipes/alias-refusal.pipe';
import { IDService } from 'editor/src/app/services/id.service';
import {
  CombinedProperties
} from 'editor/src/app/modules/properties-panel/components/element-properties-panel/element-properties-panel.component';
import {
  BUTTON_ACTIONS, TRIGGER_ACTIONS
} from '../action-properties/action-properties.component';
import {
  UIElementPropertiesComponent
} from './ui-element-properties.component';

@Component({
  selector: 'aspect-input-element-properties',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockInputElementPropertiesComponent {
  @Input() combinedProperties!: CombinedProperties;
  @Output() updateModel = new EventEmitter<{ property: string; value: UIElementValue }>();
}

@Component({
  selector: 'aspect-standard-dimension-properties',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockStandardDimensionPropertiesComponent {
  @Input() combinedProperties!: CombinedProperties;
  @Input() divergingProperties: ReadonlySet<string> | undefined;
  @Input() show!: Record<PanelSection, boolean>;
}

@Component({
  selector: 'aspect-cloze-properties', standalone: false, changeDetection: ChangeDetectionStrategy.Eager, template: ''
})
class MockClozePropertiesComponent {
  @Input() combinedProperties!: CombinedProperties;
}

@Component({
  selector: 'aspect-media-source-properties',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockMediaSourcePropertiesComponent {
  @Input() combinedProperties!: CombinedProperties;
  @Output() updateModel = new EventEmitter<{ property: string; value: UIElementValue }>();
}

@Component({
  selector: 'aspect-preset-value-properties',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockPresetValuePropertiesComponent {
  @Input() combinedProperties!: CombinedProperties;
  @Input() divergingProperties: ReadonlySet<string> | undefined;
  @Output() updateModel = new EventEmitter<{ property: string; value: UIElementValue }>();
}

@Component({
  selector: 'aspect-options-field-set', standalone: false, changeDetection: ChangeDetectionStrategy.Eager, template: ''
})
class MockOptionsFieldSetComponent {
  @Input() combinedProperties!: CombinedProperties;
  @Output() updateModel = new EventEmitter<{ property: string; value: UIElementValue }>();
}

@Component({
  selector: 'aspect-ele-specific-props', standalone: false, changeDetection: ChangeDetectionStrategy.Eager, template: ''
})
class MockEleSpecificPropsComponent {
  @Input() combinedProperties!: CombinedProperties;
  @Input() divergingProperties: ReadonlySet<string> | undefined;
  @Input() show!: Record<PanelSection, boolean>;
  @Output() updateModel = new EventEmitter<{ property: string; value: UIElementValue }>();
}

@Component({
  selector: 'aspect-select-properties', standalone: false, changeDetection: ChangeDetectionStrategy.Eager, template: ''
})
class MockSelectPropertiesComponent {
  @Input() combinedProperties!: CombinedProperties;
  @Input() divergingProperties: ReadonlySet<string> | undefined;
  @Output() updateModel = new EventEmitter<{ property: string; value: UIElementValue }>();
}

@Component({
  selector: 'aspect-text-field-element-properties',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockTextFieldElementPropertiesComponent {
  @Input() combinedProperties!: CombinedProperties;
  @Output() updateModel = new EventEmitter<{ property: string; value: UIElementValue }>();
}

@Component({
  selector: 'aspect-input-assistance-properties',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockInputAssistancePropertiesComponent {
  @Input() combinedProperties!: CombinedProperties;
  @Output() updateModel = new EventEmitter<{ property: string; value: UIElementValue }>();
}

@Component({
  selector: 'aspect-image-properties', standalone: false, changeDetection: ChangeDetectionStrategy.Eager, template: ''
})
class MockImagePropertiesComponent {
  @Input() combinedProperties!: CombinedProperties;
  @Output() updateModel = new EventEmitter<{ property: string; value: UIElementValue }>();
}

@Component({
  selector: 'aspect-action-properties', standalone: false, changeDetection: ChangeDetectionStrategy.Eager, template: ''
})
class MockActionPropertiesComponent {
  @Input() combinedProperties!: CombinedProperties;
  @Input() actions!: readonly string[];
  @Output() updateModel = new EventEmitter<{ property: string; value: UIElementValue }>();
}

@Component({
  selector: 'aspect-sticky-header-properties',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockStickyHeaderPropertiesComponent {
  @Input() combinedProperties!: CombinedProperties;
  @Output() updateModel = new EventEmitter<{ property: string; value: UIElementValue }>();
}

@Component({
  selector: 'aspect-first-column-ratio-properties',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockFirstColumnRatioPropertiesComponent {
  @Input() combinedProperties!: CombinedProperties;
  @Output() updateModel = new EventEmitter<{ property: string; value: UIElementValue }>();
}

@Component({
  selector: 'aspect-math-keyboard-properties',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockMathKeyboardPropertiesComponent {
  @Input() combinedProperties!: CombinedProperties;
  @Output() updateModel = new EventEmitter<{ property: string; value: UIElementValue }>();
}

@Component({
  selector: 'aspect-multi-line-text-properties',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockMultiLineTextPropertiesComponent {
  @Input() combinedProperties!: CombinedProperties;
  @Output() updateModel = new EventEmitter<{ property: string; value: UIElementValue }>();
}

@Component({
  selector: 'aspect-checkbox-properties',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockCheckboxPropertiesComponent {
  @Input() combinedProperties!: CombinedProperties;
  @Output() updateModel = new EventEmitter<{ property: string; value: UIElementValue }>();
}

describe('UIElementPropertiesComponent', () => {
  let component: UIElementPropertiesComponent;
  let fixture: ComponentFixture<UIElementPropertiesComponent>;
  let elementService: SpyObj<ElementService>;
  let emitted: { property: string; value: unknown }[];
  let unitServiceMock: { expertMode: boolean, variableInfoFindings: BehaviorSubject<VariableInfoFinding[]> };

  const selectedElement = { type: 'button', id: 'btn1', alias: 'Btn1' } as unknown as UIElement;

  /**
   * Sets the selection and recomputes the section map (#1137). Angular calls `ngOnChanges` only for
   * template-bound inputs, so a spec that assigns them on the instance has to say so itself.
   */
  const select = (...types: UIElementType[]): void => {
    const previous = component.selectedElements;
    fixture.componentRef.setInput('selectedElements', types.map(type => ({ type } as UIElement)));
    component.ngOnChanges({ selectedElements: new SimpleChange(previous, component.selectedElements, false) });
  };

  beforeEach(async () => {
    unitServiceMock = { expertMode: false, variableInfoFindings: new BehaviorSubject<VariableInfoFinding[]>([]) };
    elementService = createSpyObj<ElementService>(
      ['updateElementsDimensionsProperty', 'showDefaultEditDialog']
    );
    const selectionServiceMock = {
      getSelectedElements: () => [selectedElement]
    } as unknown as SelectionService;

    await TestBed.configureTestingModule({
      declarations: [UIElementPropertiesComponent,
        MockInputElementPropertiesComponent,
        MockPresetValuePropertiesComponent,
        MockOptionsFieldSetComponent,
        MockEleSpecificPropsComponent,
        MockSelectPropertiesComponent,
        MockTextFieldElementPropertiesComponent,
        MockInputAssistancePropertiesComponent,
        MockImagePropertiesComponent,
        MockActionPropertiesComponent,
        MockStickyHeaderPropertiesComponent,
        MockFirstColumnRatioPropertiesComponent,
        MockMathKeyboardPropertiesComponent,
        MockMultiLineTextPropertiesComponent,
        MockCheckboxPropertiesComponent,
        MockMediaSourcePropertiesComponent,
        MockClozePropertiesComponent,
        MockStandardDimensionPropertiesComponent,
        MergedCheckboxComponent,
        AliasIssuesPipe,
        AliasRefusalPipe
      ],
      imports: [
        CommonModule,
        FormsModule,
        MatButtonModule,
        MatButtonToggleModule,
        MatCheckboxModule,
        MatDividerModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatSelectModule,
        MatTooltipModule,
        TranslateModule.forRoot()
      ],
      providers: [
        { provide: UnitService, useValue: unitServiceMock as unknown as UnitService },
        { provide: ElementService, useValue: elementService },
        { provide: SelectionService, useValue: selectionServiceMock },
        { provide: IDService, useValue: { isAliasAvailable: () => true } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(UIElementPropertiesComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('combinedProperties', { type: 'button', alias: 'Btn1' });
    fixture.componentRef.setInput('selectedElements', [selectedElement]);
    component.ngOnChanges({ selectedElements: new SimpleChange(undefined, component.selectedElements, true) });
    emitted = [];
    component.updateModel.subscribe(update => emitted.push(update));
    fixture.detectChanges();
  });

  /* The field checks only what is typed. A name stored that way stood in it unremarked while the validation area
     listed it (#1129). */
  describe('the alias field', () => {
    const hint = (): HTMLElement | null => fixture.nativeElement.querySelector('.alias-issue-hint');

    it('should say nothing while the alias is fine', () => {
      expect(hint()).toBeNull();
    });

    it('should say why a stored alias breaks the contract', () => {
      unitServiceMock.variableInfoFindings.next([{
        origin: {
          info: { id: 'btn1', alias: 'Btn1' } as VariableInfo,
          location: {
            pageIndex: 0, sectionIndex: 0, element: selectedElement, navigationElement: selectedElement
          },
          property: 'alias'
        },
        issues: [{
          index: 0, part: 'alias', value: 'Btn1', code: 'DUPLICATE_ALIAS'
        }],
        holdsBackList: true
      }]);
      fixture.detectChanges();

      expect(hint()?.textContent).toContain('variableInfoFindings.code.DUPLICATE_ALIAS');
    });

    /* The element refuses a name and keeps its own; the field keeps the typed text and now says why, beside the
       message that fades after three seconds (#1523). */
    describe('for a typed name', () => {
      const type = (value: string): void => {
        const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
        input.value = value;
        input.dispatchEvent(new Event('input'));
        fixture.detectChanges();
      };

      it('should hand the name on to the element', () => {
        type('neu');

        expect(emitted).toEqual([{ property: 'alias', value: 'neu' }]);
      });

      it('should say why the element refused it', () => {
        type('Btn 2');

        expect(fixture.nativeElement.querySelector('.alias-refusal-hint').textContent).toContain('idContainsSpace');
      });

      it('should say nothing once the element took the name', () => {
        type('neu');
        fixture.componentRef.setInput('combinedProperties', { ...component.combinedProperties, alias: 'neu' });
        fixture.detectChanges();

        expect(hint()).toBeNull();
      });

      it('should forget what was typed for another element', () => {
        type('Btn 2');
        select('button');
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.alias-refusal-hint')).toBeNull();
      });

      /* Renamed through "ID ändern" in the element overview: the selection stays, the field shows the new name. */
      it('should forget what was typed once the element was renamed elsewhere', () => {
        type('Btn 2');
        fixture.componentRef.setInput('combinedProperties', { ...component.combinedProperties, alias: 'umbenannt' });
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.alias-refusal-hint')).toBeNull();
      });

      it('should speak of the typed name rather than the stored one while it differs', () => {
        unitServiceMock.variableInfoFindings.next([{
          origin: {
            info: { id: 'btn1', alias: 'Btn1' } as VariableInfo,
            location: {
              pageIndex: 0, sectionIndex: 0, element: selectedElement, navigationElement: selectedElement
            },
            property: 'alias'
          },
          issues: [{
            index: 0, part: 'alias', value: 'Btn1', code: 'DUPLICATE_ALIAS'
          }],
          holdsBackList: true
        }]);
        type('März');

        expect(fixture.nativeElement.querySelectorAll('.alias-issue-hint').length).toBe(1);
        expect(hint()?.textContent).toContain('idContainsInvalidCharacters');
      });
    });
  });

  /* #1147: the button and the trigger have different action vocabularies, and a mixed selection
     merges `type` to null - the ternary would then offer the trigger's actions and write one of them
     to the button. The characterization net cannot cover this: its multi-selection cases always use
     two elements of the same type, so `type` never merges to null there. */
  describe('the action control', () => {
    const actionPanel = () => fixture.debugElement.query(By.directive(MockActionPropertiesComponent));

    beforeEach(() => {
      unitServiceMock.expertMode = true;
    });

    it('should offer the button vocabulary for a button', () => {
      fixture.componentRef.setInput('combinedProperties', { type: 'button', action: null });
      select('button');
      fixture.detectChanges();

      expect(actionPanel().componentInstance.actions).toEqual(BUTTON_ACTIONS);
    });

    it('should offer the trigger vocabulary for a trigger', () => {
      fixture.componentRef.setInput('combinedProperties', { type: 'trigger', action: null });
      select('trigger');
      fixture.detectChanges();

      expect(actionPanel().componentInstance.actions).toEqual(TRIGGER_ACTIONS);
    });

    it('should offer nothing when the selection mixes the two types', () => {
      // Both types have the action section, so the map still offers it - it is the `type != null`
      // guard that has to hide the control here.
      fixture.componentRef.setInput('combinedProperties', { type: null, action: null });
      select('button', 'trigger');
      fixture.detectChanges();

      expect(actionPanel()).toBeNull();
    });
  });

  /* A single-line math field is one line high, and offers no rows (#1703). */
  describe('the rows and height of a multi-line text', () => {
    const offered = (): boolean => fixture.debugElement
      .query(By.directive(MockMultiLineTextPropertiesComponent)) !== null;
    const selectElements = (...elements: Partial<MathFieldElement>[]): void => {
      fixture.componentRef.setInput('selectedElements', elements as unknown as UIElement[]);
      component.ngOnChanges({ selectedElements: new SimpleChange(undefined, component.selectedElements, false) });
      fixture.detectChanges();
    };

    it('should be offered for a multi-line math field', () => {
      selectElements({ type: 'math-field', multiline: true });
      expect(offered()).toBe(true);
    });

    it('should not be offered for a single-line math field', () => {
      selectElements({ type: 'math-field', multiline: false });
      expect(offered()).toBe(false);
    });

    it('should follow "Mehrzeilig" as it is switched', () => {
      const mathField: Partial<MathFieldElement> = { type: 'math-field', multiline: false };
      selectElements(mathField);
      mathField.multiline = true;
      const previous = component.combinedProperties;
      fixture.componentRef.setInput('combinedProperties', { ...previous });
      component.ngOnChanges({ combinedProperties: new SimpleChange(previous, component.combinedProperties, false) });
      fixture.detectChanges();
      expect(offered()).toBe(true);
    });

    // The text area has no `multiline`, which the merge of the two therefore leaves out.
    it('should not be offered for a text area selected with a single-line math field', () => {
      selectElements({ type: 'text-area' }, { type: 'math-field', multiline: false });
      expect(offered()).toBe(false);
    });
  });

  it('should emit the alias when the id field is edited', () => {
    const aliasInput = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(aliasInput.value).toBe('Btn1');

    aliasInput.value = 'newAlias';
    aliasInput.dispatchEvent(new Event('input'));

    expect(emitted).toEqual([{ property: 'alias', value: 'newAlias' }]);
  });
});
