import {
  ChangeDetectorRef, Component, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { fromEvent, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ValueChangeElement } from 'common/models/input-element-interfaces';

@Component({
  selector: 'aspect-image-magnifier',
  templateUrl: './image-magnifier.component.html',
  styleUrls: ['./image-magnifier.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class ImageMagnifierComponent implements OnInit, OnDestroy {
  @Input() image!: HTMLImageElement;
  @Input() imageId!: string;
  @Input() zoom!: number;
  @Input() size!: number;
  @Input() used!: boolean;
  @Output() elementValueChanged = new EventEmitter<ValueChangeElement>();

  left!: number;
  top!: number;
  backgroundPosition!: string;

  private sizeObserver?: ResizeObserver;
  private ngUnsubscribe = new Subject<void>();

  constructor(private changeDetectorRef: ChangeDetectorRef) {}

  /**
   * The template reads the source and the size of the picture from the page, and Angular is not told when
   * they change. In the editor the glass is drawn before the picture is loaded and would stay empty (#1903).
   */
  ngOnInit(): void {
    fromEvent(this.image, 'load')
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe(() => this.changeDetectorRef.markForCheck());
    this.sizeObserver = new ResizeObserver(() => this.changeDetectorRef.detectChanges());
    this.sizeObserver.observe(this.image);
  }

  @HostListener('mousemove', ['$event'])
  onMousemove(event: MouseEvent): void {
    if (!this.used) {
      this.used = true;
      this.elementValueChanged.emit({ id: this.imageId, value: this.used });
    }
    this.left = this.calculateGlassPosition(this.image.width, event.offsetX) - 2;
    this.top = this.calculateGlassPosition(this.image.height, event.offsetY) - 2;
    this.backgroundPosition =
      `-${
        this.calculateBackgroundPosition(this.image.width, event.offsetX)
      }px -${
        this.calculateBackgroundPosition(this.image.height, event.offsetY)
      }px`;
  }

  private calculateGlassPosition(max: number, value: number): number {
    return ((max - this.size) / (max)) * value;
  }

  private calculateBackgroundPosition(max: number, value: number): number {
    return value * this.zoom - (value / max) * this.size;
  }

  ngOnDestroy(): void {
    this.sizeObserver?.disconnect();
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
  }
}
