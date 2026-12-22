import {
  Component, OnDestroy, ChangeDetectionStrategy, signal
} from '@angular/core';
import {
  animate, style, transition, trigger
} from '@angular/animations';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { KeypadService } from '../../../services/keypad.service';
import { KeyboardService } from '../../../services/keyboard.service';

@Component({
  selector: 'aspect-player-layout',
  templateUrl: './player-layout.component.html',
  styleUrls: ['./player-layout.component.scss'],
  animations: [
    trigger('keypadSlideInOut', [
      transition(':enter', [
        style({ width: 0 }),
        animate(200, style({ width: '*' }))
      ]),
      transition(':leave', [
        animate(200, style({ width: 0 }))
      ])
    ]),
    trigger('keyboardSlideInOut', [
      transition(':enter', [
        style({ height: 0 }),
        animate(200, style({ height: '*' }))
      ]),
      transition(':leave', [
        animate(200, style({ height: 0 }))
      ])
    ])
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class PlayerLayoutComponent implements OnDestroy {
  /* Signals, because they are set when a field toggles the aid and again when the pause after it ends, both outside
     this view (#1903). */
  private readonly keypadAnimationDisabled = signal(false);
  private readonly keyboardAnimationDisabled = signal(false);
  private isKeypadToggling: number = 0;
  private isKeyboardToggling: number = 0;
  private ngUnsubscribe = new Subject<void>();

  protected readonly window = window;

  constructor(
    public keypadService: KeypadService,
    public keyboardService: KeyboardService
  ) {
    this.keypadService.willToggle
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe(() => {
        if (!this.isKeypadToggling) {
          this.setIsKeypadToggling(); // to check whether there is a directly consecutive opening and closing
        } else {
          this.isKeypadAnimationDisabled = true;
        }
      });
    this.keyboardService.willToggle
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe(() => {
        if (!this.isKeyboardToggling) {
          this.setIsKeyboardToggling(); // to check whether there is a directly consecutive opening and closing
        } else {
          this.isKeyboardAnimationDisabled = true;
        }
      });
  }

  /** Whether the keypad opens and closes without sliding: so for a toggle that follows one right before it. */
  get isKeypadAnimationDisabled(): boolean {
    return this.keypadAnimationDisabled();
  }

  set isKeypadAnimationDisabled(isDisabled: boolean) {
    this.keypadAnimationDisabled.set(isDisabled);
  }

  /** Whether the keyboard opens and closes without sliding: so for a toggle that follows one right before it. */
  get isKeyboardAnimationDisabled(): boolean {
    return this.keyboardAnimationDisabled();
  }

  set isKeyboardAnimationDisabled(isDisabled: boolean) {
    this.keyboardAnimationDisabled.set(isDisabled);
  }

  setIsKeypadToggling(): void {
    this.isKeypadToggling = window.setTimeout(() => {
      clearTimeout(this.isKeypadToggling);
      this.isKeypadToggling = 0;
      this.isKeypadAnimationDisabled = false;
    }, 200);
  }

  setIsKeyboardToggling(): void {
    this.isKeyboardToggling = window.setTimeout(() => {
      clearTimeout(this.isKeyboardToggling);
      this.isKeyboardToggling = 0;
      this.isKeyboardAnimationDisabled = false;
    }, 200);
  }

  ngOnDestroy(): void {
    if (this.isKeypadToggling) clearTimeout(this.isKeypadToggling);
    if (this.isKeyboardToggling) clearTimeout(this.isKeyboardToggling);
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
  }
}
