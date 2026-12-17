// eslint-disable-next-line max-classes-per-file
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  TranslateLoader,
  TranslateModule,
  TranslateService
} from '@ngx-translate/core';
import { PlayerTranslateLoader } from 'player/src/app/classes/player-translate-loader';
import { Input, Component, ChangeDetectionStrategy } from '@angular/core';
import { APIService } from 'common/shared.module';
import { createSpyObj, SpyObj } from 'common/utils/vitest-spy-object';
import { VeronaPostService } from 'player/modules/verona/services/verona-post.service';
import { MetaDataService } from 'player/src/app/services/meta-data.service';
import { WakeLockService } from 'player/src/app/services/wake-lock.service';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let veronaPostService: SpyObj<VeronaPostService>;
  let wakeLockService: SpyObj<WakeLockService>;
  let translateService: TranslateService;
  let playerMetadata: string;

  @Component({
    selector: 'aspect-unit',
    template: '',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
  })
  class UnitMenuStubComponent {
    @Input() isStandalone!: boolean;
  }

  class ApiStubService {
    // eslint-disable-next-line class-methods-use-this
    getResourceURL(): string {
      return 'assets';
    }
  }

  beforeEach(async () => {
    playerMetadata = '{ "id": "aspect-player", "version": "1.0.0" }';
    veronaPostService = createSpyObj<VeronaPostService>(['sendReadyNotification']);
    wakeLockService = createSpyObj<WakeLockService>(['start']);

    await TestBed.configureTestingModule({
      declarations: [
        AppComponent,
        UnitMenuStubComponent
      ],
      imports: [
        TranslateModule.forRoot({
          loader: {
            provide: TranslateLoader,
            useClass: PlayerTranslateLoader
          }
        })
      ],
      providers: [
        TranslateService,
        { provide: APIService, useClass: ApiStubService },
        { provide: VeronaPostService, useValue: veronaPostService },
        { provide: MetaDataService, useValue: { playerMetadata } },
        { provide: WakeLockService, useValue: wakeLockService }
      ]
    })
      .compileComponents();

    translateService = TestBed.inject(TranslateService);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should run standalone outside an iframe', () => {
    expect(component.isStandalone).toBe(window === window.parent);
  });

  it('should set up the German locale', () => {
    expect(translateService.getLangs()).toContain('de');
    expect(translateService.getDefaultLang()).toBe('de');
  });

  it('should report that it is ready together with its metadata', () => {
    expect(veronaPostService.sendReadyNotification).toHaveBeenCalledWith(playerMetadata);
  });

  it('should start keeping the screen awake while media play', () => {
    expect(wakeLockService.start).toHaveBeenCalledTimes(1);
  });

  it('should show the unit', () => {
    expect(fixture.nativeElement.querySelector('aspect-unit')).toBeTruthy();
  });
});
