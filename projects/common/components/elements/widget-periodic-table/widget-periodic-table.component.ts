import {
  Component, Input, Output, EventEmitter,
  ChangeDetectionStrategy
} from '@angular/core';
import { WidgetPeriodicTableElement } from 'common/models/elements/widget-periodic-table';
import { WidgetPeriodicTableCall } from 'common/models/widget-interfaces';
import { ElementComponent } from 'common/directives/element-component.directive';

@Component({
  selector: 'aspect-widget-periodic-table',
  templateUrl: './widget-periodic-table.component.html',
  styleUrls: ['./widget-periodic-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class WidgetPeriodicTableComponent extends ElementComponent {
  @Input() elementModel!: WidgetPeriodicTableElement;
  @Output() widgetCallEvent = new EventEmitter<WidgetPeriodicTableCall>();
  WidgetPeriodicTableElement = WidgetPeriodicTableElement;

  emitWidgetCall(): void {
    const parameters: WidgetPeriodicTableCall = {
      showInfoOrder: this.elementModel.showInfoOrder,
      showInfoENeg: this.elementModel.showInfoENeg,
      showInfoAMass: this.elementModel.showInfoAMass,
      showInfoName: this.elementModel.showInfoName,
      showInfoSymbol: this.elementModel.showInfoSymbol,
      highlightBlocks: this.elementModel.highlightBlocks,
      closeOnSelection: this.elementModel.closeOnSelection,
      maxNumberOfSelections: this.elementModel.maxNumberOfSelections
    };
    this.widgetCallEvent.emit(parameters);
  }
}
