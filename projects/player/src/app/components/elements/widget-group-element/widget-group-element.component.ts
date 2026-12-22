import {
  AfterViewInit, Component, OnDestroy, OnInit, ViewChild,
  ChangeDetectionStrategy
} from '@angular/core';
import { ElementComponent } from 'common/directives/element-component.directive';
import { VeronaPostService } from 'player/modules/verona/services/verona-post.service';
import { VeronaSubscriptionService } from 'player/modules/verona/services/verona-subscription.service';
import { VopWidgetReturn, WidgetType } from 'player/modules/verona/models/verona';
import { Subject, Subscription } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ValueChangeElement } from 'common/models/input-element-interfaces';
import { WidgetPeriodicTableCall, WidgetMoleculeEditorCall } from 'common/models/widget-interfaces';
import { WidgetPeriodicTableElement } from 'common/models/elements/widget-periodic-table';
import {
  WidgetMoleculeEditorElement
} from 'common/models/elements/widget-molecule-editor';
import { StringUtils } from 'player/src/app/classes/string-utils';
import { UnitStateService } from '../../../services/unit-state.service';
import { ElementGroupDirective } from '../../../directives/element-group.directive';
import { ElementModelElementCodeMappingService } from '../../../services/element-model-element-code-mapping.service';

@Component({
  selector: 'aspect-widget-group-element',
  templateUrl: './widget-group-element.component.html',
  styleUrls: ['./widget-group-element.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class WidgetGroupElementComponent
  extends ElementGroupDirective implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('elementComponent') elementComponent!: ElementComponent;
  WidgetPeriodicTableElement!: WidgetPeriodicTableElement;
  WidgetMoleculeEditorElement!: WidgetMoleculeEditorElement;

  private ngUnsubscribe: Subject<void> = new Subject();
  private widgetReturnSubscription?: Subscription;
  private currentCallId?: string;

  constructor(
    public unitStateService: UnitStateService,
    public veronaPostService: VeronaPostService,
    private veronaSubscriptionService: VeronaSubscriptionService,
    private elementModelElementCodeMappingService: ElementModelElementCodeMappingService
  ) {
    super();
  }

  ngOnInit(): void {
    const mappedValue = this.elementModelElementCodeMappingService
      .mapToElementModelValue(
        this.unitStateService.getElementCodeById(this.elementModel.id)?.value, this.elementModel
      );
    (this.elementModel as WidgetPeriodicTableElement | WidgetMoleculeEditorElement).state =
      mappedValue as string | null;
  }

  ngAfterViewInit(): void {
    const initialValue = ElementModelElementCodeMappingService.mapToElementCodeValue(
      (this.elementModel as WidgetPeriodicTableElement | WidgetMoleculeEditorElement).state,
      this.elementModel.type);
    this.registerAtUnitStateService(
      this.elementModel.id,
      this.elementModel.alias,
      initialValue,
      this.elementComponent,
      this.pageIndex);
  }

  /**
   * Calls the widget, under the call id still open if the last call has had no answer yet. A host need not
   * show the widget modally -- the test center does not since 19.1 -- so the button can be pressed again
   * while the widget is open, and the host answers the call it opened the widget for. With a new id per
   * press, that answer was dropped (#1938). The id stays one of this element's own, so an answer to the call
   * of another widget element still does not land here (#1085); once an answer has come, the next call gets
   * a new one.
   */
  applyWidgetCall(
    event: WidgetPeriodicTableCall | WidgetMoleculeEditorCall, widgetType: WidgetType
  ): void {
    this.currentCallId ??= `${this.elementModel.alias}-${crypto.randomUUID()}`;
    this.sendWidgetCallEvent(event, widgetType);
    this.subscribeToWidgetReturn();
  }

  private sendWidgetCallEvent(
    event: WidgetPeriodicTableCall | WidgetMoleculeEditorCall, widgetType: WidgetType
  ): void {
    const currentState =
      (this.elementModel as WidgetPeriodicTableElement | WidgetMoleculeEditorElement).state;

    this.veronaPostService.sendVopWidgetCall({
      callId: this.currentCallId,
      widgetType,
      // The widget specifications (verona-interfaces.github.io, widget-docs) write yes and no as "1" and "0"
      parameters: Object.entries(event)
        .map(([key, value]) => ({
          key: StringUtils.camelCaseToUpperSnakeCase(key),
          value: typeof value === 'boolean' ? String(Number(value)) : String(value)
        })),
      ...(currentState ?
        { state: currentState as string } : {})
    });
  }

  private subscribeToWidgetReturn(): void {
    if (this.widgetReturnSubscription) {
      this.widgetReturnSubscription.unsubscribe();
    }
    this.widgetReturnSubscription = this.veronaSubscriptionService.vopWidgetReturn
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe((message: VopWidgetReturn) => {
        this.handleWidgetReturnMessage(message);
      });
  }

  private handleWidgetReturnMessage(message: VopWidgetReturn): void {
    if (message.callId !== this.currentCallId) return;
    this.currentCallId = undefined;
    /* `state` is an optional string in the Verona spec, and it arrives by postMessage unchecked. An
       empty one is a state like any other: the periodic table sends '' once every symbol is
       deselected. A return that brings the state it was called with changes nothing, and an unset
       state counts as '' for that -- confirming an unanswered widget without choosing anything keeps
       it unanswered (#1465). */
    const previousState =
      (this.elementModel as WidgetPeriodicTableElement | WidgetMoleculeEditorElement).state ?? '';
    /* A periodic table that is only there to look at has no answer, and its variable says so (#1488).
       A widget that still reads 0 as unlimited lets a selection through all the same. */
    const viewOnly = this.elementModel instanceof WidgetPeriodicTableElement && this.elementModel.isViewOnly();
    if (!viewOnly && typeof message.state === 'string' && message.state !== previousState) {
      (this.elementModel as WidgetPeriodicTableElement | WidgetMoleculeEditorElement).state =
        message.state;
      this.elementComponent.markForCheck();

      this.changeElementCodeValue({
        id: this.elementModel.id,
        value: message.state
      });
    }
    this.widgetReturnSubscription?.unsubscribe();
    this.widgetReturnSubscription = undefined;
  }

  changeElementCodeValue(value: ValueChangeElement): void {
    this.unitStateService.changeElementCodeValue({
      id: value.id,
      value: ElementModelElementCodeMappingService
        .mapToElementCodeValue(value.value, this.elementModel.type)
    });
  }

  ngOnDestroy(): void {
    if (this.widgetReturnSubscription) {
      this.widgetReturnSubscription.unsubscribe();
    }
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
  }
}
