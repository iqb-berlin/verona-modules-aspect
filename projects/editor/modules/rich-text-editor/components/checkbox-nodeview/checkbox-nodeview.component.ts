import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AngularNodeViewComponent } from 'ngx-tiptap';

@Component({
  selector: 'aspect-nodeview-checkbox',
  templateUrl: './checkbox-nodeview.component.html',
  styleUrls: ['./checkbox-nodeview.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class CheckboxNodeviewComponent extends AngularNodeViewComponent { }
