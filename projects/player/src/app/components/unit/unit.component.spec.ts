/* eslint-disable max-classes-per-file */
import { Component, Input } from '@angular/core';
import {
  ComponentFixture, fakeAsync, TestBed, tick
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  MatDialog, MatDialogModule, MatDialogRef, MatDialogState
} from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { BehaviorSubject, Subject } from 'rxjs';
import {
  UnitDefErrorDialogComponent
} from 'common/components/unit-def-error-dialog/unit-def-error-dialog.component';
import { VersionManager } from 'common/services/version-manager';
import { SectionCounter } from 'common/utils/section-counter';
import { createSpyObj, SpyObj } from 'common/utils/vitest-spy-object';
import {
  NavigationTarget, VopPlayerConfigChangedNotification, VopStartCommand
} from 'player/modules/verona/models/verona';
import { VeronaPostService } from 'player/modules/verona/services/verona-post.service';
import { VeronaSubscriptionService } from 'player/modules/verona/services/verona-subscription.service';
import { AnchorService } from 'player/src/app/services/anchor.service';
import { MetaDataService } from 'player/src/app/services/meta-data.service';
import { NavigationService } from 'player/src/app/services/navigation.service';
import { StateVariableStateService } from 'player/src/app/services/state-variable-state.service';
import { UnitStateService } from 'player/src/app/services/unit-state.service';
import { AlwaysVisiblePagePipe } from 'player/src/app/pipes/always-visible-page.pipe';
import { ScrollPagesPipe } from 'common/pipes/scroll-pages.pipe';
import { Page } from 'common/models/page';
import { UnitComponent } from './unit.component';

/* The layouts stand in for the real ones: what is asked of the unit is which of them it draws, and with what. */
@Component({ selector: 'aspect-player-layout', template: '<ng-content></ng-content>', standalone: false })
class MockPlayerLayoutComponent {
  @Input() presentationProgressStatus!: BehaviorSubject<string>;
  @Input() isVisibleIndexPages!: unknown;
  @Input() currentPageIndex!: number;
}

@Component({ selector: 'aspect-pages-layout', template: '', standalone: false })
class MockPagesLayoutComponent {
  @Input() pages!: Page[];
  @Input() sectionNumbering!: unknown;
  @Input() alwaysVisiblePage!: Page | null;
  @Input() alwaysVisiblePagePosition!: string;
  @Input() scrollPages!: Page[];
  @Input() hasScrollPages!: boolean;
  @Input() scrollPageMode!: string;
  @Input() showUnitNavNext!: boolean;
  @Input() isPresentedPagesComplete!: boolean;
  isVisibleIndexPages = new BehaviorSubject([]);
  selectedIndex = 0;
}

@Component({ selector: 'aspect-print-layout', template: '', standalone: false })
class MockPrintLayoutComponent {
  @Input() pages!: Page[];
  @Input() sectionNumbering!: unknown;
  @Input() printMode!: string;
}

describe('UnitComponent', () => {
  let component: UnitComponent;
  let fixture: ComponentFixture<UnitComponent>;
  let vopStartCommand: Subject<VopStartCommand>;
  let vopPlayerConfigChangedNotification: Subject<VopPlayerConfigChangedNotification>;
  let veronaPostService: VeronaPostService;
  let metaDataService: MetaDataService;
  let navigationService: SpyObj<NavigationService> & {
    enabledNavigationTargets: BehaviorSubject<NavigationTarget[] | undefined>;
  };
  let unitStateService: SpyObj<UnitStateService>;
  let stateVariableStateService: SpyObj<StateVariableStateService>;
  let anchorService: SpyObj<AnchorService>;
  let dialog: MatDialog;

  const createUnitDefinition = (properties: Record<string, unknown> = {}): string => JSON.stringify({
    type: 'aspect-unit-definition',
    version: VersionManager.getCurrentVersion(),
    stateVariables: [],
    pages: [],
    enableSectionNumbering: false,
    sectionNumberingPosition: 'left',
    showUnitNavNext: false,
    ...properties
  });

  const sendStartCommand = (message: Partial<VopStartCommand>): void => {
    vopStartCommand.next({
      type: 'vopStartCommand',
      sessionId: 'session_1',
      unitDefinition: createUnitDefinition(),
      playerConfig: {},
      ...message
    } as VopStartCommand);
  };

  const startUnit = (message: Partial<VopStartCommand>): void => {
    sendStartCommand(message);
    tick();
  };

  beforeEach(async () => {
    vopStartCommand = new Subject<VopStartCommand>();
    vopPlayerConfigChangedNotification = new Subject<VopPlayerConfigChangedNotification>();
    navigationService = Object.assign(
      createSpyObj<NavigationService>(['setPage']),
      { enabledNavigationTargets: new BehaviorSubject<NavigationTarget[] | undefined>(undefined) }
    );
    unitStateService = createSpyObj<UnitStateService>(['setElementCodes']);
    stateVariableStateService = createSpyObj<StateVariableStateService>(['setElementCodes', 'registerElementCode']);
    anchorService = createSpyObj<AnchorService>(['reset']);
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await TestBed.configureTestingModule({
      declarations: [
        UnitComponent, MockPlayerLayoutComponent, MockPagesLayoutComponent, MockPrintLayoutComponent,
        AlwaysVisiblePagePipe, ScrollPagesPipe
      ],
      imports: [
        MatDialogModule,
        TranslateModule.forRoot()
      ],
      providers: [
        {
          provide: VeronaSubscriptionService,
          useValue: {
            vopStartCommand: vopStartCommand.asObservable(),
            vopPlayerConfigChangedNotification: vopPlayerConfigChangedNotification.asObservable()
          }
        },
        { provide: NavigationService, useValue: navigationService },
        { provide: UnitStateService, useValue: unitStateService },
        { provide: StateVariableStateService, useValue: stateVariableStateService },
        { provide: AnchorService, useValue: anchorService }
      ]
    }).compileComponents();

    veronaPostService = TestBed.inject(VeronaPostService);
    metaDataService = TestBed.inject(MetaDataService);
    dialog = TestBed.inject(MatDialog);
  });

  beforeEach(() => {
    SectionCounter.reset();
    fixture = TestBed.createComponent(UnitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should take over the pages of a started unit', fakeAsync(() => {
    startUnit({ unitDefinition: createUnitDefinition({ pages: [{ sections: [] }, { sections: [] }] }) });

    expect(component.pages.length).toBe(2);
  }));

  it('should take over the player config of a started unit', fakeAsync(() => {
    startUnit({ playerConfig: { pagingMode: 'BUTTONS', enabledNavigationTargets: ['NEXT'] } });

    expect(component.playerConfig.pagingMode).toBe('BUTTONS');
    expect(navigationService.enabledNavigationTargets.value).toEqual(['NEXT']);
  }));

  it('should take over the session id of a started unit', fakeAsync(() => {
    startUnit({ sessionId: 'session_42' });

    expect(veronaPostService.sessionID).toBe('session_42');
  }));

  it('should take over the download url as resource url', fakeAsync(() => {
    startUnit({ playerConfig: { directDownloadUrl: 'https://example.org/resources' } });

    expect(metaDataService.resourceURL).toBe('https://example.org/resources');
  }));

  it('should take over the section numbering of a started unit', fakeAsync(() => {
    startUnit({
      unitDefinition: createUnitDefinition({
        enableSectionNumbering: true, sectionNumberingPosition: 'above'
      })
    });

    expect(component.sectionNumbering).toEqual({
      enableSectionNumbering: true, sectionNumberingPosition: 'above'
    });
  }));

  it('should take over the unit navigation setting of a started unit', fakeAsync(() => {
    startUnit({ unitDefinition: createUnitDefinition({ showUnitNavNext: true }) });

    expect(component.showUnitNavNext).toBe(true);
  }));

  it('should hand the stored element codes over to the unit state service', fakeAsync(() => {
    startUnit({
      unitState: {
        dataParts: {
          elementCodes: JSON.stringify([{ id: 'alias_1', status: 'VALUE_CHANGED', value: 'a' }])
        }
      }
    } as Partial<VopStartCommand>);

    expect(unitStateService.setElementCodes)
      .toHaveBeenCalledWith([{ id: 'alias_1', status: 'VALUE_CHANGED', value: 'a' }], []);
  }));

  it('should start without element codes when the unit state is empty', fakeAsync(() => {
    startUnit({});

    expect(unitStateService.setElementCodes).toHaveBeenCalledWith([], []);
  }));

  it('should register the state variables of a started unit', fakeAsync(() => {
    startUnit({
      unitDefinition: createUnitDefinition({
        stateVariables: [{ id: 'state_1', alias: 'state_1', value: '0' }]
      })
    });

    expect(stateVariableStateService.registerElementCode)
      .toHaveBeenCalledWith('state_1', 'state_1', '0');
  }));

  it('should navigate to the configured start page', fakeAsync(() => {
    startUnit({ playerConfig: { startPage: '2' } });
    tick(10);

    expect(navigationService.setPage).toHaveBeenCalledWith(2);
  }));

  it('should not navigate without a configured start page', fakeAsync(() => {
    startUnit({});
    tick(10);

    expect(navigationService.setPage).not.toHaveBeenCalled();
  }));

  it('should reset the unit before a new one is started', fakeAsync(() => {
    startUnit({ unitDefinition: createUnitDefinition({ pages: [{ sections: [] }] }) });
    expect(component.pages.length).toBe(1);

    startUnit({ unitDefinition: createUnitDefinition({ pages: [] }) });

    expect(component.pages.length).toBe(0);
    expect(anchorService.reset).toHaveBeenCalled();
    expect(component.presentationProgressStatus.value).toBe('NONE');
  }));

  it('should build only the last of two start commands that arrive in quick succession', fakeAsync(() => {
    sendStartCommand({
      sessionId: 'session_1',
      unitDefinition: createUnitDefinition({ pages: [{ sections: [] }] })
    });
    sendStartCommand({
      sessionId: 'session_2',
      unitDefinition: createUnitDefinition({ pages: [{ sections: [] }, { sections: [] }] })
    });
    tick();

    expect(component.pages.length).toBe(2);
    expect(veronaPostService.sessionID).toBe('session_2');
    expect(unitStateService.setElementCodes).toHaveBeenCalledTimes(1);
  }));

  it('should not build a unit after the component was destroyed', fakeAsync(() => {
    sendStartCommand({ unitDefinition: createUnitDefinition({ pages: [{ sections: [] }] }) });
    fixture.destroy();
    tick();

    expect(component.pages.length).toBe(0);
  }));

  /* The dialog texts are translation keys named after the codes of the player specification; until #1578 an
     unparsable definition showed the parser's English message, which is left to the console now. */
  it('should show an error dialog for an unreadable unit definition', fakeAsync(() => {
    const open = vi.spyOn(dialog, 'open');

    startUnit({ unitDefinition: 'no json' });

    expect(open).toHaveBeenCalledWith(UnitDefErrorDialogComponent, {
      data: { text: 'errorMessage.UNIT_DEFINITION_NOT_READABLE' },
      disableClose: true
    });
    expect(console.error).toHaveBeenCalledWith('UNIT_DEFINITION_NOT_READABLE', expect.any(SyntaxError));
  }));

  /* The dialog has no close option, and the host can keep the player for the next unit (#1581). */
  it('should close the error dialog when the next unit starts', fakeAsync(() => {
    const open = vi.spyOn(dialog, 'open');
    startUnit({ unitDefinition: 'no json' });
    const errorDialog: MatDialogRef<unknown> = open.mock.results[0].value;
    expect(errorDialog.getState()).toBe(MatDialogState.OPEN);

    startUnit({ unitDefinition: createUnitDefinition({ pages: [{ sections: [] }] }) });

    expect(errorDialog.getState()).not.toBe(MatDialogState.OPEN);
    expect(component.pages.length).toBe(1);
  }));

  it('should show an error dialog for a newer unit definition', fakeAsync(() => {
    const open = vi.spyOn(dialog, 'open');

    startUnit({ unitDefinition: createUnitDefinition({ version: '99.0.0' }) });

    expect(open).toHaveBeenCalledWith(UnitDefErrorDialogComponent, expect.objectContaining({
      data: { text: 'errorMessage.UNIT_DEFINITION_NEWER' }
    }));
  }));

  it('should show an error dialog for an outdated unit definition', fakeAsync(() => {
    const open = vi.spyOn(dialog, 'open');

    startUnit({ unitDefinition: createUnitDefinition({ version: '1.0.0' }) });

    expect(open).toHaveBeenCalledWith(UnitDefErrorDialogComponent, expect.objectContaining({
      data: { text: 'errorMessage.UNIT_DEFINITION_OUTDATED' }
    }));
  }));

  /* A broken unit state is not the definition's fault, and the dialog does not claim it is (#1578). */
  it('should not call the unit definition unreadable when the unit state is broken', fakeAsync(() => {
    const open = vi.spyOn(dialog, 'open');
    let parserMessage = '';
    try {
      JSON.parse('no json');
    } catch (e: unknown) {
      parserMessage = (e as Error).message;
    }

    startUnit({ unitState: { dataParts: { elementCodes: 'no json' } } } as Partial<VopStartCommand>);

    expect(open).toHaveBeenCalledWith(UnitDefErrorDialogComponent, expect.objectContaining({
      data: { text: parserMessage }
    }));
  }));

  it('should render no pages, which would report a state to the host, when the unit state is broken (#1929)',
     fakeAsync(() => {
       startUnit({
         unitDefinition: createUnitDefinition({ pages: [{ sections: [] }] }),
         unitState: { dataParts: { elementCodes: '{' } }
       } as Partial<VopStartCommand>);

       expect(component.pages.length).toBe(0);
     }));

  /* The unit is built in a timeout after the start command, and the player config arrives by a message: neither is
     an event of the unit's view (#1903). */
  it('should draw the pages of a started unit', fakeAsync(() => {
    startUnit({ unitDefinition: createUnitDefinition({ pages: [{ sections: [] }] }) });
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.directive(MockPagesLayoutComponent))).not.toBeNull();
  }));

  it('should draw the print layout once the host asks for it', fakeAsync(() => {
    startUnit({ unitDefinition: createUnitDefinition({ pages: [{ sections: [] }] }) });
    fixture.detectChanges();

    vopPlayerConfigChangedNotification.next({
      type: 'vopPlayerConfigChangedNotification', sessionId: 'session_1', playerConfig: { printMode: 'ON' }
    } as VopPlayerConfigChangedNotification);
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.directive(MockPrintLayoutComponent))).not.toBeNull();
    expect(fixture.debugElement.query(By.directive(MockPagesLayoutComponent))).toBeNull();
  }));

  it('should tell the pages once they have all been presented', fakeAsync(() => {
    startUnit({ unitDefinition: createUnitDefinition({ pages: [{ sections: [] }] }) });
    fixture.detectChanges();
    const pagesLayout = (): MockPagesLayoutComponent => fixture.debugElement
      .query(By.directive(MockPagesLayoutComponent)).componentInstance;
    expect(pagesLayout().isPresentedPagesComplete).toBe(false);

    component.presentationProgressStatus.next('COMPLETE');
    fixture.detectChanges();

    expect(pagesLayout().isPresentedPagesComplete).toBe(true);
  }));

  it('should keep the pages of a message without unit definition', fakeAsync(() => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    startUnit({ unitDefinition: createUnitDefinition({ pages: [{ sections: [] }] }) });

    startUnit({ unitDefinition: undefined });

    expect(component.pages.length).toBe(0);
    expect(component.playerConfig).toEqual({});
    expect(warn).toHaveBeenCalledWith('UNIT_DEFINITION_MISSING', 'player: message has no unitDefinition');
  }));

  it('should ignore verona messages after the component was destroyed', fakeAsync(() => {
    fixture.destroy();

    startUnit({ unitDefinition: createUnitDefinition({ pages: [{ sections: [] }] }) });
    vopPlayerConfigChangedNotification.next({
      type: 'vopPlayerConfigChangedNotification',
      sessionId: 'session_1',
      playerConfig: { pagingMode: 'CONCAT_SCROLL' }
    } as VopPlayerConfigChangedNotification);

    expect(component.pages.length).toBe(0);
    expect(component.playerConfig).toEqual({});
  }));

  it('should take over a changed player config', () => {
    vopPlayerConfigChangedNotification.next({
      type: 'vopPlayerConfigChangedNotification',
      sessionId: 'session_1',
      playerConfig: { pagingMode: 'CONCAT_SCROLL', enabledNavigationTargets: ['PREVIOUS'] }
    } as VopPlayerConfigChangedNotification);

    expect(component.playerConfig.pagingMode).toBe('CONCAT_SCROLL');
    expect(navigationService.enabledNavigationTargets.value).toEqual(['PREVIOUS']);
  });
});
