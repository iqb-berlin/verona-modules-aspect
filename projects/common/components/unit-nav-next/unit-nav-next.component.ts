import {
  Component, EventEmitter, Output, ChangeDetectionStrategy
} from '@angular/core';

@Component({
  selector: 'aspect-unit-nav-next',
  standalone: false,
  templateUrl: './unit-nav-next.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./unit-nav-next.component.scss']
})
export class UnitNavNextComponent {
  @Output() navigate = new EventEmitter();
}
