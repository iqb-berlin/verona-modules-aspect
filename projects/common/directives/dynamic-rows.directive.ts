import {
  AfterViewInit,
  ChangeDetectorRef,
  Directive,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges
} from '@angular/core';

@Directive({
  selector: '[dynamicRows]',
  standalone: false
})
export class DynamicRowsDirective implements OnInit, AfterViewInit, OnChanges, OnDestroy {
  @Input() fontSize!: number;
  @Input() expectedCharactersCount!: number;
  /** The part of the measured width that holds no text: the frame of a field that sits inside the
      element measured, as the math field's inside its element (#1703). 0 for a textarea, which is
      measured itself. */
  @Input() frameWidth: number = 0;
  @Output() dynamicRowsChange: EventEmitter<number> = new EventEmitter<number>();

  width = 0;
  observer?: ResizeObserver;

  constructor(
    private elementRef: ElementRef,
    private zone: NgZone,
    private changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.observer = new ResizeObserver(() => {
      this.zone.run(() => {
        this.width = this.elementRef.nativeElement.offsetWidth;
        this.calculateDynamicRows();
      });
    });
    this.observer.observe(this.elementRef.nativeElement);
  }

  ngAfterViewInit(): void {
    this.calculateDynamicRows();
  }

  calculateDynamicRows(): void {
    const averageCharWidth = this.fontSize / 2;
    // An element no wider than its frame, or not measured yet, has no room for text to count rows in.
    if (this.width > this.frameWidth) {
      this.dynamicRowsChange.emit(
        Math.ceil((
          this.expectedCharactersCount * averageCharWidth) /
          (this.width - this.frameWidth)
        )
      );
      this.changeDetectorRef.detectChanges();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.fontSize || changes.expectedCharactersCount) {
      this.calculateDynamicRows();
    }
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
