import {
  Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { ImageProperties } from 'common/models/elements/image';
import { Merged } from 'editor/src/app/modules/properties-panel/models/merged-properties';

@Component({
  selector: 'aspect-image-properties',
  templateUrl: './image-properties.component.html',
  styleUrls: ['./image-properties.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class ImagePropertiesComponent {
  @Input() combinedProperties!: Merged<ImageProperties>;
  @Output() updateModel =
    new EventEmitter<{
      property: keyof ImageProperties;
      value: string | number | boolean | null,
      isInputValid?: boolean | null
    }>();
}
