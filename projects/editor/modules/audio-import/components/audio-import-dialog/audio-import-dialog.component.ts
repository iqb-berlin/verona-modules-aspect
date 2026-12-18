import {
  Component, Inject, OnDestroy, OnInit,
  ChangeDetectionStrategy, ChangeDetectorRef
} from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import {
  Subject, catchError, debounceTime, finalize, from, of, switchMap, takeUntil
} from 'rxjs';
import { MessageService } from 'editor/src/app/services/message.service';
import {
  AUDIO_QUALITIES, AudioImportDialogData, AudioImportOptions, AudioQuality, EncodedAudio
} from 'editor/modules/audio-import/models/audio-import';
import { AudioTranscoder } from 'editor/modules/audio-import/utils/audio-transcoder';
import { AudioTrim } from 'editor/modules/audio-import/utils/audio-trim';
import { AudioWaveform } from 'editor/modules/audio-import/utils/audio-waveform';
import { AudioBitrate } from 'editor/modules/audio-import/utils/audio-bitrate';
import { AUDIO_IMPORT_CONFIG } from 'editor/modules/audio-import/audio-import-config';

/**
 * How long the dialog waits after a change of the options before it encodes again. The controls are
 * discrete, so this only has to catch a few clicks in a row; each encoding is a full pass over the
 * audio and cannot be stopped once it runs.
 */
export const ENCODE_DELAY = 150;

/** How many bars the waveform has, whatever the length of the audio; the picture stretches to its width. */
export const WAVEFORM_COLUMNS = 200;

/**
 * Lets the author hear, trim and size an imported audio before it goes into the unit.
 *
 * The dialog encodes itself and closes with the result: the preview needs the encoded file anyway,
 * and handing back only the options would encode the whole audio a second time on saving. Decoding
 * happens before the dialog opens, so it only ever sees audio the browser could read.
 *
 * Every way out without saving -- the cancel button, Escape, a click beside the dialog -- closes with
 * `undefined`. Escape and the backdrop cannot be given a value of their own, so the button does what
 * they do, and a caller has a single value to check for.
 */
@Component({
  selector: 'aspect-audio-import-dialog',
  templateUrl: './audio-import-dialog.component.html',
  styleUrls: ['./audio-import-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class AudioImportDialogComponent implements OnInit, OnDestroy {
  /**
   * Whether stereo would change anything for this source. Where it would not -- a single channel, two
   * that carry the same signal -- the mono checkbox is ticked and locked rather than left to do nothing:
   * a box whose click changes neither the size nor the channels reads as broken. Worked out once, for
   * the whole file: the import keeps what the author saw when the box was set.
   */
  readonly stereoPossible = AudioTranscoder.offersStereo(this.data.decoded);

  options: AudioImportOptions = {
    noiseFloor: false,
    quality: 'standard',
    channelMode: this.stereoPossible ? 'stereo' : 'mono',
    trim: { start: 0, end: this.data.decoded.duration }
  };

  /**
   * The quality the slider shows: the one encoded, which is the chosen one only where that was open, and
   * the chosen one until its result is there. Held rather than bound as `encoded?.quality`: the slider
   * moves to what was chosen by itself, so a result whose quality equals the one before would change no
   * binding and leave the choice shown in place of what was encoded.
   */
  shownQuality: AudioQuality = this.options.quality;

  /** Every quality in its order; the quality slider's values are indices into it. */
  readonly qualities = AUDIO_QUALITIES;

  /** What the quality slider reads out for its value: the quality's name rather than its index. */
  readonly qualityName = (index: number): string => this.translateService
    .instant(`audioImportDialog.qualities.${AUDIO_QUALITIES[index]}`);

  /** The waveform of the decoded audio, worked out once: the audio does not change while the dialog is open. */
  peaks: number[] = [];

  readonly trimStep = AUDIO_IMPORT_CONFIG.trimStepSeconds;

  /**
   * The bitrate of the picked file, which caps the one it is encoded with; the whole file's, also when
   * trimmed. Shown beside the original's size, since the bitrate of `source` is only a share of it.
   */
  readonly sourceBitrate = AudioBitrate.ofFile(this.data.originalSize, this.data.decoded.duration);

  /** The audio encoded with the options on screen; `null` before the first result and after a failure. */
  encoded: EncodedAudio | null = null;

  /**
   * Whether `encoded` still belongs to an earlier setting. Saving waits for the current one, so what
   * the author heard last is what goes into the unit.
   */
  encodePending: boolean = true;

  private encodeRequested = new Subject<void>();
  private ngUnsubscribe = new Subject<void>();

  constructor(@Inject(MAT_DIALOG_DATA) public data: AudioImportDialogData,
              private messageService: MessageService,
              private translateService: TranslateService,
              private changeDetectorRef: ChangeDetectorRef) { }

  ngOnInit(): void {
    const { decoded } = this.data;
    this.peaks = AudioWaveform.peaks(
      Array.from({ length: decoded.numberOfChannels }, (_, channel) => decoded.getChannelData(channel)),
      WAVEFORM_COLUMNS
    );
    /* `switchMap` drops the answer to a setting that has been overtaken, so an earlier encoding that
       finishes late cannot replace the current one -- and `finalize` aborts it, since dropping the
       answer alone would leave the encoding running beside the next one, and after the dialog has
       closed. Aborting one that has finished does nothing. The options are copied as they are now,
       down to the trim range, since the controls keep writing into the same objects while an encoding
       runs -- the slider's thumbs on every step of a drag. */
    this.encodeRequested
      .pipe(
        debounceTime(ENCODE_DELAY),
        switchMap(() => {
          const abort = new AbortController();
          const options = { ...this.options, trim: { ...this.options.trim } };
          return from(AudioTranscoder.encode(
            this.data.decoded, options, { sourceBitrate: this.sourceBitrate, signal: abort.signal }
          ))
            .pipe(
              catchError(() => {
                this.messageService.showError(this.translateService.instant('audioImportDialog.encodingFailed'));
                return of(null);
              }),
              finalize(() => abort.abort())
            );
        }),
        takeUntil(this.ngUnsubscribe)
      )
      .subscribe(encoded => {
        this.encoded = encoded;
        this.shownQuality = encoded?.quality ?? this.options.quality;
        this.encodePending = false;
        this.changeDetectorRef.markForCheck();
      });
    this.encodeRequested.next();
  }

  ngOnDestroy(): void {
    this.ngUnsubscribe.next();
    this.ngUnsubscribe.complete();
  }

  onOptionsChange(): void {
    this.encodePending = true;
    this.encodeRequested.next();
  }

  onMonoChange(mono: boolean): void {
    this.options.channelMode = mono ? 'mono' : 'stereo';
    this.onOptionsChange();
  }

  onQualityChange(quality: AudioQuality): void {
    this.options.quality = quality;
    this.shownQuality = quality;
    this.onOptionsChange();
  }

  /**
   * A thumb of the trim slider was let go. Before the range is encoded, an end next to the end of the
   * audio is put on it, which the slider's step grid cannot reach, and the minimum length is kept: the
   * slider keeps the thumbs from crossing but not from meeting.
   */
  onTrimChange(moved: 'start' | 'end'): void {
    const { duration } = this.data.decoded;
    this.options.trim = AudioTrim.withMinimumLength(
      AudioTrim.withEndSnapped(this.options.trim, duration, this.trimStep),
      moved, duration, AUDIO_IMPORT_CONFIG.minTrimSeconds
    );
    this.onOptionsChange();
  }
}
