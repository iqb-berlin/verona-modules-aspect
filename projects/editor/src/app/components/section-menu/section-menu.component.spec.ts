import {
  Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { Clipboard } from '@angular/cdk/clipboard';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { Subject, of } from 'rxjs';
import { LikertElement } from 'common/models/elements/likert';
import {
  LikertRowElement
} from 'common/models/elements/likert-row';
import { TextElement } from 'common/models/elements/text';
import { CheckboxElement } from 'common/models/elements/checkbox';
import { ButtonElement } from 'common/models/elements/button';
import { UIElement } from 'common/models/elements/element';
import { Measurement, PositionedUIElement } from 'common/models/ui-element-interfaces';
import { createSpyObj, SpyObj } from 'common/utils/vitest-spy-object';
import {
  NumberFieldBadInputDirective
} from 'editor/modules/editor-shared/directives/number-field-bad-input.directive';
import { NumberFieldDirective } from 'editor/modules/editor-shared/directives/number-field.directive';
import {
  NumberFieldWholeNumberDirective
} from 'editor/modules/editor-shared/directives/number-field-whole-number.directive';
import { MoveSectionUpAllowedPipe } from 'editor/src/app/pipes/move-section-up-allowed.pipe';
import { SectionMenuComponent } from 'editor/src/app/components/section-menu/section-menu.component';
import { EditorPage } from 'editor/src/app/models/editor-page';
import { EditorSection } from 'editor/src/app/models/editor-section';
import { DialogService } from 'editor/src/app/services/dialog.service';
import { IDService } from 'editor/src/app/services/id.service';
import { MessageService } from 'editor/src/app/services/message.service';
import { SectionService } from 'editor/src/app/services/section.service';
import { SelectionService } from 'editor/src/app/services/selection.service';
import { UnitService } from 'editor/src/app/services/unit.service';

@Component({
  selector: 'aspect-size-input-panel', standalone: false, changeDetection: ChangeDetectionStrategy.Eager, template: ''
})
class MockSizeInputPanelComponent {
  @Input() min: number | null = null;
  @Input() label!: string;
  @Input() value!: number;
  @Input() unit!: string;
  @Input() allowedUnits!: string[];
  @Output() valueUpdated = new EventEmitter<Measurement>();
}

/* Only the component logic is covered here. The template consists almost entirely of
   Angular Material menus whose content is rendered lazily on menu open; driving those
   overlays would test Material, not this component. */
describe('SectionMenuComponent', () => {
  let component: SectionMenuComponent;
  let fixture: ComponentFixture<SectionMenuComponent>;
  let sectionService: SpyObj<SectionService>;
  let dialogService: SpyObj<DialogService>;
  let messageService: SpyObj<MessageService>;
  let clipboard: SpyObj<Clipboard>;
  let selectionService: SelectionService;
  let unitServiceMock: UnitService;
  let pages: EditorPage[];

  beforeEach(async () => {
    pages = [new EditorPage()];
    sectionService = createSpyObj<SectionService>([
      'updateSectionProperty', 'deleteSection', 'moveSection', 'transferSection',
      'duplicateSection', 'insertSection', 'replaceSection'
    ]);
    dialogService = createSpyObj<DialogService>(['showSectionInsertDialog', 'showVisibilityRulesDialog']);
    messageService = createSpyObj<MessageService>(['showSuccess', 'showWarning']);
    clipboard = createSpyObj<Clipboard>(['copy']);
    selectionService = new SelectionService();
    unitServiceMock = {
      unitChanged: new Subject<void>(),
      expertMode: true,
      savedSectionCode: undefined,
      unit: {
        pages,
        stateVariables: [],
        getAllElements: () => []
      }
    } as unknown as UnitService;

    await TestBed.configureTestingModule({
      declarations: [
        SectionMenuComponent, MockSizeInputPanelComponent, MoveSectionUpAllowedPipe,
        NumberFieldDirective, NumberFieldBadInputDirective, NumberFieldWholeNumberDirective
      ],
      imports: [
        CommonModule,
        FormsModule,
        MatButtonModule,
        MatCheckboxModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatListModule,
        MatMenuModule,
        MatTooltipModule,
        TranslateModule.forRoot()
      ],
      providers: [
        { provide: UnitService, useValue: unitServiceMock },
        { provide: SectionService, useValue: sectionService },
        { provide: SelectionService, useValue: selectionService },
        { provide: DialogService, useValue: dialogService },
        { provide: MessageService, useValue: messageService },
        { provide: IDService, useValue: new IDService() },
        { provide: Clipboard, useValue: clipboard }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SectionMenuComponent);
    component = fixture.componentInstance;
    component.section = pages[0].sections[0];
    component.sectionIndex = 0;
    component.lastSectionIndex = 0;
    component.pageIndex = 0;
    fixture.detectChanges();
  });

  it('should delegate property changes to the section service', () => {
    component.updateModel('backgroundColor', '#000000');

    expect(sectionService.updateSectionProperty)
      .toHaveBeenCalledWith(component.section, 'backgroundColor', '#000000');
  });

  it('should toggle the numbering exception', () => {
    component.ignoreNumbering();

    expect(sectionService.updateSectionProperty)
      .toHaveBeenCalledWith(component.section, 'ignoreNumbering', true);
  });

  it('should delete the section on the selected page', () => {
    selectionService.selectedPageIndex = 3;

    component.deleteSection();

    expect(sectionService.deleteSection).toHaveBeenCalledWith(3, 0);
  });

  it('should grow and shrink the size array with a default of one fraction', () => {
    component.section.gridRowSizes = [{ value: 2, unit: 'px' }];

    component.modifySizeArray('gridRowSizes', 3);

    expect(sectionService.updateSectionProperty).toHaveBeenCalledWith(
      component.section,
      'gridRowSizes',
      [{ value: 2, unit: 'px' }, { value: 1, unit: 'fr' }, { value: 1, unit: 'fr' }]
    );

    component.modifySizeArray('gridRowSizes', 1);

    expect(sectionService.updateSectionProperty)
      .toHaveBeenCalledWith(component.section, 'gridRowSizes', [{ value: 2, unit: 'px' }]);
  });

  /* The four number boxes live in the layout menu, so these open it and go through the boxes: what
     was wrong was the wiring, not the array logic above. They passed `$event.target.value` on - a
     string into `height`, which is declared `number` - and `|| 0` turned an emptied box into a 0,
     which for the counts cut the size array to nothing (#1164). */
  describe('the layout number boxes', () => {
    /* The menu renders into an overlay, outside the fixture. In template order: section height,
       then the row count, then the column count - the second height box belongs to the other
       branch of `dynamicPositioning` and is not rendered at the same time. */
    const boxes = (): HTMLInputElement[] => Array.from(
      document.querySelectorAll('.layoutMenu input[type="number"]') as NodeListOf<HTMLInputElement>
    );

    const edit = async (box: HTMLInputElement, value: string): Promise<void> => {
      box.value = value;
      box.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      box.dispatchEvent(new Event('blur'));
      fixture.detectChanges();
      await fixture.whenStable();
    };

    beforeEach(async () => {
      component.section.dynamicPositioning = true;
      component.section.autoRowSize = false;
      component.section.autoColumnSize = false;
      component.section.height = 400;
      component.section.gridRowSizes = [{ value: 1, unit: 'fr' }, { value: 1, unit: 'fr' }];
      component.section.gridColumnSizes = [{ value: 1, unit: 'fr' }];
      fixture.detectChanges();
      // The second of the two menus in this component: the element list is the first.
      const layoutMenuButton = Array.from(
        fixture.nativeElement.querySelectorAll('[aria-haspopup="menu"]') as NodeListOf<HTMLButtonElement>
      )[1];
      layoutMenuButton.click();
      fixture.detectChanges();
      await fixture.whenStable();
    });

    it('should write an edited height as a number', async () => {
      await edit(boxes()[0], '300');

      expect(sectionService.updateSectionProperty)
        .toHaveBeenCalledWith(component.section, 'height', 300);
    });

    it('should refuse an emptied height', async () => {
      await edit(boxes()[0], '');

      expect(sectionService.updateSectionProperty).not.toHaveBeenCalled();
      expect(messageService.showWarning).toHaveBeenCalledTimes(1);
      expect(boxes()[0].value).toBe('400');
    });

    /* The one that lost data: an emptied count wrote 0, and the whole size array went with it. */
    it('should refuse an emptied row count rather than drop every row', async () => {
      await edit(boxes()[1], '');

      expect(sectionService.updateSectionProperty).not.toHaveBeenCalled();
      expect(messageService.showWarning).toHaveBeenCalledTimes(1);
      expect(boxes()[1].value).toBe('2');
    });

    /* And a typed 0, which the box took before and which leaves a grid with no tracks at all. */
    it('should refuse a row count of zero', async () => {
      await edit(boxes()[1], '0');

      expect(sectionService.updateSectionProperty).not.toHaveBeenCalled();
      expect(boxes()[1].value).toBe('2');
    });

    /* Raising the count to a fraction asked for `Array(0.5)` more tracks, which throws: the error prompt came up, and
       the box went on showing a count that was never applied (#1967). */
    it('should refuse a fractional row count', async () => {
      await edit(boxes()[1], '2.5');

      expect(sectionService.updateSectionProperty).not.toHaveBeenCalled();
      expect(messageService.showWarning).toHaveBeenCalledTimes(1);
      expect(boxes()[1].value).toBe('2');
    });

    /* Beside the warning that fades, the box says why under itself, in the menu's overlay as well (#1523). */
    it('should say at the box why a row count of zero was refused', async () => {
      await edit(boxes()[1], '0');
      fixture.detectChanges();

      expect(boxes()[1].closest('mat-form-field')?.querySelector('mat-error')?.textContent)
        .toContain('numberFieldRefused.min');
    });

    /* The shared panel takes its floor from the call site: a grid track shorter than nothing is not
       a length, while the margins that use the same panel do want negative values (#1164). */
    it('should give the track size panels a floor of zero', () => {
      const panels = fixture.debugElement.queryAll(By.directive(MockSizeInputPanelComponent));

      expect(panels.length).toBeGreaterThan(0);
      panels.forEach(panel => {
        expect((panel.componentInstance as MockSizeInputPanelComponent).min).toBe(0);
      });
    });

    /* And over Enter, where the refusal was skipped: it was answered for on `blur` only, so a count
       typed and deleted again was still pending when Enter applied it - a 3 typed into a two-row
       section and cleared again added a row (#1169). */
    it('should refuse a row count that was typed and then deleted again before Enter', async () => {
      const box = boxes()[1];
      box.value = '3';
      box.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      box.value = '';
      box.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      fixture.detectChanges();
      await fixture.whenStable();

      expect(sectionService.updateSectionProperty).not.toHaveBeenCalled();
      expect(messageService.showWarning).toHaveBeenCalledTimes(1);
      expect(boxes()[1].value).toBe('2');
    });

    it('should take a valid row count', async () => {
      await edit(boxes()[1], '3');

      expect(sectionService.updateSectionProperty).toHaveBeenCalledWith(
        component.section, 'gridRowSizes',
        [{ value: 1, unit: 'fr' }, { value: 1, unit: 'fr' }, { value: 1, unit: 'fr' }]
      );
    });
  });

  it('should replace a single grid size', () => {
    component.section.gridColumnSizes = [{ value: 1, unit: 'fr' }, { value: 1, unit: 'fr' }];

    component.changeGridSize('gridColumnSizes', 1, { value: 200, unit: 'px' });

    expect(sectionService.updateSectionProperty).toHaveBeenCalledWith(
      component.section,
      'gridColumnSizes',
      [{ value: 1, unit: 'fr' }, { value: 200, unit: 'px' }]
    );
  });

  it('should move the section inside the page and transfer it beyond the page bounds', () => {
    component.sectionIndex = 1;
    component.lastSectionIndex = 2;

    component.moveSection('up');
    expect(sectionService.moveSection).toHaveBeenCalledWith(component.section, 'up');

    component.sectionIndex = 2;
    component.moveSection('down');
    expect(sectionService.transferSection).toHaveBeenCalledWith(0, 2, 'down');
  });

  describe('move up button', () => {
    const hasMoveUpButton = (): boolean => Array
      .from(fixture.nativeElement.querySelectorAll('mat-icon') as NodeListOf<HTMLElement>)
      .some(icon => icon.textContent?.trim() === 'north');

    it('should offer moving the first section of a page onto a regular page before it', () => {
      pages.unshift(new EditorPage());
      fixture.componentRef.setInput('pageIndex', 1);
      fixture.detectChanges();

      expect(hasMoveUpButton()).toBe(true);
    });

    /* The section would stand beside every page, and as the last section there it would offer no way back
       down (#1634). */
    it('should not offer moving the first section of a page onto a permanently visible page', () => {
      const alwaysVisiblePage = new EditorPage();
      alwaysVisiblePage.alwaysVisible = true;
      pages.unshift(alwaysVisiblePage);
      fixture.componentRef.setInput('pageIndex', 1);
      fixture.detectChanges();

      expect(hasMoveUpButton()).toBe(false);
    });
  });

  it('should copy the section to the clipboard and remember it in the unit service', () => {
    component.copySection();

    expect(clipboard.copy).toHaveBeenCalled();
    expect(messageService.showSuccess).toHaveBeenCalledWith('Abschnitt in Zwischenablage kopiert');
    expect(unitServiceMock.savedSectionCode).toBe(JSON.stringify(component.section));
  });

  /* Real models, not object literals: a likert row carries the position group of its base class,
     so a literal without one describes a child that only a cloze has (#1078). */
  const createLikertElement = (): LikertElement => {
    const likert = new LikertElement({ type: 'likert', id: 'likert_1', alias: 'likert_1' });
    likert.rows = [
      new LikertRowElement({ type: 'likert-row', id: 'likert-row_1', alias: 'likert-row_1' }),
      new LikertRowElement({ type: 'likert-row', id: 'likert-row_2', alias: 'likert-row_2' })
    ];
    return likert;
  };

  it('should mark the children of a compound element in the element list', () => {
    const likert = createLikertElement();
    const text = new TextElement({ type: 'text', id: 'text_1', alias: 'text_1' });
    component.section.elements = [likert, text] as unknown as PositionedUIElement[];

    component.updateElementList();

    expect(component.sectionElements).toEqual([
      { element: likert, isCompoundChild: false },
      { element: likert.rows[0], isCompoundChild: true },
      { element: likert.rows[1], isCompoundChild: true },
      { element: text, isCompoundChild: false }
    ]);
  });

  it('should announce clicks and hovers of the section elements only', () => {
    const hovered: string[] = [];
    const selected: string[] = [];
    let hoverEndCount = 0;
    component.elementHovered.subscribe(id => hovered.push(id));
    component.elementSelected.subscribe(id => selected.push(id));
    component.elementHoverEnd.subscribe(() => {
      hoverEndCount += 1;
    });
    const likert = createLikertElement();

    component.onUnitListElHover({ element: likert, isCompoundChild: false });
    component.onUnitListElHover({ element: likert.rows[0], isCompoundChild: true });
    component.onUnitListElClick({ element: likert, isCompoundChild: false });
    component.onUnitListElClick({ element: likert.rows[0], isCompoundChild: true });

    expect(hovered).toEqual(['likert_1']);
    expect(selected).toEqual(['likert_1']);
    expect(hoverEndCount).toBe(1);
  });

  it('should insert the section returned by the insert dialog', () => {
    const newSection = new EditorSection();
    dialogService.showSectionInsertDialog.mockReturnValue(of({ newSection, replaceSection: false }));

    component.showSectionInsertDialog();

    expect(dialogService.showSectionInsertDialog).toHaveBeenCalledWith(true);
    expect(sectionService.insertSection).toHaveBeenCalled();
    expect(sectionService.replaceSection).not.toHaveBeenCalled();
  });

  it('should apply the visibility configuration returned by the dialog', () => {
    dialogService.showVisibilityRulesDialog.mockReturnValue(of({
      visibilityRules: [],
      logicalConnectiveOfRules: 'conjunction',
      visibilityDelay: 3,
      animatedVisibility: true,
      enableReHide: true
    }));

    component.showVisibilityRulesDialog();

    expect(sectionService.updateSectionProperty)
      .toHaveBeenCalledWith(component.section, 'visibilityDelay', 3);
    expect(sectionService.updateSectionProperty)
      .toHaveBeenCalledWith(component.section, 'logicalConnectiveOfRules', 'conjunction');
    expect(sectionService.updateSectionProperty)
      .toHaveBeenCalledWith(component.section, 'enableReHide', true);
  });

  it('should offer the elements with an answer, and keep one a rule of the section refers to (#1718)', () => {
    const elements: UIElement[] = [
      new CheckboxElement({ type: 'checkbox', id: 'checkbox_1', alias: 'Kontrollkästchen' }),
      new ButtonElement({ type: 'button', id: 'button_1', alias: 'Knopf 1' }),
      new ButtonElement({ type: 'button', id: 'button_2', alias: 'Knopf 2' })
    ];
    unitServiceMock.unit.getAllElements = () => elements;
    component.section.visibilityRules = [{ id: 'button_2', operator: '=', value: '' }];
    dialogService.showVisibilityRulesDialog.mockReturnValue(of(undefined));

    component.showVisibilityRulesDialog();

    expect(dialogService.showVisibilityRulesDialog.mock.calls[0][2]).toEqual([
      { id: 'checkbox_1', alias: 'Kontrollkästchen', type: 'checkbox' },
      { id: 'button_2', alias: 'Knopf 2', type: 'button' }
    ]);
  });

  it('should duplicate the section', () => {
    component.duplicateSection();

    expect(sectionService.duplicateSection).toHaveBeenCalledWith(0);
  });
});
