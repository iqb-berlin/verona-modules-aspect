import {
  ChangeDetectorRef, Component, Input, OnDestroy, OnInit,
  ChangeDetectionStrategy
} from '@angular/core';
import {
  PlayerConfig,
  Progress,
  VopPlayerConfigChangedNotification,
  VopStartCommand
} from 'player/modules/verona/models/verona';
import { Unit, UnitDefinitionErrorCode } from 'common/models/unit';
import { LogService } from 'player/modules/logging/services/log.service';
import { InputElement } from 'common/models/elements/element';
import { Page } from 'common/models/page';
import { UnitStateService } from 'player/src/app/services/unit-state.service';
import { VeronaSubscriptionService } from 'player/modules/verona/services/verona-subscription.service';
import { VeronaPostService } from 'player/modules/verona/services/verona-post.service';
import {
  ElementModelElementCodeMappingService
} from 'player/src/app/services/element-model-element-code-mapping.service';
import { MetaDataService } from 'player/src/app/services/meta-data.service';
import { AnchorService } from 'player/src/app/services/anchor.service';
import { VersionManager } from 'common/services/version-manager';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { UnitDefErrorDialogComponent } from 'common/components/unit-def-error-dialog/unit-def-error-dialog.component';
import { MigrationManager } from 'common/services/migration-manager';
import { StateVariableStateService } from 'player/src/app/services/state-variable-state.service';
import { TranslateService } from '@ngx-translate/core';
import { SectionCounter } from 'common/utils/section-counter';
import { NavigationService } from 'player/src/app/services/navigation.service';
import { BehaviorSubject, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { DragNDropValueObject } from 'common/models/label-interfaces';
import { InstantiationEror } from 'common/classes/instantiation-error';
import { GeometryVariableStateService } from 'player/src/app/services/geometry-variable-state.service';
import { GeometryElement } from 'common/models/elements/geometry';
import { Response } from '@iqbspecs/response/response.interface';
import { ElementTypeService } from 'player/src/app/services/element-type.service';

@Component({
  selector: 'aspect-unit',
  templateUrl: './unit.component.html',
  styleUrls: ['./unit.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class UnitComponent implements OnInit, OnDestroy {
  @Input() isStandalone!: boolean;
  pages: Page[] = [];
  playerConfig: PlayerConfig = {};
  showUnitNavNext: boolean = false;
  sectionNumbering: { enableSectionNumbering: boolean, sectionNumberingPosition: 'left' | 'above' } = {
    enableSectionNumbering: false,
    sectionNumberingPosition: 'left'
  };

  presentationProgressStatus: BehaviorSubject<Progress> = new BehaviorSubject<Progress>('NONE');

  private ngUnsubscribe = new Subject<void>();
  private unitBuildTimeout?: ReturnType<typeof setTimeout>;
  private startPageTimeout?: ReturnType<typeof setTimeout>;
  /** The load error dialog has no close option, and the host can keep the player for the next unit, so the next
     start command closes it (#1581). */
  private errorDialog?: MatDialogRef<UnitDefErrorDialogComponent>;

  constructor(public unitStateService: UnitStateService,
              public stateVariableStateService: StateVariableStateService,
              public geometryVariableStateService: GeometryVariableStateService,
              private metaDataService: MetaDataService,
              private veronaPostService: VeronaPostService,
              private veronaSubscriptionService: VeronaSubscriptionService,
              private elementModelElementCodeMappingService: ElementModelElementCodeMappingService,
              private anchorService: AnchorService,
              private dialog: MatDialog,
              private changeDetectorRef: ChangeDetectorRef,
              private translateService: TranslateService,
              private navigationService: NavigationService,
              private elementTypeService: ElementTypeService) {
  }

  ngOnInit(): void {
    this.veronaSubscriptionService.vopStartCommand
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe((message: VopStartCommand) => this.configureUnit(message));
    this.veronaSubscriptionService.vopPlayerConfigChangedNotification
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe((message: VopPlayerConfigChangedNotification) => this.onVopPlayerConfigChangedNotification(message));
  }

  private onVopPlayerConfigChangedNotification(message: VopPlayerConfigChangedNotification): void {
    SectionCounter.reset();
    this.setPlayerConfig(message.playerConfig || {});
    this.changeDetectorRef.markForCheck();
  }

  private updateSectionNumbering(unit: Unit): void {
    SectionCounter.reset();
    this.sectionNumbering = {
      enableSectionNumbering: unit.enableSectionNumbering,
      sectionNumberingPosition: unit.sectionNumberingPosition
    };
  }

  private configureUnit(message: VopStartCommand): void {
    this.reset();
    this.unitBuildTimeout = setTimeout(() => {
      if (message.unitDefinition) {
        LogService.debug('player: unitDefinition', message.unitDefinition);
        const unit = this.readUnitDefinition(message.unitDefinition as string);
        if (!unit) return;
        try {
          this.pages = unit.pages;
          this.showUnitNavNext = unit.showUnitNavNext;
          this.updateSectionNumbering(unit);
          this.setPlayerConfig(message.playerConfig || {});
          this.metaDataService.resourceURL = this.playerConfig.directDownloadUrl;
          this.veronaPostService.sessionID = message.sessionId;
          this.initElementCodes(message, unit);
          this.elementTypeService.setUnit(unit);
          this.elementModelElementCodeMappingService.dragNDropValueObjects = [
            ...unit.getAllElements('drop-list'),
            ...unit.getAllElements('drop-list-simple')]
            .map(element => ((element as InputElement).value as DragNDropValueObject[]))
            .flat();
          this.setStartPage();
        } catch (e: unknown) {
          console.error(e);
          /* Rendered behind the dialog, the pages would report a state of their own -- an answer the stored
             state could not give back, progress `complete` -- and the host would store it over the one it
             sent (#1929). Without pages there is no unit state directive, so nothing is reported. */
          this.pages = [];
          this.showErrorDialog(e instanceof Error ?
            e.message :
            this.translateService.instant('errorMessage.UNIT_DEFINITION_NOT_READABLE'));
        }
        // The unit is built after the start command, outside any event of this view (#1903).
        this.changeDetectorRef.markForCheck();
      } else {
        LogService.warn('UNIT_DEFINITION_MISSING', 'player: message has no unitDefinition');
      }
    });
  }

  /**
   * The unit the definition describes, or null once the dialog has said why there is none. Everything that can go
   * wrong in reading it -- the JSON, the migration, building the unit -- counts as not readable; what goes wrong
   * afterwards, with the unit state for instance, is not the definition's fault and is left to the caller (#1578).
   */
  private readUnitDefinition(unitDefinition: string): Unit | null {
    try {
      const parsedDefinition: Record<string, unknown> = JSON.parse(unitDefinition);
      if (!VersionManager.hasCompatibleVersion(parsedDefinition)) {
        if (VersionManager.isNewer(parsedDefinition)) {
          this.refuseUnitDefinition('UNIT_DEFINITION_NEWER');
          return null;
        }
        if (!VersionManager.needsMigration(parsedDefinition)) {
          this.refuseUnitDefinition('UNIT_DEFINITION_OUTDATED');
          return null;
        }
      }
      return new Unit(MigrationManager.migrate(parsedDefinition, VersionManager.getCurrentVersion()));
    } catch (e: unknown) {
      this.refuseUnitDefinition('UNIT_DEFINITION_NOT_READABLE', e);
      if (e instanceof InstantiationEror) {
        console.error('Failing element blueprint: ', e.faultyBlueprint);
      }
      return null;
    }
  }

  private refuseUnitDefinition(code: UnitDefinitionErrorCode, ...details: unknown[]): void {
    console.error(code, ...details);
    this.showErrorDialog(this.translateService.instant(`errorMessage.${code}`));
  }

  private setPlayerConfig(playerConfig: PlayerConfig): void {
    this.playerConfig = playerConfig;
    this.navigationService.enabledNavigationTargets.next(playerConfig.enabledNavigationTargets);
  }

  private setStartPage(): void {
    if (this.playerConfig.startPage !== undefined) {
      const startPage = +this.playerConfig.startPage || 0;
      // delay is needed for scroll and snap scroll pages to work
      this.startPageTimeout = setTimeout(() => this.navigationService.setPage(startPage), 10);
    }
  }

  private showErrorDialog(text: string): void {
    this.errorDialog = this.dialog.open(UnitDefErrorDialogComponent, {
      data: { text: text },
      disableClose: true
    });
  }

  private initElementCodes(message: VopStartCommand, unitDefinition: Unit): void {
    this.unitStateService
      .setElementCodes(message.unitState?.dataParts?.elementCodes ?
        JSON.parse(message.unitState.dataParts.elementCodes) : [],
                       unitDefinition.getAllElements()
                         .map(element => element.getIdentifiers()).flat());

    const geometryVariableCodes: Response[] = message.unitState?.dataParts?.geometryVariableCodes ?
      JSON.parse(message.unitState.dataParts.geometryVariableCodes) : [];

    this.geometryVariableStateService
      .setElementCodes(geometryVariableCodes,
                       unitDefinition.getAllElements('geometry')
                         .filter((el): el is GeometryElement => el.type === 'geometry')
                         .flatMap(el => el.getVariableIdentifiers(geometryVariableCodes.map(code => code.id))));

    this.stateVariableStateService
      .setElementCodes(message.unitState?.dataParts?.stateVariableCodes ?
        JSON.parse(message.unitState.dataParts.stateVariableCodes) : [],
                       unitDefinition.stateVariables
                         .map(stateVariable => ({ id: stateVariable.id, alias: stateVariable.alias })));

    unitDefinition.stateVariables
      .map(stateVariable => this.stateVariableStateService
        .registerElementCode(stateVariable.id, stateVariable.alias, stateVariable.value));
  }

  private reset(): void {
    this.cancelPendingUnitBuild();
    this.errorDialog?.close();
    this.errorDialog = undefined;
    this.presentationProgressStatus.next('NONE');
    this.pages = [];
    this.playerConfig = {};
    this.anchorService.reset();
    this.changeDetectorRef.detectChanges();
  }

  /** A start command that arrives while the previous unit is still being built makes that build
     obsolete: it would render a unit the host has already replaced, and cost the time of a full
     rebuild for a state nobody sees (#1144). */
  private cancelPendingUnitBuild(): void {
    clearTimeout(this.unitBuildTimeout);
    clearTimeout(this.startPageTimeout);
  }

  ngOnDestroy(): void {
    this.cancelPendingUnitBuild();
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
  }
}
