import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { UIElement } from 'common/models/elements/element';
import { Section } from 'common/models/section';
import { ElementOverlay } from 'editor/src/app/directives/element-overlay.directive';
import {
  ClozeChildOverlayComponent
} from 'common/components/cloze-child-overlay/cloze-child-overlay.component';
import {
  TableChildOverlay
} from 'common/components/table-child-overlay/table-child-overlay.component';

/**
 * What the editor has selected: the page, the section, the element models, and the overlay
 * components that render them.
 *
 * The three flags below are DERIVED from the selection and never written from outside. They used to
 * be set by whoever had just clicked, which left them describing an earlier selection -- a
 * shift-click on a second element cleared a flag while the first was still selected (#1268). What
 * they decide is which controls the properties panel offers.
 *
 * {@link reset} is the seam at a unit change: whatever is left here afterwards describes elements
 * the incoming unit does not contain (#1089).
 */
@Injectable({
  providedIn: 'root'
})
export class SelectionService {
  /* Signals, because the canvas and its menus show which page and section are selected, and whoever writes the
     two indices does not know them (#1903). */
  private readonly pageIndex = signal(0);
  private readonly sectionIndex = signal(0);
  private _selectedElements!: BehaviorSubject<UIElement[]>;
  selectedElementComponents: (ElementOverlay | ClozeChildOverlayComponent | TableChildOverlay)[] = [];
  /**
   * Whether a child of a compound element -- a cloze gap, a table cell -- is among the selected
   * elements. What it turns off is what cannot be done to such a child: the properties panel takes
   * away deleting and duplicating, because a child is not on the section level and no deletion there
   * reaches it (#1262).
   *
   * Derived from the selection whenever the selection changes, never written from outside: it used to
   * be set by whoever had just clicked, so a shift-click on another element cleared it while the
   * child stayed selected (#1268).
   */
  isCompoundChildSelected: boolean = false;
  /**
   * Whether the selection is nothing but such children. Read by `isSelectionDynamicallyPositioned`
   * below, which the properties panel asks: the controls it decides on describe how an element is
   * laid out, and a child is laid out inline like an element in a dynamically positioned section. An
   * element the section places itself is not, so a selection holding both keeps what the section
   * says (#1268).
   */
  onlyCompoundChildrenSelected: boolean = false;
  /**
   * Whether the selection is nothing but elements in table cells. The table places them in the cell
   * chosen in its own dialog and reads neither their position nor their size, so the properties panel
   * offers no *Position & Maße* for them. A cloze gap keeps the tab: its dimensions take effect (#1895).
   */
  onlyTableChildrenSelected: boolean = false;
  /**
   * Whether the selection is laid out by a grid, which is what decides between the two sets of
   * position and size controls in the properties panel.
   *
   * A selection spanning two sections has an answer as long as both position the same way, and a
   * compound child is laid out inline, i.e. like an element in a dynamically positioned section
   * (#1268). Where they disagree the answer is no: the panel then offers the coordinate fields, and
   * a grid element keeps its margins from its own section. Offering the inline controls instead
   * would write a grid row and a size limit onto an element the section places itself, where both
   * land in the stored definition and are ignored -- which is the case the rule from #1268 was
   * written to exclude.
   */
  isSelectionDynamicallyPositioned: boolean = false;
  /**
   * An element asked for by its id from outside the unit view -- the validation area does this (#1129). Selecting
   * needs the element's overlay, which only the section rendering it has, and in the tabbed view that section may
   * not exist yet when the request is made. So the request waits here until the section that renders the element
   * takes it, and `null` means none is waiting.
   */
  requestedElementID = new BehaviorSubject<string | null>(null);
  /**
   * A section asked for from outside the unit view, as `requestedElementID` is for an element: a list naming a
   * section's visibility rules takes the author there (#1520). The section that renders it takes the request.
   */
  requestedSection = new BehaviorSubject<{ pageIndex: number; sectionIndex: number } | null>(null);

  get selectedPageIndex(): number {
    return this.pageIndex();
  }

  set selectedPageIndex(index: number) {
    this.pageIndex.set(index);
  }

  get selectedSectionIndex(): number {
    return this.sectionIndex();
  }

  set selectedSectionIndex(index: number) {
    this.sectionIndex.set(index);
  }

  constructor() {
    this._selectedElements = new BehaviorSubject([] as UIElement[]);
  }

  /**
   * Called when a unit is (re)loaded, so everything left behind here describes a unit that is gone.
   * Emptying `selectedElementComponents` left the subject the properties panel reads at its last
   * value, so the panel kept offering controls for elements the incoming unit does not contain.
   * After loadUnit that is brief -- every ElementOverlay re-selects itself as it renders -- but the
   * empty branch of loadUnitDefinition renders no overlay at all, so there it persists (#1089).
   */
  reset(): void {
    this.selectedPageIndex = 0;
    this.selectedSectionIndex = 0;
    this.clearElementSelection();
    // An id asked for in the unit left behind can name an element of the incoming one: generated ids repeat.
    this.requestedElementID.next(null);
    this.requestedSection.next(null);
  }

  updateSelection(pageIndex: number, sectionIndex: number): void {
    this.selectedPageIndex = pageIndex;
    this.selectedSectionIndex = sectionIndex;
  }

  get selectedElements(): Observable<UIElement[]> {
    return this._selectedElements.asObservable();
  }

  getSelectedElements(): UIElement[] {
    return this._selectedElements.value;
  }

  selectElement(event: {
    elementComponent: ElementOverlay | ClozeChildOverlayComponent | TableChildOverlay;
    multiSelect: boolean
  }): void {
    if (!event.multiSelect) {
      this.clearElementSelection();
    }
    this.selectedElementComponents.push(event.elementComponent);
    event.elementComponent.setSelected(true);
    this.publishSelection();
  }

  /** The one way out of here: every change of `selectedElementComponents` ends in this, so the flag and
     the subject cannot describe different selections (#1268). */
  private publishSelection(): void {
    const compoundChildren = this.selectedElementComponents
      .filter(overlayComponent => overlayComponent instanceof ClozeChildOverlayComponent ||
        overlayComponent instanceof TableChildOverlay);
    this.isCompoundChildSelected = compoundChildren.length > 0;
    this.onlyCompoundChildrenSelected = compoundChildren.length > 0 &&
      compoundChildren.length === this.selectedElementComponents.length;
    this.onlyTableChildrenSelected = this.onlyCompoundChildrenSelected &&
      compoundChildren.every(overlayComponent => overlayComponent instanceof TableChildOverlay);
    /* Asked of the overlay by its section, not by its class: a compound child overlay has none, and
       keying on the class would tie this service to the overlay implementation. */
    const knownSections = this.selectedElementComponents
      .map(overlayComponent => ('section' in overlayComponent ? overlayComponent.section : undefined))
      .filter((section): section is Section => !!section);
    this.isSelectionDynamicallyPositioned = this.onlyCompoundChildrenSelected ||
      (knownSections.length > 0 && knownSections.every(section => section.dynamicPositioning));
    this._selectedElements.next(this.selectedElementComponents.map(overlayComponent => overlayComponent.element));
  }

  /** Takes the named elements out of the selection and leaves the rest of it alone -- a delete has no
     reason to unselect what it did not touch, and nothing would re-select it: the overlays that stay
     are not rebuilt. Compound children are named too, because getAllElements reaches them (#1258). */
  deselectElements(elements: UIElement[]): void {
    const goneComponents = this.selectedElementComponents
      .filter(overlayComponent => elements.includes(overlayComponent.element));
    if (goneComponents.length === 0) return;
    goneComponents.forEach(overlayComponent => overlayComponent.setSelected(false));
    this.selectedElementComponents = this.selectedElementComponents
      .filter(overlayComponent => !elements.includes(overlayComponent.element));
    this.publishSelection();
  }

  clearElementSelection(): void {
    this.selectedElementComponents
      .forEach((overlayComponent: ElementOverlay | ClozeChildOverlayComponent | TableChildOverlay) => {
        overlayComponent.setSelected(false);
      });
    this.selectedElementComponents = [];
    this.publishSelection();
  }

  selectPage(index: number) {
    this.clearElementSelection();
    this.selectedPageIndex = index;
    this.selectedSectionIndex = 0;
  }

  selectPreviousPage() {
    this.selectPage(Math.max(this.selectedPageIndex - 1, 0));
  }

  /** Turns to the element's page and section and asks the section rendering it to select it. */
  requestElement(pageIndex: number, sectionIndex: number, elementID: string): void {
    this.selectPage(pageIndex);
    this.selectedSectionIndex = sectionIndex;
    this.requestedElementID.next(elementID);
  }

  /** Turns to the section's page and asks the section to show itself as selected. */
  requestSection(pageIndex: number, sectionIndex: number): void {
    this.selectPage(pageIndex);
    this.selectedSectionIndex = sectionIndex;
    this.requestedSection.next({ pageIndex, sectionIndex });
  }
}
