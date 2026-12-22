import { Injectable, signal, WritableSignal } from '@angular/core';
import {
  BehaviorSubject, combineLatest, Observable, Subject
} from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';
import { TranslateService } from '@ngx-translate/core';
import { FileService } from 'common/services/file.service';
import { Unit, UnitDefinitionErrorCode, UnitProperties } from 'common/models/unit';
import { UIElement } from 'common/models/elements/element';
import { StateVariable } from 'common/models/state-variable';
import { VersionManager } from 'common/services/version-manager';
import { Section } from 'common/models/section';
import { Page } from 'common/models/page';
import { SectionCounter } from 'common/utils/section-counter';
import {
  ReferenceHolder, ReferenceList, ReferenceManager, RulesIntoNothing, SectionLocation
} from 'editor/src/app/classes/reference-manager';
import { ElementLocator } from 'editor/src/app/utils/element-locator';
import { MigrationManager } from 'common/services/migration-manager';
import { EditorPage } from 'editor/src/app/models/editor-page';
import { EditorUnit } from 'editor/src/app/models/editor-unit';
import { DialogService } from 'editor/src/app/services/dialog.service';
import { VeronaAPIService } from 'editor/src/app/services/verona-api.service';
import { SelectionService } from 'editor/src/app/services/selection.service';
import { IDService } from 'editor/src/app/services/id.service';
import {
  VariableInfoLocation, VariableInfoOrigin, VariableInfoOrigins
} from 'editor/src/app/utils/variable-info-origins';
import { VariableInfoIssue, VariableInfoValidator } from 'editor/src/app/utils/variable-info-validator';
import { UnitDependencyCollector } from 'editor/src/app/utils/unit-dependency-collector';
import { VariableInfoFinding } from 'editor/src/app/models/variable-info-finding';
import { IdReplacement, IdReplacementTarget } from 'editor/src/app/utils/id-replacement';
import { DropListElement } from 'common/models/elements/drop-list';
import { IDTypes } from 'common/models/id-interfaces';
import { LoadErrorService } from 'editor/src/app/services/load-error.service';
import { LoadErrorHint } from 'editor/src/app/models/load-error';
import { LoadErrorHints } from 'editor/src/app/utils/load-error-hints';
import { DuplicateItemName, DuplicateItemNames } from 'editor/src/app/utils/duplicate-item-names';

/**
 * Holds the unit the editor is working on, and is the only place it is replaced.
 *
 * The public subjects are how the rest of the editor learns that something changed. Three of them
 * carry the id of the element they concern, and their subscribers act on that id rather than reading
 * the unit again; the others carry nothing. `updateUnitDefinition` is what reports a changed unit to
 * the host.
 *
 * Two private signals separate the two moments a load has, because dialogs need different ones: a
 * dialog that belongs to a LOAD is superseded when the next load starts, while a dialog that belongs
 * to the UNIT -- a delete waiting for confirmation -- has to know when the unit under it is actually
 * gone, which a load ending in an error or in the sanitization dialog never does (#1247, #1253).
 */
@Injectable({
  providedIn: 'root'
})
export class UnitService {
  private readonly currentUnit: WritableSignal<EditorUnit>;
  /** Sent with every report to the host. The unit is changed in place, so what shows it is drawn again by this alone;
      a unit that is replaced is noticed through the signal behind `unit` (#1903). */
  unitChanged: Subject<void> = new Subject<void>();
  elementPropertyUpdated: Subject<void> = new Subject<void>();
  geometryElementPropertyUpdated: Subject<string> = new Subject<string>();
  mathTableElementPropertyUpdated: Subject<string> = new Subject<string>();
  tablePropUpdated: Subject<string> = new Subject<string>();
  tetfolioElementPropertyUpdated: Subject<string> = new Subject<string>();
  /** The ID of an element whose preset (`value`) was written. The canvas shows a preset through the element's form
     control, which is filled once when the element is drawn, so it has to be told (#1642). Sent by
     `ElementService.updateElementsProperty`; a write that goes around it, straight to `setProperty`, has to send it
     itself. */
  presetValueUpdated: Subject<string> = new Subject<string>();
  sectionCountUpdated: Subject<void> = new Subject<void>();
  pageOrderChanged: Subject<void> = new Subject<void>();
  /** The variables of the unit that break the Verona contract, renewed whenever the unit is reported (#1129). */
  variableInfoFindings = new BehaviorSubject<VariableInfoFinding[]>([]);
  /** The drop-list items whose name another item carries as well, renewed with the findings (#1741). */
  duplicateItemNames = new BehaviorSubject<DuplicateItemName[]>([]);
  /** The sections whose visibility rules ask for something the unit does not hold, renewed with the findings. */
  rulesIntoNothing = new BehaviorSubject<RulesIntoNothing[]>([]);
  /** The elements loading took a reference into nothing from. Done already, so shown until the next load (#1520). */
  loadRepairs = new BehaviorSubject<UIElement[]>([]);
  /**
   * What the unit could not load, as far as it concerns the unit as it is now (#1537). Renewed with the findings,
   * which follow every change: an element deleted since drops out.
   */
  loadErrorHints: Observable<LoadErrorHint[]> = combineLatest([
    this.loadErrorService.errors, this.variableInfoFindings
  ]).pipe(
    map(([errors]) => LoadErrorHints.resolve(this.unit, errors)),
    // Indicator and hints area read the same answer: worked out once per change, not once per reader.
    shareReplay({ bufferSize: 1, refCount: true })
  );

  /**
   * What the indicator shows: null while the hints area has nothing to show, otherwise how much of it is still to be
   * fixed -- the findings, the rules into nothing and what could not be loaded, not what loading repaired. A load
   * that only repaired keeps the hints area reachable all the same, with nothing counted as open.
   *
   * The findings are read through the load errors, which are renewed with them, rather than combined a second time:
   * combined twice, every change of the findings would first count with the load errors from before it.
   */
  hintIndicator: Observable<{ open: number } | null> = combineLatest([
    this.loadErrorHints, this.rulesIntoNothing, this.loadRepairs
  ]).pipe(map(([loadErrors, rules, repairs]) => {
    const open = this.variableInfoFindings.value.length + this.duplicateItemNames.value.length +
      rules.length + loadErrors.length;
    return open + repairs.length === 0 ? null : { open };
  }));

  referenceManager: ReferenceManager;
  savedSectionCode: string | undefined;
  private readonly isExpertModeAllowed = signal(true);
  private readonly isExpertMode = signal(true);
  /** A pending sanitization dialog holds the definition of the load that opened it. Every further load
     supersedes it: confirming it later would replace the unit that is loaded by then and report the
     older one to the host under the newer session. Announcing the newer load is all this side has to
     do -- the dialog is then closed and its result no longer reaches the callback below (#1247). */
  private loadSuperseded = new Subject<void>();
  /** Fires once `unit` has actually been swapped. The load above announces its own start, which is what
     a dialog belonging to that load needs; a dialog belonging to the unit -- a delete waiting for its
     confirmation -- has to know when the unit under it is gone, which a load that ends in an error or
     in the sanitization dialog never does (#1253). */
  private unitReplaced = new Subject<void>();

  get unit(): EditorUnit {
    return this.currentUnit();
  }

  set unit(unit: EditorUnit) {
    this.currentUnit.set(unit);
  }

  get allowExpertMode(): boolean {
    return this.isExpertModeAllowed();
  }

  set allowExpertMode(isAllowed: boolean) {
    this.isExpertModeAllowed.set(isAllowed);
  }

  get expertMode(): boolean {
    return this.isExpertMode();
  }

  set expertMode(isEnabled: boolean) {
    this.isExpertMode.set(isEnabled);
  }

  constructor(private selectionService: SelectionService,
              private veronaApiService: VeronaAPIService,
              private dialogService: DialogService,
              private idService: IDService,
              private translateService: TranslateService,
              private loadErrorService: LoadErrorService) {
    this.currentUnit = signal(new EditorUnit(undefined, this.idService));
    this.referenceManager = new ReferenceManager(this.unit);
  }

  loadUnitDefinition(unitDefinition: string): void {
    this.loadSuperseded.next();
    if (unitDefinition) {
      let storedVersion: unknown;
      try {
        let unitDef = JSON.parse(unitDefinition);
        storedVersion = unitDef.version;
        if (!VersionManager.hasCompatibleVersion(unitDef)) {
          if (VersionManager.isNewer(unitDef)) {
            this.refuseUnitDefinition('UNIT_DEFINITION_NEWER');
            return;
          }
          if (!VersionManager.needsMigration(unitDef)) {
            this.refuseUnitDefinition('UNIT_DEFINITION_OUTDATED');
            return;
          }
          this.dialogService.showSanitizationDialog(this.loadSuperseded).subscribe(() => {
            unitDef = MigrationManager.migrate(unitDef, VersionManager.getCurrentVersion());
            this.replaceUnit(unitDef);
            this.settleUnit(storedVersion);
          });
          return;
        }
        if (VersionManager.needsMigration(unitDef)) {
          unitDef = MigrationManager.migrate(unitDef, VersionManager.getCurrentVersion());
        }
        this.replaceUnit(unitDef);
      } catch (e) {
        this.refuseUnitDefinition('UNIT_DEFINITION_NOT_READABLE', e);
        return;
      }
      try {
        this.settleUnit(storedVersion);
      } catch (e) {
        console.error(e);
        if (e instanceof Error) this.dialogService.showUnitDefErrorDialog(e.message, this.loadSuperseded);
      }
    } else {
      /* The host replays the stored definition on every load, and for a unit that was never saved
       * with content it is empty -- discarding such a unit lands here (#1089). Swapping `unit` alone
       * left the selection pointing into the unit that just went away: with the second section
       * selected, the properties panel read `sections[1]` of the fresh single-section unit, and the
       * dialog the ErrorHandler opens runs change detection straight back into the same throw.
       * This is also the one load path on which a stale selection survives: an empty unit renders no
       * element overlay, so nothing re-selects and papers over it the way it does after loadUnit.
       * Of what loadUnit does beyond these resets, nothing fits here. An empty unit has no references
       * to repair and no variable infos to validate, and reRegisterAll would find neither a state
       * variable nor an element to register. updateUnitDefinition is left out on purpose: it reports
       * the unit to the host as changed, and a discard must not hand back a fresh change at once.
       * The findings are renewed all the same, or those of the unit just left would stay on display. */
      this.idService.reset();
      this.selectionService.reset();
      this.unit = new EditorUnit(undefined, this.idService);
      this.loadErrorService.clearElementErrors();
      this.referenceManager = new ReferenceManager(this.unit);
      this.updateSectionCounter();
      this.loadRepairs.next([]);
      this.refreshUnitHints();
      this.unitReplaced.next();
    }
  }

  private refuseUnitDefinition(code: UnitDefinitionErrorCode, ...details: unknown[]): void {
    console.error(code, ...details);
    this.dialogService
      .showUnitDefErrorDialog(this.translateService.instant(`unitDefError.${code}`), this.loadSuperseded);
  }

  /** Swaps in the unit the definition describes. What throws here is the definition's fault (#1578). */
  private replaceUnit(migratedUnitDefinition: UnitProperties): void {
    this.idService.reset();
    this.selectionService.reset();
    this.unit = new EditorUnit(migratedUnitDefinition, this.idService);
  }

  /**
   * What a unit needs once it is swapped in. What throws from here on is no longer the definition's fault (#1578).
   * `storedVersion` is the version the definition carried before any migration: a migration stamps the current one.
   */
  private settleUnit(storedVersion: unknown): void {
    /* What the previous unit could not load is no concern of this one, whose elements report once they render. As
       soon as the unit is swapped, so that nothing below can throw past it and leave the old errors standing. */
    this.loadErrorService.clearElementErrors();
    this.reRegisterAll();
    this.referenceManager = new ReferenceManager(this.unit);
    /* As early as the unit and its reference manager are in place: everything below can throw into the
       error dialog of loadUnitDefinition, and the unit would be replaced all the same. */
    this.unitReplaced.next();

    const repaired = this.referenceManager.repairInvalidReferences();
    this.loadRepairs.next(repaired);
    /* A unit stored at another version than the current one now differs from what the host holds: migrated,
       whether silently or after the sanitization dialog (#1683), or stamped anew by the unit constructor.
       Compared as text on purpose: a unit stored as 4.13 is taken for 4.13.0 and reported, so that the host
       stores the form every player reads (#1679). */
    if (repaired.length > 0 || storedVersion !== VersionManager.getCurrentVersion()) {
      this.updateUnitDefinition();
    }
    this.updateSectionCounter();
    /* Units stored before #1043 can carry identifiers the contract forbids. The author is shown where, once per
       load and only for what can be fixed in the editor; the rest stays reachable through the indicator. What
       loading repaired and the visibility rules into nothing are shown in the same place (#1520). */
    const findings = this.refreshUnitHints();
    if (findings.some(finding => finding.holdsBackList) || repaired.length > 0 ||
        this.rulesIntoNothing.value.length > 0 || this.duplicateItemNames.value.length > 0) {
      this.dialogService.showVariableInfoFindingsDialog();
    }
  }

  /**
   * Reports the unit to the host together with its variables -- all of them, or none while the author still has
   * something to correct. A partial list is worse than none: the host stores it, and studio drops the codings and
   * the metadata of every variable missing from it. Sent without a list, studio keeps the one it has (#1129).
   * What the unit needs to be played and edited goes along every time (#1709).
   */
  updateUnitDefinition(): void {
    this.unitChanged.next();
    this.registerHeldNames();
    const origins = VariableInfoOrigins.collect(this.unit);
    const findings = this.refreshUnitHints(origins);
    this.veronaApiService.sendChanged(
      UnitService.createUnitDefinition(this.unit),
      `${this.unit.type}@${this.unit.version}`,
      findings.some(finding => finding.holdsBackList) ? undefined : origins.map(origin => origin.info),
      UnitDependencyCollector.collect(this.unit));
  }

  /** Renews what the hints area shows of the unit as it is now, and returns the findings about its variables. */
  private refreshUnitHints(
    origins: VariableInfoOrigin[] = VariableInfoOrigins.collect(this.unit)
  ): VariableInfoFinding[] {
    this.rulesIntoNothing.next(this.referenceManager.getRulesIntoNothing());
    const issuesByIndex = new Map<number, VariableInfoIssue[]>();
    VariableInfoValidator.validate(origins.map(origin => origin.info))
      .forEach(issue => issuesByIndex.set(issue.index, [...(issuesByIndex.get(issue.index) ?? []), issue]));
    const findings = [...issuesByIndex.entries()]
      .sort(([indexA], [indexB]) => indexA - indexB)
      .map(([index, issues]) => ({
        origin: origins[index], issues, holdsBackList: issues.some(issue => issue.part === 'alias')
      }));
    // Before the findings, which the indicator and the hints area are renewed by.
    this.duplicateItemNames.next(DuplicateItemNames.collect(this.unit));
    this.variableInfoFindings.next(findings);
    return findings;
  }

  private static createUnitDefinition(unit: Unit): string {
    return JSON.stringify(unit, (key, value) => {
      if (key === 'idService') {
        return undefined;
      }
      return value;
    });
  }

  saveUnit(): void {
    FileService.saveUnitToFile(UnitService.createUnitDefinition(this.unit));
  }

  /** Used by props panel to show available dropLists to connect */
  getAllDropListElementIDs(): { id: string, alias: string }[] {
    const allDropLists = this.unit.getAllElements('drop-list');
    return allDropLists.map(dropList => ({ id: dropList.id, alias: dropList.alias }));
  }

  updateStateVariables(stateVariables: StateVariable[]): void {
    this.unit.stateVariables = stateVariables;
    this.reRegisterAll();
    // The properties panel of a selected button or trigger offers the variables to choose from.
    this.elementPropertyUpdated.next();
    this.updateUnitDefinition();
  }

  /** Opens the state variables for editing. A cancelled dialog may have registered aliases on the way, which
      re-registering takes back. */
  editStateVariables(): void {
    /* The dialog result belongs to the unit it was opened on; a unit the host loaded meanwhile must not get it. */
    const unitAtRequest = this.unit;
    this.dialogService.showStateVariablesDialog(this.unit.stateVariables)
      .subscribe(stateVariables => {
        if (this.unit !== unitAtRequest) return;
        if (stateVariables) {
          this.applyEditedStateVariables(stateVariables, unitAtRequest);
        } else {
          this.reRegisterAll();
        }
      });
  }

  /**
   * Takes over what the dialog returned. A variable it no longer holds may still be set by a button or a trigger, or
   * be asked by a visibility rule; that is asked first, as deleting an element is, and the references go with the
   * variable only once the author agreed. Declined, the variables still referred to stay, and everything else the
   * dialog changed is taken over all the same (#1509).
   */
  private applyEditedStateVariables(stateVariables: StateVariable[], unitAtRequest: EditorUnit): void {
    const removed = this.unit.stateVariables
      .filter(stateVariable => !stateVariables.some(kept => kept.id === stateVariable.id));
    const refs = this.referenceManager.getStateVariableReferences(removed);
    if (refs.length === 0) {
      this.updateStateVariables(stateVariables);
      return;
    }
    this.dialogService.showDeleteConfirmDialog(
      this.translateService.instant('deleteStateVariablesConfirm'), this.unitReplaced, undefined, refs)
      .subscribe(confirmed => {
        if (this.unit !== unitAtRequest) return;
        if (confirmed) {
          ReferenceManager.deleteReferences(refs);
          this.updateStateVariables(stateVariables);
        } else {
          const referred = removed.filter(stateVariable => refs
            .some(refList => (refList.element as { id: string }).id === stateVariable.id));
          this.updateStateVariables([...stateVariables, ...referred]);
        }
      });
  }

  /**
   * Gives elements and state variables a new id where their own breaks the Verona contract (#1508). The new id comes
   * from the generator, as for any new element; everything that refers to the old one follows it, and what is derived
   * from the id is renewed. Each id is asked right before it is replaced, so of two that differ only in letter case
   * one is enough. The alias stays as it is: it is what the player stores the responses under.
   */
  replaceIds(targets: IdReplacementTarget[]): void {
    let replacedCount = 0;
    targets.forEach(target => {
      const holder: ReferenceHolder = target.element ?? target.stateVariable;
      const oldID = holder.id;
      /* Compared as the validator compares: with every variable id of the unit, a GeoGebra variable's
         `<element id>_<name>` included, leaving out only the ids the holder brings itself. */
      const otherIDs = VariableInfoOrigins.collect(this.unit)
        .filter(origin => (origin.location?.element ?? origin.stateVariable) !== holder)
        .map(origin => origin.info.id);
      if (!IdReplacement.needsReplacement(oldID, otherIDs)) return;
      const twins = [...this.unit.getAllElements(), ...this.unit.stateVariables]
        .filter(other => other !== holder && other.id === oldID);
      const newID = this.idService
        .getAndRegisterNewID(target.element ? target.element.type as IDTypes : 'state-variable');
      // A twin with exactly the same id shares the registration, which therefore stays.
      if (twins.length === 0) this.idService.unregister(oldID, true, false);
      this.referenceManager.replaceReferences(oldID, newID, holder, twins);
      holder.id = newID;
      if (target.element?.type === 'drop-list') {
        const dropList = target.element as DropListElement;
        dropList.setProperty('value', dropList.value); // renews the options' originListID
      }
      if (target.element?.type === 'geometry') {
        // The applet is injected into the element named by the id, which the template renames on the next check.
        setTimeout(() => this.geometryElementPropertyUpdated.next(newID));
      }
      replacedCount += 1;
    });
    if (replacedCount === 0) return;
    // The properties panel of a selected element would otherwise go on showing references by the old ids.
    this.elementPropertyUpdated.next();
    this.updateUnitDefinition();
  }

  /**
   * Takes the author to an element a list names: turns to its page and selects it, or its parent for a compound
   * child. An element the unit no longer holds leads nowhere (#1520).
   */
  revealElement(element: UIElement): void {
    const location = ElementLocator.locate(this.unit, element);
    if (location) this.revealLocation(location);
  }

  /** As revealElement, for a caller that knows the place already. */
  revealLocation(location: VariableInfoLocation): void {
    this.selectionService.requestElement(location.pageIndex, location.sectionIndex, location.navigationElement.id);
  }

  /** Takes the author to a section a list names, for its visibility rules (#1520). */
  revealSection(location: SectionLocation): void {
    this.selectionService.requestSection(location.pageIndex, location.sectionIndex);
  }

  reRegisterAll(): void {
    this.idService.reset();
    this.registerHeldNames();
  }

  /**
   * Marks every id and alias the unit holds as taken again. Releasing a name -- an element deleted or renamed, a
   * drop-list item removed or renamed -- does not ask whether another element or item still holds it, so of two
   * that share one, the second lost its claim with the first, and the next new one got the name a second time:
   * two different drop-list items under one value (#1741). Every release reports the unit afterwards, once what
   * gave the name up is gone, so the names this finds are those still held. It only registers: what a dialog has
   * set aside for an element not in the unit yet stays as it is.
   *
   * Through `registerIDs`, which knows what an element holds besides its own names -- a drop-list its items (#1506).
   * An element without an id service is passed over: it never registered or released a name, as both need one.
   */
  private registerHeldNames(): void {
    this.unit.stateVariables.forEach(v => {
      this.idService.register(v.id, true, false);
      this.idService.register(v.alias, false, true);
    });
    this.unit.getAllElements()
      .filter(el => el.idService)
      .forEach(el => el.registerIDs());
  }

  /** Check references and confirm */
  prepareDelete(deletedObjectType: 'page' | 'section' | 'elements',
                object: EditorPage | Section | UIElement[],
                pageIndex?: number): Promise<boolean> {
    return new Promise(resolve => {
      const unitAtRequest = this.unit;
      let refs: ReferenceList[] = [];
      let dialogText: string = '';
      switch (deletedObjectType) {
        case 'page': {
          if (pageIndex === undefined) throw Error();
          /* The page handed in, not the selected one: the references belong to the page that goes. Both page menus
             select their page before they open, so the two agree today; reading the selection instead would check
             -- and on confirmation remove -- the references of another page as soon as they did not (#1509). */
          refs = this.referenceManager.getPageElementsReferences(object as EditorPage);
          const pageNavButtonRefs = this.referenceManager.getButtonReferencesForPage(pageIndex);
          refs = refs.concat(pageNavButtonRefs);
          /* Counted as the player and the navigation buttons count, without a permanently visible page, which has no
             number at all. With that page in front, where the editor keeps it, this is what the tabs show (#1513). */
          dialogText = (object as EditorPage).alwaysVisible ?
            this.translateService.instant('deleteAlwaysVisiblePageConfirm') :
            this.translateService.instant('deletePageConfirm', {
              page: ReferenceManager.scrollPages(this.unit).indexOf(object as EditorPage) + 1
            });
          break;
        }
        case 'section':
          refs = this.referenceManager.getSectionElementsReferences([object as Section]);
          dialogText = this.translateService.instant('deleteSectionConfirm', {
            section: this.selectionService.selectedSectionIndex + 1
          });
          break;
        case 'elements':
          refs = this.referenceManager.getElementsReferences(object as UIElement[]);
          dialogText = this.translateService.instant('deleteElementsConfirm');
          break;
        default:
          throw Error('Unknown object type');
      }

      this.dialogService.showDeleteConfirmDialog(
        dialogText,
        this.unitReplaced,
        deletedObjectType === 'elements' ? object as UIElement[] : undefined,
        refs)
        .subscribe(result => {
          /* Everything gathered above -- the object, the refs, and the index the caller kept -- belongs
             to the unit as it was when the dialog opened. Once that unit is gone, deleting would hit
             the same position in the newly loaded one; so this leaves it alone (#1253). */
          if (this.unit !== unitAtRequest) {
            resolve(false);
            return;
          }
          if (result && refs.length > 0) ReferenceManager.deleteReferences(refs); // TODO rollback?
          resolve(result === true);
        });
    });
  }

  updateSectionCounter(): void {
    SectionCounter.reset();
    // Wait for the change to propagate through the components
    setTimeout(() => this.sectionCountUpdated.next());
  }

  setSectionNumbering(isEnabled: boolean) {
    this.unit.enableSectionNumbering = isEnabled;
    this.updateUnitDefinition();
    this.updateSectionCounter();
  }

  setSectionNumberingPosition(position: 'above' | 'left') {
    this.unit.sectionNumberingPosition = position;
    this.updateUnitDefinition();
    this.updateSectionCounter();
  }

  setUnitNavNext(isEnabled: boolean) {
    this.unit.showUnitNavNext = isEnabled;
    this.updateUnitDefinition();
  }

  getSelectedPage() {
    return this.unit.pages[this.selectionService.selectedPageIndex];
  }

  getSelectedSection() {
    return this.unit.pages[this.selectionService.selectedPageIndex]
      .sections[this.selectionService.selectedSectionIndex];
  }

  setSectionExpertMode(checked: boolean) {
    this.expertMode = checked;
    // Which settings the properties panel offers depends on the mode, and it is only drawn again when told.
    this.elementPropertyUpdated.next();
  }

  /** Only a section this page holds, and not its first one, can start a new page. Both ends leave a page
     without sections, by different routes: an index the page does not hold splices out an empty list,
     `deleteSection(0)` takes the new page's own default section away, and the selection below lands on
     the empty new page; index 0 moves every section, so the page this breaks stays behind with none.
     Either way the properties panel reads `sections[0]` and throws (#1089), which #1202 turns into an
     endless row of dialogs.

     This guards the structure, not the page: an index that exists here passes, whether or not it is the
     one the user chose. That the chosen section is one of THIS page's is what the button decides, which
     is disabled for a selection on another page (#1203). */
  moveSectionToNewpage(pageIndex: number, sectionIndex: number): void {
    const sectionsLength = this.unit.pages[pageIndex].sections.length;
    if (sectionIndex <= 0 || sectionIndex >= sectionsLength) return;
    const sectionsToMove = this.unit.pages[pageIndex].sections
      .splice(sectionIndex, sectionsLength - sectionIndex);

    const newPage = new EditorPage();
    sectionsToMove.forEach(section => newPage.addSection(section));
    newPage.deleteSection(0);

    this.keepPageNavigation(() => this.unit.pages.splice(pageIndex + 1, 0, newPage));
    this.selectionService.selectedPageIndex = pageIndex + 1;
    this.selectionService.selectedSectionIndex = 0;
    this.updateUnitDefinition();
  }

  /** There has to be a regular page before this one to hand the sections to: page 0 has none at all, and
     a permanently visible page is not a page they may land on -- they would be shown alongside every
     other page from then on, and this page, which held them, is deleted below. The button is locked for
     both cases (#1298); this guards it where the pages are actually written, as `moveSectionToNewpage`
     does next door (#1203). */
  collapsePage(pageIndex: number): void {
    if (pageIndex <= 0 || this.unit.pages[pageIndex - 1].alwaysVisible) return;
    const sectionsToMove = this.unit.pages[pageIndex].sections;
    sectionsToMove.forEach(section => this.unit.pages[pageIndex - 1].addSection(section));
    this.selectionService.selectedPageIndex = pageIndex - 1;
    this.selectionService.selectedSectionIndex = this.unit.pages[pageIndex - 1].sections.length - sectionsToMove.length;
    this.keepPageNavigation(
      () => this.unit.deletePage(pageIndex),
      new Map([[this.unit.pages[pageIndex], this.unit.pages[pageIndex - 1]]])
    );
    this.updateUnitDefinition();
  }

  /**
   * Runs a step that adds, removes or reorders pages so that every navigation button still leads to the page it
   * led to before: a button stores a page number, and the step renumbers the pages (#1511). `mergedInto` is for a
   * step that hands a page's content to another page and removes it.
   */
  keepPageNavigation(operation: () => void, mergedInto?: Map<Page, Page>): void {
    const targets = this.referenceManager.capturePageTargets();
    operation();
    // Not every step drops the element selection, so a selected button would still show its old target.
    if (this.referenceManager.restorePageTargets(targets, mergedInto)) this.elementPropertyUpdated.next();
  }
}
