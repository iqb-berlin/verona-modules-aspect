import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  standalone: false,
  selector: 'aspect-editor-text2-wizard-dialog',
  templateUrl: './text3-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./text3-dialog.component.scss']
})
export class Text3WizardDialogComponent {
  text1: string = '';
  text2: string = '';
  text3: string = '';
  text4: string = '';
  text5: string = '';
}
