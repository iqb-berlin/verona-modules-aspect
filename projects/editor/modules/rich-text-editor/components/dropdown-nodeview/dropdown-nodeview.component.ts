import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AngularNodeViewComponent } from 'ngx-tiptap';

@Component({
  selector: 'aspect-nodeview-dropdown',
  templateUrl: './dropdown-nodeview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class DropdownNodeviewComponent extends AngularNodeViewComponent { }
