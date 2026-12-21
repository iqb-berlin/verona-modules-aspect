import {
  ChangeDetectorRef, OnInit, OnChanges, OnDestroy, Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import {
  BehaviorSubject,
  fromEvent, Subject, tap, throttleTime
} from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { PlayerProperties } from 'common/models/elements/property-group-interfaces';
import { ValueChangeElement } from 'common/models/input-element-interfaces';

@Component({
  selector: 'aspect-media-player-control-bar',
  templateUrl: './media-player-control-bar.component.html',
  styleUrls: ['./media-player-control-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class MediaPlayerControlBarComponent implements OnInit, OnChanges, OnDestroy {
  @Input() player!: HTMLVideoElement | HTMLAudioElement;
  @Input() mediaSrc!: string;
  @Input() type!: 'video' | 'audio';
  @Input() id!: string;
  @Input() savedPlaybackTime!: number;
  @Input() playerProperties!: PlayerProperties;
  @Input() project!: 'player' | 'editor';
  @Input() active!: boolean;
  @Input() dependencyDissolved!: boolean;
  @Input() hintDelay!: number;
  @Input() backgroundColor: string = '#f1f1f1';
  @Input() isLoaded!: BehaviorSubject<boolean>;
  @Input() videoClicked!: EventEmitter<MouseEvent>;
  @Output() elementValueChanged = new EventEmitter<ValueChangeElement>();
  @Output() mediaValidStatusChanged = new EventEmitter<string>();
  @Output() mediaPlayStatusChanged = new EventEmitter<string | null>();
  @Output() hintDelayInitialized = new EventEmitter<string>();
  @Output() mediaDurationNotAvailable = new EventEmitter<void>();

  /* All times in seconds. `duration`, `currentTime` and `currentRestTime` are what the time display shows. */
  duration: number = 0;
  playerDuration: number = 0;
  playerCurrentTime: number = 0;
  currentTime: number = 0;
  currentRestTime: number = 0;
  /**
   * Where the progress bar stands, in percent of the media's length. The bar counts in percent rather than
   * in time so that its end is one of its steps whatever the length: counted in minutes with steps of 0.01,
   * that is 0.6 s, a 5-second audio could not get past 96 % (#1831).
   */
  progress: number = 0;
  started: boolean = false;
  playing: boolean = false;
  pausing: boolean = false;
  runCounter: number = 0;
  lastVolume: number = 0;
  volume: number = 0;
  restTimeMode: boolean = true;
  displayHint: boolean = false;
  disabled: boolean = true;
  playbackTime: number = 0;
  valid: boolean = false;
  muted: boolean = false;
  durationErrorTimeoutId: number | null = null;

  hintTimeOutId: number | null = null;

  private ngUnsubscribe = new Subject<void>();

  constructor(private changeDetectorRef: ChangeDetectorRef) {}

  ngOnInit(): void {
    if (this.mediaSrc) {
      setTimeout(() => this.init()); // audios are not loaded in time (ipad has problem with loading many audios)
    } else {
      this.init(); // videos
      this.subscribeToVideoClick();
    }
  }

  private subscribeToVideoClick(): void {
    this.videoClicked
      .pipe(takeUntil(this.ngUnsubscribe))
      .subscribe(() => {
        if (!this.disabled && this.active && this.dependencyDissolved) {
          this.play();
        }
      });
  }

  private init(): void {
    this.setPlayerSrc(this.mediaSrc);
    this.playbackTime = this.savedPlaybackTime || this.playerProperties.playbackTime;
    this.started = this.playbackTime > 0;
    this.runCounter = Math.floor(this.playbackTime);
    this.player.ondurationchange = () => this.initTimeValues();
    fromEvent(this.player, 'timeupdate')
      .pipe(
        takeUntil(this.ngUnsubscribe),
        tap(() => {
          this.onTimeUpdate();
        }),
        throttleTime(5000)
      )
      .subscribe(() => this.sendPlaybackTime());
    this.player.onpause = () => {
      // At the end of the media `ended` follows and decides whether it stops or loops. Firefox renders
      // between the two events, so stopping here would show the start controls for a frame (#1655).
      if (this.player.ended) {
        return;
      }
      this.setStopped();
    };
    this.player.onplaying = () => {
      this.playing = true;
      this.pausing = false;
      this.started = true;
      this.displayHint = false;
      this.mediaPlayStatusChanged.emit(this.id);
      this.markForCheck();
    };
    this.player.onended = () => {
      this.checkValidState(this.runCounter + 1);
      this.setPlaybackTime(this.runCounter + 1);
      this.sendPlaybackTimeChanged(this.playbackTime);
      this.playerCurrentTime = 0;
      const runsLeft = !this.checkDisabledState(this.runCounter + 1);
      if (runsLeft) {
        this.runCounter += 1;
      }
      this.showPosition(this.positionAtRest());
      if (runsLeft && this.playerProperties.loop) {
        this._play();
        return;
      }
      this.setStopped();
    };
    this.player.onvolumechange = (() => {
      this.volume = this.player.volume;
      this.muted = !this.volume;
      this.player.muted = this.muted;
      this.markForCheck();
    });
    this.volume = this.playerProperties.defaultVolume;
    this.muted = !this.volume;
    this.lastVolume = this.volume;
    this.player.volume = this.volume;
    this.player.muted = this.muted;
    this.markForCheck();
  }

  ngOnChanges(): void {
    if (this.project !== 'editor' && this.dependencyDissolved) {
      this.initHint();
    }
  }

  /**
   * Has the bar drawn again. What it shows comes from events of the media and from timers, none of which are
   * the template's, and its settings are changed in place by the editor (#1903).
   */
  markForCheck(): void {
    this.changeDetectorRef.markForCheck();
  }

  play(): void {
    this._play();
  }

  pause(): void {
    this.sendPlaybackTime();
    this.player.pause();
  }

  checkMinVolume(volume: number): void {
    this.volume = volume < this.playerProperties.minVolume ? this.playerProperties.minVolume : volume;
    this.player.volume = this.volume;
  }

  setProgress(progress: number): void {
    const seconds = (progress / 100) * this.playerDuration;
    if (this.playing) {
      this.player.currentTime = seconds;
    } else {
      this.playerCurrentTime = seconds;
      // A medium at rest sends no `timeupdate` that would show the new position.
      this.showPosition(seconds);
    }
  }

  toggleTime(): void {
    this.restTimeMode = !this.restTimeMode;
  }

  toggleVolume(): void {
    if (this.volume > this.playerProperties.minVolume) {
      this.lastVolume = this.volume;
      this.volume = this.playerProperties.minVolume;
    } else {
      this.volume = this.lastVolume;
    }
    this.player.volume = this.volume;
  }

  private checkValidState(runCounter: number): boolean {
    this.valid = this.playerProperties.minRuns === 0 ? true : runCounter >= this.playerProperties.minRuns;
    if (this.valid) {
      this.mediaValidStatusChanged.emit(this.id);
    }
    return this.valid;
  }

  private checkDisabledState(runCounter: number): boolean {
    this.disabled = !this.playerProperties.maxRuns ? false : this.playerProperties.maxRuns <= runCounter;
    return this.disabled;
  }

  private onTimeUpdate(): void {
    const playerDuration = this.player.duration;
    // sometimes medias change their duration
    if ((playerDuration !== Infinity) && playerDuration && playerDuration > this.playerDuration) {
      this.playerDuration = playerDuration;
      this.duration = this.playerDuration;
    }
    this.playerCurrentTime = this.player.currentTime;
    this.showPosition(this.playerCurrentTime || this.positionAtRest());
  }

  /** Shows the media at the given second, in the time display and on the progress bar. */
  private showPosition(seconds: number): void {
    this.currentTime = seconds;
    this.currentRestTime = Math.max(this.playerDuration - seconds, 0);
    this.progress = this.playerDuration ? (seconds / this.playerDuration) * 100 : 0;
    this.markForCheck();
  }

  /**
   * Where the media is shown while it has no position of its own: after its runs or emptied between them.
   * Once the last run is over that is its end, otherwise the position the playing time stored — the
   * start of the next run, or where a restored run stopped. Before, it depended on the way there: the
   * end only for an audio without loop that had just been played, the start for a video, a loop and a
   * restored unit (#1835).
   */
  private positionAtRest(): number {
    return this.disabled ? this.playerDuration : this.getPlayerCurrentTime();
  }

  private initHint(): void {
    if (this.playerProperties.showHint && !this.hintTimeOutId && !this.started) {
      this.hintDelayInitialized.emit(this.id);
      this.hintTimeOutId = window.setTimeout(() => {
        if (!this.started && this.dependencyDissolved) {
          this.displayHint = true;
          this.markForCheck();
        }
      }, this.hintDelay);
    }
  }

  /** Shows the media as stopped and makes the other media of the unit playable again. */
  private setStopped(): void {
    this.playing = false;
    this.pausing = true;
    this.markForCheck();
    this.mediaPlayStatusChanged.emit(null);
    setTimeout(() => this.setPlayerSrc(''));
  }

  private _play(): void {
    this.setPlayerSrc(this.mediaSrc);
    this.player.play()
      .then(() => {
        setTimeout(() => this.sendPlaybackTimeWithDelay(0));
      })
      // Between the runs of a loop the media is still shown as playing; a refused restart has to stop it.
      .catch(() => this.setStopped());
  }

  private sendPlaybackTimeWithDelay(delay: number): void {
    setTimeout(() => {
      if (this.playerCurrentTime) {
        this.sendPlaybackTime();
      } else if (delay < 1000) {
        this.sendPlaybackTimeWithDelay(delay + 100);
      }
    }, delay);
  }

  /**
   * Reports how far the media has been played: the finished runs plus the part of the current one.
   * Nothing is reported while the controls are locked. Before the length is known, the stored playing time
   * is all there is, and `runCounter + 0 / 0` would go out as `null`. After the last allowed run `onended`
   * has reported every run, while `runCounter` does not count the last one: a report then, as when the unit
   * is left (`ngOnDestroy`), would grant one run more on return (#1835).
   */
  private sendPlaybackTime() {
    if (this.disabled) {
      return;
    }
    if (this.playerCurrentTime > 0 || this.runCounter > 0) {
      this.setPlaybackTime(this.runCounter + this.playerCurrentTime / this.playerDuration);
      this.sendPlaybackTimeChanged(this.playbackTime);
    }
  }

  private sendPlaybackTimeChanged(playBackTime: number) {
    this.elementValueChanged.emit({
      id: this.id,
      value: playBackTime
    });
  }

  private setPlaybackTime(playbackTime: number): void {
    this.playbackTime = playbackTime;
  }

  private getPlayerCurrentTime(): number {
    return (this.playbackTime - this.runCounter) * this.playerDuration;
  }

  private initTimeValues(): void {
    if (!this.duration) {
      const playerDuration = this.player.duration;
      if ((playerDuration !== Infinity) && playerDuration) {
        this.playerDuration = playerDuration;
        this.duration = this.playerDuration;
        this.playerCurrentTime = this.getPlayerCurrentTime();
        this.player.currentTime = this.playerCurrentTime;
        this.checkDisabledState(this.runCounter);
        this.showPosition(this.playerCurrentTime || this.positionAtRest());
        this.checkValidState(this.runCounter);
        this.sendPlaybackTime();
        this.clearDurationErrorTimeOut();
        this.isLoaded.next(true);
        setTimeout(() => this.setPlayerSrc(''));
      } else {
        this.duration = 0;
        this.runCounter = 0;
        this.markForCheck();
        this.durationErrorTimeoutId = window.setTimeout(() => {
          if (this.duration === 0) {
            this.isLoaded.next(true);
            this.mediaDurationNotAvailable.emit();
          }
        }, 3000);
      }
    }
  }

  private clearDurationErrorTimeOut(): void {
    if (this.durationErrorTimeoutId !== null) {
      clearTimeout(this.durationErrorTimeoutId);
      this.durationErrorTimeoutId = null;
    }
  }

  private setPlayerSrc(src: string): void {
    if (this.playerProperties.loop) { // when looping audios we need to set the src every time
      if (src && this.mediaSrc && this.player.src !== src) {
        this.player.src = src;
        this.player.currentTime = this.playerCurrentTime;
      }
    } else if (this.player.src !== src && this.mediaSrc) {
      this.player.src = src;
      this.player.currentTime = this.playerCurrentTime;
    }
  }

  ngOnDestroy(): void {
    this.clearDurationErrorTimeOut();
    // The `pause` event that would report the stop arrives after this output is torn down.
    if (this.playing) {
      this.mediaPlayStatusChanged.emit(null);
    }
    this.pause();
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
  }
}
