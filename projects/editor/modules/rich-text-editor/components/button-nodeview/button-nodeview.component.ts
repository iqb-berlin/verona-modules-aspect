import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AngularNodeViewComponent } from 'ngx-tiptap';

@Component({
  selector: 'aspect-nodeview-button',
  templateUrl: './button-nodeview.component.html',
  styleUrls: ['./button-nodeview.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class ButtonNodeviewComponent extends AngularNodeViewComponent { }
