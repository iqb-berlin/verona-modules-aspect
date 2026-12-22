import {
  Component, Input, OnInit, ChangeDetectionStrategy
} from '@angular/core';
import { UIElement } from 'common/models/elements/element';
import { UIElementType } from 'common/models/ui-element-interfaces';
import { ElementGroupInterface, ElementGroupName } from '../../../models/element-group.interface';

@Component({
  selector: 'aspect-element-group-selection',
  templateUrl: './element-group-selection.component.html',
  styleUrls: ['./element-group-selection.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class ElementGroupSelectionComponent implements OnInit {
  @Input() elementModel!: UIElement;
  @Input() pageIndex!: number;

  groups: ElementGroupInterface[] = [
    { name: 'textInputGroup', types: ['text-field', 'text-area', 'spell-correct', 'text-area-math', 'math-field'] },
    { name: 'mediaPlayerGroup', types: ['audio', 'video'] },
    {
      name: 'inputGroup',
      types: [
        'checkbox', 'slider', 'drop-list', 'radio', 'radio-group-images',
        'dropdown', 'hotspot-image'
      ]
    },
    { name: 'compoundGroup', types: ['cloze', 'likert', 'table'] },
    { name: 'textGroup', types: ['text'] },
    { name: 'interactiveGroup', types: ['image', 'math-table', 'marking-panel'] },
    { name: 'actionGroup', types: ['button', 'trigger'] },
    { name: 'externalAppGroup', types: ['geometry'] },
    { name: 'widgetGroup', types: ['widget-periodic-table', 'widget-molecule-editor'] },
    { name: 'tetfolioGroup', types: ['tetfolio'] }
  ];

  selectedGroup!: ElementGroupName | undefined;

  ngOnInit(): void {
    this.selectedGroup = this.selectGroup(this.elementModel.type);
  }

  private selectGroup(type: UIElementType): ElementGroupName {
    return this.groups.find(group => group.types.includes(type))?.name as ElementGroupName;
  }
}
