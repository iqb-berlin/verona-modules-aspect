import { Audio1StimulusOptions } from 'editor/modules/section-templates/models/stimulus-interfaces';
import {
  Component, EventEmitter, Output, ChangeDetectionStrategy, ChangeDetectorRef
} from '@angular/core';
import { DialogService } from 'editor/src/app/services/dialog.service';

@Component({
  standalone: false,
  selector: 'aspect-editor-audio1-stimulus',
  templateUrl: './audio1-stimulus.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./audio1-stimulus.component.scss']
})
export class Audio1StimulusComponent {
  @Output() validityChange = new EventEmitter<boolean>();

  options: Audio1StimulusOptions = {
    src1: undefined,
    fileName1: undefined,
    maxRuns1: 1,
    text: ''
  };

  constructor(private dialogService: DialogService, private changeDetectorRef: ChangeDetectorRef) { }

  async changeMediaSrc(): Promise<void> {
    const file = await this.dialogService.importAudio();
    if (!file) return;
    this.options.src1 = file.content;
    this.options.fileName1 = file.name;
    this.changeDetectorRef.markForCheck();
    this.validityChange.emit(true);
  }
}
