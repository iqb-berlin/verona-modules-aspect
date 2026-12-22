import {
  ChangeDetectorRef, Directive, inject, OnDestroy
} from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { UnitService } from 'editor/src/app/services/unit.service';

/**
 * The base of the components that show pages, sections or anything else of the unit: the canvas, its menus and the
 * element bar.
 *
 * The unit is changed in place, so such a component keeps the very objects it was handed, and as an `OnPush`
 * component it would go on showing what they held before. It is therefore drawn again with every change of the unit
 * (#1903).
 */
@Directive()
export abstract class UnitDependentComponent implements OnDestroy {
  protected readonly changeDetectorRef = inject(ChangeDetectorRef);
  protected readonly ngUnsubscribe = new Subject<void>();

  constructor() {
    inject(UnitService).unitChanged
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe(() => this.changeDetectorRef.markForCheck());
  }

  ngOnDestroy(): void {
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
  }
}
