import {
  Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { CheckboxProperties } from 'common/models/elements/checkbox';
import { Merged } from 'editor/src/app/modules/properties-panel/models/merged-properties';
import { DialogService } from 'editor/src/app/services/dialog.service';
import { UnitService } from 'editor/src/app/services/unit.service';

/**
 * The three controls that belong to the checkbox alone: an image in place of the text label, the
 * preset value and whether a checked box crosses its label out.
 *
 * Corresponds exactly to `CheckboxProperties`, so the property names are checked on both sides.
 * `imgSrc` here is the element's own image, not `PlayerProperties.imgSrc`.
 *
 * The three sat far apart in `element-model-properties`, but nothing the checkbox also renders sat
 * between them, so collecting them here leaves the rendered order untouched.
 */
@Component({
  selector: 'aspect-checkbox-properties',
  templateUrl: './checkbox-properties.component.html',
  styleUrls: ['./checkbox-properties.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class CheckboxPropertiesComponent {
  @Input() combinedProperties!: Merged<CheckboxProperties>;
  @Output() updateModel =
    new EventEmitter<{ property: keyof CheckboxProperties; value: string | boolean | null }>();

  constructor(public unitService: UnitService, public dialogService: DialogService) { }

  async changeImgSrc(): Promise<void> {
    const file = await this.dialogService.importImage();
    if (file) {
      this.updateModel.emit({ property: 'imgSrc', value: file.content });
    }
  }

  /** Takes the image out again: the checkbox shows its text label, which the image never replaced in
      the element, and the coding read all along (#1887). */
  removeImgSrc(): void {
    this.updateModel.emit({ property: 'imgSrc', value: null });
  }

  /** Sends the image that is already there through the compression dialog (#1378). */
  async compressImgSrc(): Promise<void> {
    const compressed = await this.dialogService.compressEmbeddedImage(this.combinedProperties.imgSrc as string);
    if (compressed) this.updateModel.emit({ property: 'imgSrc', value: compressed });
  }
}
