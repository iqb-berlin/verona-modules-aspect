import {
  Component, EventEmitter, Input,
  ChangeDetectionStrategy
} from '@angular/core';
import { Markable } from 'player/src/app/models/markable.interface';
import { BehaviorSubject } from 'rxjs';
import { MarkingRange } from 'common/models/marking-data';

@Component({
  selector: 'aspect-markables-container',
  standalone: false,
  templateUrl: './markables-container.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './markables-container.component.scss'
})
export class MarkablesContainerComponent {
  @Input() selectedColor!: BehaviorSubject<string | undefined>;
  @Input() markables!: Markable[];
  @Input() markingRange!: BehaviorSubject<MarkingRange | null> | null;
  @Input() markablesChange: EventEmitter<void> = new EventEmitter<void>();
  @Input() allMarkables!: Markable[];

  onColorChange() {
    this.markablesChange.emit();
  }
}
