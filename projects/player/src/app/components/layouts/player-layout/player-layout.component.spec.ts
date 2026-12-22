// eslint-disable-next-line max-classes-per-file
import {
  ComponentFixture, fakeAsync, TestBed, tick
} from '@angular/core/testing';
import { AlwaysVisiblePagePipe } from 'player/src/app/pipes/always-visible-page.pipe';
import { ScrollPagesPipe } from 'common/pipes/scroll-pages.pipe';
import {
  Component, Directive, EventEmitter, Input, Output, ChangeDetectionStrategy
} from '@angular/core';
import { By } from '@angular/platform-browser';
import { InputAssistancePreset } from 'common/models/input-element-interfaces';
import { TextInputComponentType } from 'player/src/app/models/text-input-component.type';
import { HasReturnKeyPipe } from 'player/src/app/pipes/has-return-key.pipe';
import { InputAssistanceCustomKeysPipe } from 'player/src/app/pipes/input-assistance-custom-keys.pipe';
import { InputAssistanceCustomStylePipe } from 'player/src/app/pipes/input-assistance-custom-style.pipe';
import { Page } from 'common/models/page';
import { APIService } from 'common/shared.module';
import { PagingMode } from 'player/modules/verona/models/verona';
import { BrowserAnimationsModule, provideAnimations } from '@angular/platform-browser/animations';
import { KeyboardService } from 'player/src/app/services/keyboard.service';
import { KeypadService } from 'player/src/app/services/keypad.service';
import { PlayerLayoutComponent } from './player-layout.component';

describe('PlayerLayoutComponent', () => {
  let component: PlayerLayoutComponent;
  let fixture: ComponentFixture<PlayerLayoutComponent>;
  let keypadService: KeypadService;
  let keyboardService: KeyboardService;

  @Directive({
    selector: '[aspectPlayerState]',
    standalone: false
  })
  class PlayerStateStubDirective {
    @Input() validPages!: Record<string, string>;
    @Input() currentPageIndex!: number;
  }
  class ApiStubService {
    // eslint-disable-next-line class-methods-use-this
    getResourceURL(): string {
      return 'assets';
    }
  }

  @Component({
    selector: 'aspect-pages-layout',
    template: '',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
  })
  class PagesLayoutStubComponent {
    @Input() pages!: Page[];
    @Input() scrollPageMode!: PagingMode;
    @Input() alwaysVisiblePage!: Page | null;
    @Input() scrollPages!: Page[];
    @Input() hasScrollPages!: boolean;
    @Input() alwaysVisiblePagePosition!: 'top' | 'bottom' | 'left' | 'right';
  }

  @Component({
    selector: 'aspect-math-keyboard-container',
    template: '',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
  })
  class MockMathKeyboardContainerComponent {}

  @Component({ selector: 'aspect-keypad', template: '', standalone: false })
  class MockKeypadComponent {
    @Input() preset!: InputAssistancePreset;
    @Input() customStyle!: unknown;
    @Input() customKeys!: string;
    @Input() position!: 'floating' | 'right';
    @Input() hasArrowKeys!: boolean;
    @Input() hasReturnKey!: boolean;
    @Input() hasBackspaceKey!: boolean;
    @Input() keyStyle!: 'round' | 'square';
    @Output() backSpaceClicked = new EventEmitter();
    @Output() keyClicked = new EventEmitter<string>();
    @Output() select = new EventEmitter<string>();
  }

  /** A field that asks for the keypad at the right edge. */
  const field = (hasArrowKeys: boolean): TextInputComponentType => ({
    elementModel: {
      type: 'text-field',
      inputAssistancePreset: 'numbers',
      inputAssistancePosition: 'right',
      inputAssistanceCustomKeys: '',
      hasArrowKeys
    }
  }) as unknown as TextInputComponentType;

  const keypad = (): MockKeypadComponent | undefined => fixture.debugElement
    .query(By.directive(MockKeypadComponent))?.componentInstance;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        PlayerLayoutComponent,
        PagesLayoutStubComponent,
        AlwaysVisiblePagePipe,
        ScrollPagesPipe,
        PlayerStateStubDirective,
        MockMathKeyboardContainerComponent,
        MockKeypadComponent,
        HasReturnKeyPipe,
        InputAssistanceCustomKeysPipe,
        InputAssistanceCustomStylePipe
      ],
      imports: [
        BrowserAnimationsModule
      ],
      providers: [
        provideAnimations(),
        { provide: APIService, useClass: ApiStubService }]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PlayerLayoutComponent);
    component = fixture.componentInstance;
    keypadService = TestBed.inject(KeypadService);
    keyboardService = TestBed.inject(KeyboardService);
    fixture.detectChanges();
  });

  it('should animate a single keypad toggle', fakeAsync(() => {
    keypadService.willToggle.emit(true);

    expect(component.isKeypadAnimationDisabled).toBe(false);
    tick(200);
    expect(component.isKeypadAnimationDisabled).toBe(false);
  }));

  it('should skip the animation of a directly consecutive keypad toggle', fakeAsync(() => {
    keypadService.willToggle.emit(true);
    keypadService.willToggle.emit(false);

    expect(component.isKeypadAnimationDisabled).toBe(true);
    tick(200);
    expect(component.isKeypadAnimationDisabled).toBe(false);
  }));

  it('should animate keypad toggles again after the blocking time', fakeAsync(() => {
    keypadService.willToggle.emit(true);
    tick(200);

    keypadService.willToggle.emit(false);

    expect(component.isKeypadAnimationDisabled).toBe(false);
    tick(200);
  }));

  it('should skip the animation of a directly consecutive keyboard toggle', fakeAsync(() => {
    keyboardService.willToggle.emit(true);
    keyboardService.willToggle.emit(false);

    expect(component.isKeyboardAnimationDisabled).toBe(true);
    tick(200);
    expect(component.isKeyboardAnimationDisabled).toBe(false);
  }));

  // The keypad opens after its pause, outside any event of the layout (#1903).
  it('should show the keypad at the right edge once it opens for a field', () => {
    expect(keypad()).toBeUndefined();

    keypadService.open(document.createElement('input'), field(false));
    fixture.detectChanges();

    expect(keypad()?.position).toBe('right');
  });

  it('should give the keypad the keys of the field it is opened for next', () => {
    keypadService.open(document.createElement('input'), field(false));
    fixture.detectChanges();

    keypadService.open(document.createElement('input'), field(true));
    fixture.detectChanges();

    expect(keypad()?.hasArrowKeys).toBe(true);
  });

  // The pause after a toggle ends outside the layout's view; the next toggle slides again (#1903).
  it('should let the keypad slide again once the pause after a quick toggle is over', fakeAsync(() => {
    keypadService.open(document.createElement('input'), field(false));
    keypadService.willToggle.emit(true);
    keypadService.willToggle.emit(false);
    fixture.detectChanges();
    const keypadHost = (): HTMLElement => fixture.debugElement.query(By.directive(MockKeypadComponent)).nativeElement;
    expect(keypadHost().classList).toContain('ng-animate-disabled');

    tick(200);
    fixture.detectChanges();

    expect(keypadHost().classList).not.toContain('ng-animate-disabled');
  }));

  it('should stop reacting on toggles after destruction', fakeAsync(() => {
    fixture.destroy();

    keypadService.willToggle.emit(true);
    keypadService.willToggle.emit(false);
    keyboardService.willToggle.emit(true);
    keyboardService.willToggle.emit(false);

    expect(component.isKeypadAnimationDisabled).toBe(false);
    expect(component.isKeyboardAnimationDisabled).toBe(false);
  }));
});
