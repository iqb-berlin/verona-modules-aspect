import { fakeAsync, tick } from '@angular/core/testing';
import { Mock } from 'vitest';
import { createSpyObj } from 'common/utils/vitest-spy-object';
import { Subject } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { StateVariable } from 'common/models/state-variable';
import { VersionManager } from 'common/services/version-manager';
import { AppComponent } from './app.component';
import { IDService } from './services/id.service';
import { DialogService } from './services/dialog.service';
import { SelectionService } from './services/selection.service';
import { UnitService } from './services/unit.service';
import { LoadErrorService } from './services/load-error.service';
import { StartCommand, VeronaAPIService } from './services/verona-api.service';

describe('AppComponent startCommand loading', () => {
  let startCommand$: Subject<StartCommand>;
  let unitService: UnitService;
  let veronaApiServiceMock: Pick<VeronaAPIService, 'startCommand' | 'sendReady' | 'sendChanged'>;
  let translateServiceMock: Pick<TranslateService, 'addLangs' | 'setDefaultLang' | 'instant'>;

  beforeEach(() => {
    startCommand$ = new Subject<StartCommand>();

    const selectionService = new SelectionService();
    const idService = new IDService();
    const dialogServiceSpy = createSpyObj<DialogService>([
      'showUnitDefErrorDialog',
      'showDeleteConfirmDialog'
    ]);

    veronaApiServiceMock = {
      startCommand: startCommand$,
      sendReady: vi.fn(),
      sendChanged: vi.fn()
    };

    translateServiceMock = {
      addLangs: vi.fn(),
      setDefaultLang: vi.fn(),
      instant: vi.fn().mockImplementation(key => key)
    };

    unitService = new UnitService(
      selectionService,
      veronaApiServiceMock as VeronaAPIService,
      dialogServiceSpy,
      idService,
      translateServiceMock as TranslateService,
      new LoadErrorService()
    );
  });

  it('loads a single non-likert startCommand', fakeAsync(() => {
    const appComponent = new AppComponent(
      unitService,
      translateServiceMock as TranslateService,
      veronaApiServiceMock as VeronaAPIService
    );

    appComponent.ngOnInit();

    startCommand$.next(createStartCommand('first', 'Checkbox A'));
    tick();

    if ((veronaApiServiceMock.sendReady as Mock).mock.calls.length !== 1) {
      throw new Error('Expected sendReady to be called once');
    }
    if (unitService.unit.getAllElements('checkbox').length !== 1) {
      throw new Error('Expected exactly one checkbox element after the first StartCommand');
    }
    if (unitService.unit.stateVariables[0].id !== 'first') {
      throw new Error('Expected the first StartCommand unit to stay loaded');
    }
    expect(1).toBe(1);
  }));

  it('loads only the latest unit when two different startCommands arrive back-to-back', fakeAsync(() => {
    vi.spyOn(Date, 'now').mockReturnValue(1710000000000);

    const appComponent = new AppComponent(
      unitService,
      translateServiceMock as TranslateService,
      veronaApiServiceMock as VeronaAPIService
    );

    appComponent.ngOnInit();

    startCommand$.next(createLikertStartCommand('first', 'Likert A'));
    startCommand$.next(createStartCommand('second', 'Checkbox B'));

    expect(() => tick()).not.toThrow();
    expect(unitService.unit.stateVariables[0].id).toBe('second');
    expect(unitService.unit.getAllElements('checkbox').length).toBe(1);
    expect((veronaApiServiceMock.sendReady as Mock).mock.calls.length).toBe(1);
  }));

  it('loads only the latest unit when two checkbox startCommands arrive back-to-back', fakeAsync(() => {
    vi.spyOn(Date, 'now').mockReturnValue(1710000000001);

    const appComponent = new AppComponent(
      unitService,
      translateServiceMock as TranslateService,
      veronaApiServiceMock as VeronaAPIService
    );

    appComponent.ngOnInit();

    startCommand$.next(createStartCommand('first-checkbox', 'Checkbox First'));
    startCommand$.next(createStartCommand('second-checkbox', 'Checkbox Second'));

    expect(() => tick()).not.toThrow();
    expect(unitService.unit.stateVariables[0].id).toBe('second-checkbox');
    expect(unitService.unit.getAllElements('checkbox').length).toBe(1);
    expect((veronaApiServiceMock.sendReady as Mock).mock.calls.length).toBe(1);
  }));

  it('ignores startCommands after the component was destroyed', fakeAsync(() => {
    const appComponent = new AppComponent(
      unitService,
      translateServiceMock as TranslateService,
      veronaApiServiceMock as VeronaAPIService
    );

    appComponent.ngOnInit();
    const loadUnitDefinition = vi.spyOn(unitService, 'loadUnitDefinition');
    appComponent.ngOnDestroy();

    startCommand$.next(createStartCommand('after-destroy', 'Checkbox C'));
    tick();

    expect(loadUnitDefinition).not.toHaveBeenCalled();
  }));

  /* Editor API 5.0 writes the role in capitals, the hosts of older APIs and the e2e helpers in small letters
     (#1623). */
  it.each(['DEVELOPER', 'developer'])('takes expert mode away from the role %s', role => {
    const appComponent = new AppComponent(
      unitService,
      translateServiceMock as TranslateService,
      veronaApiServiceMock as VeronaAPIService
    );
    appComponent.ngOnInit();

    startCommand$.next({
      ...createStartCommand('role', 'Checkbox'),
      editorConfig: { directDownloadUrl: 'assets', role }
    } as StartCommand);

    expect(unitService.expertMode).toBe(false);
    expect(unitService.allowExpertMode).toBe(false);
  });

  /* A refused unit leaves the old one and its selection in place, so nothing else has the panel drawn again. */
  it('has the properties panel refreshed without expert mode when the unit is refused (#1903)', () => {
    const appComponent = new AppComponent(
      unitService,
      translateServiceMock as TranslateService,
      veronaApiServiceMock as VeronaAPIService
    );
    appComponent.ngOnInit();
    const loadedUnit = unitService.unit;
    const shownExpertModes: boolean[] = [];
    unitService.elementPropertyUpdated.subscribe(() => shownExpertModes.push(unitService.expertMode));

    startCommand$.next({
      ...createStartCommand('refused', 'Checkbox'),
      unitDefinition: JSON.stringify({ ...createCheckboxUnitBlueprint('refused', 'Checkbox'), version: '99.0.0' }),
      editorConfig: { directDownloadUrl: 'assets', role: 'DEVELOPER' }
    } as StartCommand);

    expect(unitService.unit).toBe(loadedUnit);
    expect(shownExpertModes).toEqual([false]);
  });

  it('leaves expert mode to any other role', () => {
    const appComponent = new AppComponent(
      unitService,
      translateServiceMock as TranslateService,
      veronaApiServiceMock as VeronaAPIService
    );
    appComponent.ngOnInit();

    startCommand$.next({
      ...createStartCommand('role', 'Checkbox'),
      editorConfig: { directDownloadUrl: 'assets', role: 'MAINTAINER' }
    } as StartCommand);

    expect(unitService.expertMode).toBe(true);
    expect(unitService.allowExpertMode).toBe(true);
  });
});

function createStartCommand(marker: string, label: string): StartCommand {
  return {
    type: 'voeStartCommand',
    sessionId: `session-${marker}`,
    unitDefinition: JSON.stringify(createCheckboxUnitBlueprint(marker, label)),
    unitDefinitionType: 'aspect-unit-definition',
    editorConfig: {
      directDownloadUrl: 'assets',
      role: 'maintainer'
    }
  } as StartCommand;
}

function createLikertStartCommand(marker: string, label: string): StartCommand {
  return {
    type: 'voeStartCommand',
    sessionId: `session-${marker}`,
    unitDefinition: JSON.stringify(createLikertUnitBlueprint(marker, label)),
    unitDefinitionType: 'aspect-unit-definition',
    editorConfig: {
      directDownloadUrl: 'assets',
      role: 'maintainer'
    }
  } as StartCommand;
}

function createCheckboxUnitBlueprint(marker: string, label: string) {
  return {
    type: 'aspect-unit-definition',
    version: VersionManager.getCurrentVersion(),
    stateVariables: [new StateVariable(marker, marker, marker)],
    pages: [
      {
        sections: [
          {
            elements: [
              {
                type: 'checkbox',
                label,
                imgSrc: null,
                value: false,
                crossOutChecked: false,
                position: {
                  xPosition: null,
                  yPosition: null,
                  gridColumn: null,
                  gridColumnRange: null,
                  gridRow: null,
                  gridRowRange: null,
                  marginLeft: { value: 0, unit: 'px' },
                  marginRight: { value: 0, unit: 'px' },
                  marginTop: { value: 0, unit: 'px' },
                  marginBottom: { value: 0, unit: 'px' },
                  zIndex: 0
                },
                dimensions: {
                  width: null,
                  height: null,
                  isWidthFixed: false,
                  isHeightFixed: false,
                  minWidth: null,
                  maxWidth: null,
                  minHeight: null,
                  maxHeight: null
                },
                styling: {
                  backgroundColor: '#ffffff',
                  borderColor: '#000000',
                  borderWidth: 0,
                  borderStyle: 'solid',
                  fontColor: '#000000',
                  font: 'Arial',
                  fontSize: 12,
                  bold: false,
                  italic: false,
                  underline: false
                },
                isRelevantForPresentationComplete: true,
                readOnly: false,
                required: false,
                requiredWarnMessage: 'Eingabe erforderlich'
              }
            ],
            height: 400,
            backgroundColor: '#ffffff',
            dynamicPositioning: true,
            autoColumnSize: true,
            autoRowSize: true,
            gridColumnSizes: [{ value: 1, unit: 'fr' }],
            gridRowSizes: [{ value: 1, unit: 'fr' }],
            visibilityDelay: 0,
            animatedVisibility: false,
            enableReHide: false,
            logicalConnectiveOfRules: 'disjunction',
            visibilityRules: [],
            ignoreNumbering: false
          }
        ],
        hasMaxWidth: true,
        maxWidth: 750,
        margin: 30,
        backgroundColor: '#ffffff',
        alwaysVisible: false,
        alwaysVisiblePagePosition: 'left',
        alwaysVisibleAspectRatio: 50
      }
    ],
    enableSectionNumbering: false,
    sectionNumberingPosition: 'left',
    showUnitNavNext: false
  };
}

function createLikertUnitBlueprint(marker: string, label: string) {
  return {
    type: 'aspect-unit-definition',
    version: VersionManager.getCurrentVersion(),
    stateVariables: [new StateVariable(marker, marker, marker)],
    pages: [
      {
        sections: [
          {
            elements: [
              {
                type: 'likert',
                options: [
                  {
                    text: 'A', imgSrc: null, imgFileName: '', imgPosition: 'above'
                  },
                  {
                    text: 'B', imgSrc: null, imgFileName: '', imgPosition: 'above'
                  }
                ],
                rows: [
                  {
                    type: 'likert-row',
                    rowLabel: {
                      text: label, imgSrc: null, imgFileName: '', imgPosition: 'above'
                    },
                    columnCount: 2,
                    verticalButtonAlignment: 'center'
                  },
                  {
                    type: 'likert-row',
                    rowLabel: {
                      text: `${label}-2`, imgSrc: null, imgFileName: '', imgPosition: 'above'
                    },
                    columnCount: 2,
                    verticalButtonAlignment: 'center'
                  }
                ],
                label: 'Question',
                label2: '',
                stickyHeader: true,
                firstColumnSizeRatio: 3
              }
            ],
            height: 400,
            backgroundColor: '#ffffff',
            dynamicPositioning: true,
            autoColumnSize: true,
            autoRowSize: true,
            gridColumnSizes: [{ value: 1, unit: 'fr' }],
            gridRowSizes: [{ value: 1, unit: 'fr' }],
            visibilityDelay: 0,
            animatedVisibility: false,
            enableReHide: false,
            logicalConnectiveOfRules: 'disjunction',
            visibilityRules: [],
            ignoreNumbering: false
          }
        ],
        hasMaxWidth: true,
        maxWidth: 750,
        margin: 30,
        backgroundColor: '#ffffff',
        alwaysVisible: false,
        alwaysVisiblePagePosition: 'left',
        alwaysVisibleAspectRatio: 50
      }
    ],
    enableSectionNumbering: false,
    sectionNumberingPosition: 'left',
    showUnitNavNext: false
  };
}
