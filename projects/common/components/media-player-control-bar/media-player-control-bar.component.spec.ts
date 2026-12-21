import {
  ComponentFixture, TestBed, fakeAsync, tick, flush
} from '@angular/core/testing';
import { EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSliderModule } from '@angular/material/slider';
import { BehaviorSubject } from 'rxjs';
import { PropertyGroupGenerators } from 'common/models/elements/property-group-interfaces';
import { MediaPlayerTimeFormatPipe } from 'common/pipes/media-player-time-format.pipe';
import { MediaPlayerControlBarComponent } from './media-player-control-bar.component';

describe('MediaPlayerControlBarComponent', () => {
  let component: MediaPlayerControlBarComponent;
  let fixture: ComponentFixture<MediaPlayerControlBarComponent>;
  let player: HTMLAudioElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        MediaPlayerControlBarComponent,
        MediaPlayerTimeFormatPipe
      ],
      imports: [
        FormsModule,
        MatButtonModule,
        MatIconModule,
        MatSliderModule
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MediaPlayerControlBarComponent);
    component = fixture.componentInstance;
    player = document.createElement('audio');
    component.player = player;
    component.mediaSrc = 'test.mp3';
    component.type = 'audio';
    component.id = 'test-id';
    component.savedPlaybackTime = 0;
    component.playerProperties = PropertyGroupGenerators.generatePlayerProps();
    component.project = 'player';
    component.active = true;
    component.dependencyDissolved = true;
    component.hintDelay = 100;
    component.isLoaded = new BehaviorSubject<boolean>(false);
  });

  /** Lets the media element report a length, as a loaded medium does once its metadata are in. */
  function reportLength(seconds: number): void {
    Object.defineProperty(player, 'duration', { value: seconds, configurable: true });
    player.dispatchEvent(new Event('durationchange'));
  }

  /** Lets the media element report a playing position. */
  function reportPosition(seconds: number): void {
    Object.defineProperty(player, 'currentTime', { value: seconds, writable: true, configurable: true });
    player.dispatchEvent(new Event('timeupdate'));
  }

  function progressBarInput(): HTMLInputElement {
    return fixture.nativeElement.querySelector('mat-slider.duration input');
  }

  // Tests that depend on the delayed init() call ngOnInit directly:
  // its setTimeout is otherwise scheduled through the fixture's NgZone,
  // which is outside the test ProxyZone — fakeAsync/tick cannot flush it.
  it('should initialize with the default volume', fakeAsync(() => {
    component.ngOnInit();
    tick(); // flush delayed init
    expect(component.volume).toBe(component.playerProperties.defaultVolume);
    expect(player.volume).toBe(component.playerProperties.defaultVolume);
  }));

  it('should toggle between rest time and elapsed time mode', () => {
    expect(component.restTimeMode).toBe(true);
    component.toggleTime();
    expect(component.restTimeMode).toBe(false);
    component.toggleTime();
    expect(component.restTimeMode).toBe(true);
  });

  it('should not lower the volume below minVolume', fakeAsync(() => {
    fixture.detectChanges();
    tick();
    component.checkMinVolume(0.1); // minVolume default is 0.2
    expect(component.volume).toBe(0.2);
    component.checkMinVolume(0.5);
    expect(component.volume).toBe(0.5);
  }));

  it('should toggle the volume between minVolume and the last volume', fakeAsync(() => {
    component.ngOnInit();
    tick();
    expect(component.volume).toBe(0.8);
    component.toggleVolume();
    expect(component.volume).toBe(0.2);
    component.toggleVolume();
    expect(component.volume).toBe(0.8);
  }));

  it('should store the position chosen on the progress bar locally while not playing', fakeAsync(() => {
    component.ngOnInit();
    tick();
    reportLength(8);

    component.setProgress(50);

    expect(component.playerCurrentTime).toBe(4);
    flush();
  }));

  // A medium at rest sends no `timeupdate`: the dot followed the drag, the time display stayed behind (#1831).
  it('should show the position chosen on the progress bar while not playing (#1831)', fakeAsync(() => {
    component.ngOnInit();
    tick();
    reportLength(8);
    fixture.detectChanges();

    component.setProgress(50);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.time').textContent.trim()).toBe('-00:04');
    flush();
  }));

  // In minutes with steps of 0.01 the bar of a 5-second medium stopped at 0.08 of 0.0833 (#1831).
  it('should move the progress bar of a short medium to its end (#1831)', fakeAsync(() => {
    component.ngOnInit();
    tick();
    reportLength(5);
    fixture.detectChanges();

    reportPosition(5);
    fixture.detectChanges();
    tick();

    expect(progressBarInput().value).toBe(progressBarInput().max);
    flush();
  }));

  // Handed on as a fraction of minutes, 61 s came out of the time format as 01:00 (#1834).
  it('should show the full remaining time of a medium of whole seconds over a minute (#1834)', fakeAsync(() => {
    component.ngOnInit();
    tick();
    reportLength(61);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.time').textContent.trim()).toBe('-01:01');
    flush();
  }));

  it('should call play on the player element', fakeAsync(() => {
    fixture.detectChanges();
    tick();
    const playSpy = vi.spyOn(player, 'play').mockResolvedValue(undefined);
    component.play();
    flush();
    expect(playSpy).toHaveBeenCalled();
  }));

  it('should call pause on the player element', fakeAsync(() => {
    fixture.detectChanges();
    tick();
    const pauseSpy = vi.spyOn(player, 'pause');
    component.pause();
    expect(pauseSpy).toHaveBeenCalled();
  }));

  it('should update play status when the player starts playing', fakeAsync(() => {
    component.ngOnInit();
    tick();
    const emitSpy = vi.spyOn(component.mediaPlayStatusChanged, 'emit');
    player.dispatchEvent(new Event('playing'));
    expect(component.playing).toBe(true);
    expect(component.started).toBe(true);
    expect(emitSpy).toHaveBeenCalledWith('test-id');
    flush();
  }));

  it('should emit valid status and value when the media ends', fakeAsync(() => {
    component.ngOnInit();
    tick();
    const validSpy = vi.spyOn(component.mediaValidStatusChanged, 'emit');
    const valueSpy = vi.spyOn(component.elementValueChanged, 'emit');
    player.dispatchEvent(new Event('ended'));
    expect(validSpy).toHaveBeenCalledWith('test-id'); // minRuns default is 1
    expect(valueSpy).toHaveBeenCalledWith({ id: 'test-id', value: 1 });
    expect(component.disabled).toBe(true); // maxRuns default is 1
    flush();
  }));

  it('should show the media as stopped when it is paused before its end', fakeAsync(() => {
    component.ngOnInit();
    tick();
    player.dispatchEvent(new Event('playing'));
    const emitSpy = vi.spyOn(component.mediaPlayStatusChanged, 'emit');

    player.dispatchEvent(new Event('pause'));

    expect(component.playing).toBe(false);
    expect(emitSpy).toHaveBeenCalledExactlyOnceWith(null);
    flush();
  }));

  // Firefox renders between `pause` and `ended`; stopping on the first would show the start controls (#1655).
  it('should stay playing until the ended event at the end of the last run', fakeAsync(() => {
    component.ngOnInit();
    tick();
    player.dispatchEvent(new Event('playing'));
    const emitSpy = vi.spyOn(component.mediaPlayStatusChanged, 'emit');
    Object.defineProperty(player, 'ended', { value: true, configurable: true });

    player.dispatchEvent(new Event('pause'));

    expect(component.playing).toBe(true);
    expect(emitSpy).not.toHaveBeenCalled();

    player.dispatchEvent(new Event('ended'));

    expect(component.disabled).toBe(true);
    expect(component.playing).toBe(false);
    expect(emitSpy).toHaveBeenCalledExactlyOnceWith(null);
    flush();
  }));

  it('should stay playing between the runs of a looping media', fakeAsync(() => {
    component.playerProperties.loop = true;
    component.playerProperties.maxRuns = 2;
    component.ngOnInit();
    tick();
    player.dispatchEvent(new Event('playing'));
    const playSpy = vi.spyOn(player, 'play').mockResolvedValue(undefined);
    const emitSpy = vi.spyOn(component.mediaPlayStatusChanged, 'emit');
    Object.defineProperty(player, 'ended', { value: true, configurable: true });

    player.dispatchEvent(new Event('pause'));
    player.dispatchEvent(new Event('ended'));

    expect(playSpy).toHaveBeenCalled();
    expect(component.playing).toBe(true);
    expect(emitSpy).not.toHaveBeenCalled();
    flush();
  }));

  it('should stop a looping media whose restart is refused', fakeAsync(() => {
    component.playerProperties.loop = true;
    component.playerProperties.maxRuns = 2;
    component.ngOnInit();
    tick();
    player.dispatchEvent(new Event('playing'));
    vi.spyOn(player, 'play').mockRejectedValue(new DOMException('refused', 'NotAllowedError'));
    const emitSpy = vi.spyOn(component.mediaPlayStatusChanged, 'emit');
    Object.defineProperty(player, 'ended', { value: true, configurable: true });

    player.dispatchEvent(new Event('pause'));
    player.dispatchEvent(new Event('ended'));
    flush();

    expect(component.playing).toBe(false);
    expect(emitSpy).toHaveBeenCalledExactlyOnceWith(null);
  }));

  it('should show the media as stopped after a run that leaves runs over without loop', fakeAsync(() => {
    component.playerProperties.maxRuns = 2;
    component.ngOnInit();
    tick();
    player.dispatchEvent(new Event('playing'));
    const emitSpy = vi.spyOn(component.mediaPlayStatusChanged, 'emit');
    Object.defineProperty(player, 'ended', { value: true, configurable: true });

    player.dispatchEvent(new Event('pause'));
    player.dispatchEvent(new Event('ended'));

    expect(component.disabled).toBe(false);
    expect(component.playing).toBe(false);
    expect(emitSpy).toHaveBeenCalledExactlyOnceWith(null);
    flush();
  }));

  interface RestSetup {
    type: 'audio' | 'video';
    loop?: boolean;
    maxRuns?: number;
    restored?: boolean;
  }
  const AT_END = { progress: 100, time: '00:00' };
  const AT_START = { progress: 0, time: '-00:05' };

  /**
   * Each way to a resting medium ran through code of its own, and they disagreed: the end only for an
   * audio without loop just played, the start for the others (#1835).
   */
  function itShowsAtRest(media: string, setup: RestSetup, shown: typeof AT_END): void {
    const {
      type, loop = false, maxRuns = 1, restored = false
    } = setup;
    it(`should show ${media} at its ${shown === AT_END ? 'end' : 'start'} (#1835)`, fakeAsync(() => {
      component.type = type;
      component.mediaSrc = type === 'audio' ? 'test.mp3' : '';
      component.videoClicked = new EventEmitter<MouseEvent>();
      component.savedPlaybackTime = restored ? 1 : 0;
      component.playerProperties.loop = loop;
      component.playerProperties.maxRuns = maxRuns;
      component.ngOnInit();
      tick();
      // As in the player, the bar is drawn before the medium reports its length.
      fixture.detectChanges();
      tick();
      reportLength(5);
      if (!restored) {
        reportPosition(5);
        player.dispatchEvent(new Event('ended'));
      }
      tick();
      // An audio without loop has its source taken away once it rests; the element then reports position 0.
      if (type === 'audio' && !loop) {
        reportPosition(0);
      }
      fixture.detectChanges();
      tick();

      // The bar is read as the value it is bound to: after some orders of events, ngModel hands that value
      // to the slider only once the test body is over. The end-to-end tests read the drawn bar.
      expect({
        progress: component.progress,
        time: fixture.nativeElement.querySelector('.time').textContent.trim()
      }).toEqual(shown);
      flush();
    }));
  }

  itShowsAtRest('an audio after its last run', { type: 'audio' }, AT_END);
  itShowsAtRest('a looping audio after its last run', { type: 'audio', loop: true }, AT_END);
  itShowsAtRest('a video after its last run', { type: 'video' }, AT_END);
  itShowsAtRest('an audio restored after its last run', { type: 'audio', restored: true }, AT_END);
  itShowsAtRest('a video restored after its last run', { type: 'video', restored: true }, AT_END);
  itShowsAtRest('an audio with a run left', { type: 'audio', maxRuns: 2 }, AT_START);
  itShowsAtRest('a video with a run left', { type: 'video', maxRuns: 2 }, AT_START);
  itShowsAtRest('an audio restored with a run left', { type: 'audio', maxRuns: 2, restored: true }, AT_START);

  /** Plays one run of a 5-second medium to its end, as the media element reports it. */
  function playRun(): void {
    reportPosition(5);
    player.dispatchEvent(new Event('ended'));
    tick();
  }

  /** Collects every playing time the control bar reports from now on. */
  function reportsFromNow(): unknown[] {
    const reports: unknown[] = [];
    component.elementValueChanged.subscribe(({ value }) => reports.push(value));
    return reports;
  }

  // After its last run the control bar counts one run less than it has reported, and it reported that count
  // again when the unit was left: back in the unit, an audio allowed twice could be played a third time (#1835).
  it('should report no fewer runs than played when it is destroyed after the last of them (#1835)', fakeAsync(() => {
    component.playerProperties.maxRuns = 2;
    component.ngOnInit();
    tick();
    reportLength(5);
    playRun();
    const reports = reportsFromNow();
    playRun();

    fixture.destroy();

    expect([...new Set(reports)]).toEqual([2]);
    flush();
  }));

  // An audio without loop has its source emptied after a run, and the element then reports position 0. Let
  // through by the throttle, that report counted the runs before the last one only (#1835).
  it('should report no fewer runs than played when the emptied audio reports position 0 (#1835)', fakeAsync(() => {
    component.playerProperties.maxRuns = 2;
    component.ngOnInit();
    tick();
    reportLength(5);
    playRun();
    const reports = reportsFromNow();
    playRun();
    tick(5000);

    reportPosition(0);

    expect([...new Set(reports)]).toEqual([2]);
    flush();
  }));

  // Left before its length was known, a restored medium reported `1 + 0 / 0`, which reached the host as null
  // and gave every run back (#1835).
  it('should report nothing when it is destroyed before its length is known (#1835)', fakeAsync(() => {
    component.playerProperties.maxRuns = 2;
    component.savedPlaybackTime = 1;
    component.ngOnInit();
    tick();
    const reports = reportsFromNow();

    fixture.destroy();

    expect(reports).toEqual([]);
    flush();
  }));

  it('should report the stop itself when it is destroyed while playing', () => {
    const emitSpy = vi.spyOn(component.mediaPlayStatusChanged, 'emit');
    component.playing = true;

    fixture.destroy();

    expect(emitSpy).toHaveBeenCalledExactlyOnceWith(null);
  });

  it('should report nothing when it is destroyed while not playing', () => {
    const emitSpy = vi.spyOn(component.mediaPlayStatusChanged, 'emit');

    fixture.destroy();

    expect(emitSpy).not.toHaveBeenCalled();
  });

  /* None of these comes from the template, so the bar has to ask for being drawn itself (#1903). */
  describe('drawing what the medium reports', () => {
    const isShownPlaying = (): boolean => fixture.nativeElement
      .querySelector('.control-button.active-control') !== null;
    const time = (): string => fixture.nativeElement.querySelector('.time').textContent.trim();

    const load = (): void => {
      component.ngOnInit();
      tick();
      reportLength(8);
      fixture.detectChanges();
    };

    it('should show the time while the medium plays', fakeAsync(() => {
      load();
      reportPosition(3);
      fixture.detectChanges();
      expect(time()).toBe('-00:05');
      flush();
    }));

    it('should show the start button as active from the start of the medium to its end', fakeAsync(() => {
      load();
      expect(isShownPlaying()).toBe(false);

      player.dispatchEvent(new Event('playing'));
      fixture.detectChanges();
      expect(isShownPlaying()).toBe(true);

      player.dispatchEvent(new Event('ended'));
      fixture.detectChanges();
      expect(isShownPlaying()).toBe(false);
      flush();
    }));
  });
});
