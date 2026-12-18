import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'aspect-sanitization-dialog',
  templateUrl: './sanitization-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class SanitizationDialogComponent { }
