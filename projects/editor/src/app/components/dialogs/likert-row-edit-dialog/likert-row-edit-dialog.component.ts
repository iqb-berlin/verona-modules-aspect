import {
  Component, Inject, ChangeDetectionStrategy, ChangeDetectorRef
} from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { LikertRowElement } from 'common/models/elements/likert-row';
import { TextLabel } from 'common/models/label-interfaces';
import { DialogService } from 'editor/src/app/services/dialog.service';
import { VariableAlias } from 'common/utils/variable-alias';
import { IDService } from 'editor/src/app/services/id.service';

@Component({
  selector: 'aspect-likert-row-edit-dialog',
  templateUrl: './likert-row-edit-dialog.component.html',
  styleUrls: ['./likert-row-edit-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class LikertRowEditDialogComponent {
  /** The one place the rule for ids and aliases is written down. */
  readonly aliasPattern = VariableAlias.PATTERN_SOURCE;

  /** Set while the typed alias is held by someone else, regardless of letter case. Asked here rather than after
      saving: refused then, a new row would go with the image and the label just entered (#1507). */
  isAliasTaken: boolean = false;

  constructor(@Inject(MAT_DIALOG_DATA) public data: { row: LikertRowElement, options: TextLabel[] },
              private dialogService: DialogService,
              private idService: IDService,
              private changeDetectorRef: ChangeDetectorRef) { }

  checkAliasAvailability(alias: string): void {
    this.isAliasTaken = !this.idService.isAliasAvailable(alias, this.data.row.alias);
  }

  newLikertRow = new LikertRowElement({
    ...this.data.row,
    rowLabel: { ...this.data.row.rowLabel }
  });

  async loadImage(): Promise<void> {
    const file = await this.dialogService.importImage();
    if (file) {
      this.newLikertRow.rowLabel.imgSrc = file.content;
      this.newLikertRow.rowLabel.imgFileName = file.name;
      this.changeDetectorRef.markForCheck();
    }
  }

  /** Sends the image that is already in the label through the compression dialog (#1378). */
  async compressImage(): Promise<void> {
    const compressed = await this.dialogService.compressEmbeddedImage(this.newLikertRow.rowLabel.imgSrc as string);
    if (compressed) {
      this.newLikertRow.rowLabel.imgSrc = compressed;
      this.changeDetectorRef.markForCheck();
    }
  }
}
