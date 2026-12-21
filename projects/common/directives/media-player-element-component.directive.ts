import {
  Directive, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild
} from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AudioElement } from 'common/models/elements/audio';
import { VideoElement } from 'common/models/elements/video';
import { ValueChangeElement } from 'common/models/input-element-interfaces';
import {
  MediaPlayerControlBarComponent
} from 'common/components/media-player-control-bar/media-player-control-bar.component';
import { ElementComponent } from './element-component.directive';

@Directive()
export abstract class MediaPlayerElementComponent extends ElementComponent implements OnInit, OnDestroy {
  @Input() savedPlaybackTime!: number;
  @Input() actualPlayingId!: Subject<string | null>;
  @Input() mediaStatusChanged!: Subject<string>;
  @Output() elementValueChanged = new EventEmitter<ValueChangeElement>();
  @Output() mediaPlayStatusChanged = new EventEmitter<string | null>();
  @Output() mediaValidStatusChanged = new EventEmitter<string>();

  @ViewChild(MediaPlayerControlBarComponent) controlBar?: MediaPlayerControlBarComponent;

  abstract elementModel: AudioElement | VideoElement;
  active: boolean = true;
  isLoaded: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  dependencyDissolved!: boolean;
  private ngUnsubscribe = new Subject<void>();

  get timeoutMsg(): string {
    // eslint-disable-next-line @stylistic/max-len
    return `Failed to load media element with alias "${this.elementModel.alias}" and filename "${this.elementModel.fileName}" in time`;
  }

  get mediaDurationNotAvailableMsg(): string {
    // eslint-disable-next-line @stylistic/max-len
    return `Media duration of element with alias "${this.elementModel.alias}" and filename "${this.elementModel.fileName}" is not available`;
  }

  /** Reports to the host that the media did not load in time. Audio and video share the code, as they
   * share the cause and the remedy: a very large file, or a format the browser cannot play. */
  throwTimeoutError(): void {
    this.throwError('MEDIA_TIMEOUT', this.timeoutMsg);
  }

  ngOnInit(): void {
    this.dependencyDissolved = !this.elementModel.player.activeAfterID;
    if (this.actualPlayingId) {
      this.actualPlayingId
        .pipe(takeUntil(this.ngUnsubscribe))
        .subscribe((actualID: string | null): void => this.setActualPlayingMediaId(actualID));
    }
    if (this.mediaStatusChanged) {
      this.mediaStatusChanged
        .pipe(takeUntil(this.ngUnsubscribe))
        .subscribe((id: string): void => this.setActivatedAfterID(id));
    }
  }

  private setActualPlayingMediaId(id: string | null): void {
    this.active = !id || id === this.elementModel.id;
    this.markForCheck();
  }

  private setActivatedAfterID(id: string): void {
    if (!this.dependencyDissolved) {
      this.dependencyDissolved = id === (this.elementModel).player.activeAfterID;
      this.markForCheck();
    }
  }

  /** The control bar gets the player settings as the object the model holds. */
  override markForCheck(): void {
    super.markForCheck();
    this.controlBar?.markForCheck();
  }

  ngOnDestroy(): void {
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
  }
}
