import {
  Component, Input, Output, EventEmitter,
  ChangeDetectionStrategy
} from '@angular/core';
import { WidgetMoleculeEditorElement } from 'common/models/elements/widget-molecule-editor';
import { WidgetMoleculeEditorCall } from 'common/models/widget-interfaces';
import { ElementComponent } from 'common/directives/element-component.directive';

@Component({
  selector: 'aspect-widget-molecule-editor',
  templateUrl: './widget-molecule-editor.component.html',
  styleUrls: ['./widget-molecule-editor.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class WidgetMoleculeEditorComponent extends ElementComponent {
  @Input() elementModel!: WidgetMoleculeEditorElement;
  @Output() widgetCallEvent = new EventEmitter<WidgetMoleculeEditorCall>();
  WidgetMoleculeEditorElement = WidgetMoleculeEditorElement;

  emitWidgetCall(): void {
    const parameters: WidgetMoleculeEditorCall = {
      bondingType: this.elementModel.bondingType
    };
    this.widgetCallEvent.emit(parameters);
  }
}
