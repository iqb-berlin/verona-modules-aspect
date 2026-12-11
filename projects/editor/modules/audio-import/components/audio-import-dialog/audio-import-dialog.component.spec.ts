import { ApplicationRef } from '@angular/core';
import {
  ComponentFixture, TestBed, fakeAsync, flush, tick
} from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatTooltip } from '@angular/material/tooltip';
import { By } from '@angular/platform-browser';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MessageService } from 'editor/src/app/services/message.service';
import { AudioImportModule } from 'editor/modules/audio-import/audio-import.module';
import {
  AudioImportDialogData, AudioImportOptions, EncodedAudio
} from 'editor/modules/audio-import/models/audio-import';
import { AudioTranscoder } from 'editor/modules/audio-import/utils/audio-transcoder';
import { AudioWaveform } from 'editor/modules/audio-import/utils/audio-waveform';
import { AudioWaveformComponent } from '../audio-waveform/audio-waveform.component';
import { AudioPlayButtonComponent } from '../audio-play-button/audio-play-button.component';
import { AudioImportDialogComponent, ENCODE_DELAY, WAVEFORM_COLUMNS } from './audio-import-dialog.component';

/* `AudioTranscoder.encode` is replaced throughout: what it produces is its own spec's business. This
   one is about when the dialog asks for an encoding, with which options, and which answer it keeps. */
describe('AudioImportDialogComponent', () => {
  let fixture: ComponentFixture<AudioImportDialogComponent>;
  let dialogRef: { close: ReturnType<typeof vi.fn> };
  let messageService: { showError: ReturnType<typeof vi.fn> };
  /** `numberOfChannels` channels of `seconds`, with `signals[channel]` on each and silence on the rest. */
  const withSignals = (
    numberOfChannels: number, signals: Float32Array<ArrayBuffer>[], seconds: number = 1
  ): AudioBuffer => {
    const audio = new AudioBuffer({ numberOfChannels, length: seconds * 48000, sampleRate: 48000 });
    signals.forEach((samples, channel) => audio.copyToChannel(samples, channel));
    return audio;
  };
  const tone = (seconds: number = 1, period: number = 10): Float32Array<ArrayBuffer> => Float32Array
    .from({ length: seconds * 48000 }, (_, i) => 0.5 * Math.sin(i / period));
  /* Two channels with a tone of their own each, so that stereo is worth keeping. */
  const decoded = withSignals(2, [tone(10), tone(10, 11)], 10);
  const defaults: AudioImportOptions = {
    noiseFloor: false, quality: 'standard', channelMode: 'stereo', trim: { start: 0, end: 10 }
  };

  /** An encoded audio whose data URL is `length` characters long, which is what the dialog shows as its size. */
  const encodedAudio = (length: number, channelCount: 1 | 2 = 1, more: Partial<EncodedAudio> = {}): EncodedAudio => ({
    content: `data:audio/webm;base64,${'A'.repeat(length - 'data:audio/webm;base64,'.length)}`,
    channelCount,
    quality: 'standard',
    bitrates: {
      source: null, standard: 64000, high: 96000, max: 112000
    },
    bitrate: 64000,
    bitrateAtMinimum: false,
    ...more
  });
  /** 100000 bytes over the ten seconds of `decoded`. */
  const context = { sourceBitrate: 80000, signal: expect.any(AbortSignal) };

  /** A promise the test settles by hand, to decide in which order encodings finish. */
  const deferred = () => {
    let resolve!: (value: EncodedAudio) => void;
    const promise = new Promise<EncodedAudio>(res => { resolve = res; });
    return { promise, resolve };
  };

  const createDialog = (source: AudioBuffer = decoded, isEmbedded: boolean = false): void => {
    dialogRef = { close: vi.fn() };
    messageService = { showError: vi.fn() };
    TestBed.configureTestingModule({
      imports: [AudioImportModule, TranslateModule.forRoot()],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: { decoded: source, originalSize: 100000, isEmbedded } },
        { provide: MatDialogRef, useValue: dialogRef },
        { provide: MessageService, useValue: messageService }
      ]
    });
    fixture = TestBed.createComponent(AudioImportDialogComponent);
    fixture.detectChanges();
  };

  const element = <T extends HTMLElement>(selector: string): T | null => fixture.nativeElement.querySelector(selector);
  const saveButton = (): HTMLButtonElement => element<HTMLButtonElement>('.save-button') as HTMLButtonElement;
  const waveform = (): AudioWaveformComponent => fixture.debugElement
    .query(By.directive(AudioWaveformComponent)).componentInstance as AudioWaveformComponent;

  /** Moves a thumb of the trim slider the way the browser reports it: `input` on every step, `change` when let go. */
  const moveThumb = (thumb: '.trim-start' | '.trim-end', seconds: number, letGo: boolean = true): void => {
    const input = element<HTMLInputElement>(thumb) as HTMLInputElement;
    input.value = String(seconds);
    input.dispatchEvent(new Event('input'));
    if (letGo) input.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  };

  it('should encode once with the default options when it opens', fakeAsync(() => {
    const encode = vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000));
    createDialog();
    tick(ENCODE_DELAY - 1);
    expect(encode).not.toHaveBeenCalled();
    tick(1);
    expect(encode).toHaveBeenCalledTimes(1);
    expect(encode).toHaveBeenCalledWith(decoded, defaults, context);
  }));

  it('should encode once with every option changed in quick succession', fakeAsync(() => {
    const encode = vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000));
    createDialog();
    tick(ENCODE_DELAY);
    fixture.detectChanges();

    element('.noise-floor-checkbox input')?.click();
    const quality = element<HTMLInputElement>('.quality-thumb') as HTMLInputElement;
    quality.value = '2';
    quality.dispatchEvent(new Event('change'));
    element('.channels-mono input')?.click();
    tick(ENCODE_DELAY);

    expect(encode).toHaveBeenCalledTimes(2);
    expect(encode).toHaveBeenLastCalledWith(
      decoded,
      {
        noiseFloor: true, quality: 'high', channelMode: 'mono', trim: { start: 0, end: 10 }
      },
      context
    );
  }));

  /* The checkbox is the last option: in a dialog that scrolls, the box would open out of sight. */
  it('should bring the noise floor box into view when it appears, and only then', fakeAsync(() => {
    vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000));
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => undefined);
    createDialog();
    expect(scroll).not.toHaveBeenCalled();

    element('.noise-floor-checkbox input')?.click();
    fixture.detectChanges();
    expect(scroll).toHaveBeenCalledTimes(1);
    expect(scroll.mock.contexts[0]).toBe(element('.noise-floor-hint'));

    element('.noise-floor-checkbox input')?.click();
    fixture.detectChanges();
    expect(scroll).toHaveBeenCalledTimes(1);
    tick(ENCODE_DELAY);
  }));

  it('should explain the noise floor in a tooltip while it is off and in a box while it is on', fakeAsync(() => {
    vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000));
    createDialog();
    const tooltip = (): string | undefined => fixture.debugElement.query(By.css('.noise-floor-info'))
      ?.injector.get(MatTooltip).message;
    const box = (): string | undefined => element('.noise-floor-hint-text')?.textContent?.trim();
    expect(tooltip()).toBe('audioImportDialog.noiseFloorInfo');
    expect(box()).toBeUndefined();

    element('.noise-floor-checkbox input')?.click();
    fixture.detectChanges();
    expect(tooltip()).toBeUndefined();
    expect(box()).toBe('audioImportDialog.noiseFloorInfo');

    element('.noise-floor-checkbox input')?.click();
    fixture.detectChanges();
    expect(tooltip()).toBe('audioImportDialog.noiseFloorInfo');
    expect(box()).toBeUndefined();
    tick(ENCODE_DELAY);
  }));

  /* The seam to the player: it plays what the dialog would save. */
  it('should hand the play button the encoded audio once there is one', fakeAsync(() => {
    vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000));
    createDialog();
    const player = (): AudioPlayButtonComponent => fixture.debugElement
      .query(By.directive(AudioPlayButtonComponent)).componentInstance as AudioPlayButtonComponent;
    expect(player().src).toBeNull();

    tick(ENCODE_DELAY);
    fixture.detectChanges();

    expect(player().src).toBe(encodedAudio(1000).content);
  }));

  /* The decoded audio has two channels either way: what is shown is what the encoding made of them. */
  ([[1, 'audioImportDialog.channelsMono'], [2, 'audioImportDialog.channelsStereo']] as const)
    .forEach(([channelCount, label]) => {
      it(`should show the channel count of the encoded audio (${channelCount})`, fakeAsync(() => {
        vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000, channelCount));
        createDialog();
        tick(ENCODE_DELAY);
        fixture.detectChanges();

        expect(element('.new-channels')?.textContent).toContain(label);
      }));
    });

  /* One channel has nothing to become stereo of, three have no speaker layout to be mixed by, and two
     that carry the same signal would only double the bitrate. */
  ([
    ['one channel', () => withSignals(1, [tone()])],
    ['three channels', () => withSignals(3, [tone()])],
    ['two channels with the same signal', () => withSignals(2, [tone(), tone()])],
    ['two channels with a signal on one side only', () => withSignals(2, [tone()])]
  ] as const).forEach(([title, mono]) => {
    it(`should convert to mono, locked, a source of ${title}`, fakeAsync(() => {
      const encode = vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000));
      createDialog(mono());
      tick(ENCODE_DELAY);
      fixture.detectChanges();

      element('.channels-mono input')?.click();
      tick(ENCODE_DELAY);

      expect(element<HTMLInputElement>('.channels-mono input')?.checked).toBe(true);
      expect(element('.channels-mono input')?.getAttribute('aria-disabled')).toBe('true');
      expect(fixture.componentInstance.options.channelMode).toBe('mono');
      expect(encode).toHaveBeenCalledTimes(1);
    }));
  });

  it('should keep a stereo source stereo until it is to be converted to mono', fakeAsync(() => {
    const encode = vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000, 2));
    createDialog();
    tick(ENCODE_DELAY);
    fixture.detectChanges();
    expect(element<HTMLInputElement>('.channels-mono input')?.checked).toBe(false);

    element('.channels-mono input')?.click();
    tick(ENCODE_DELAY);
    expect(encode).toHaveBeenLastCalledWith(decoded, { ...defaults, channelMode: 'mono' }, context);

    element('.channels-mono input')?.click();
    tick(ENCODE_DELAY);
    expect(encode).toHaveBeenLastCalledWith(decoded, defaults, context);
  }));

  /* The unit stores the audio as base64 in a data URL, a third larger than the file. The source's
     bitrate stands beside it, since the bitrate of `source` in the summary is only a share of it. */
  it('should show the original as a file with its bitrate and in the unit, and the new size', fakeAsync(() => {
    vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(2048));
    createDialog();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('de', {
      audioImportDialog: { originalSize: 'file {{file}}, {{bitrate}}, unit {{unit}}' }
    });
    translate.use('de');
    tick(ENCODE_DELAY);
    fixture.detectChanges();

    expect(element('.original-size')?.textContent?.trim()).toBe('file 97.66 KB, 80 kbit/s, unit 130.21 KB');
    expect(element('.new-size')?.textContent).toContain('2 KB');
    expect(element('h2')?.textContent?.trim()).toBe('audioImportDialog.title');
    expect(element('.embedded-hint')).toBeNull();
  }));

  /* An audio already in the unit has no file beside it, and saving replaces it (#1784). */
  it('should say that an embedded audio is replaced, and show its size in the unit and its bitrate', fakeAsync(() => {
    vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(2048));
    createDialog(decoded, true);
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('de', { audioImportDialog: { originalSizeEmbedded: 'unit {{unit}}, {{bitrate}}' } });
    translate.use('de');
    tick(ENCODE_DELAY);
    fixture.detectChanges();

    expect(AudioTranscoder.encode).toHaveBeenCalledWith(decoded, defaults, context);
    expect(element('h2')?.textContent?.trim()).toBe('audioImportDialog.titleEmbedded');
    expect(element('.embedded-hint')?.textContent).toContain('audioImportDialog.embeddedHint');
    expect(element('.original-size')?.textContent?.trim()).toBe('unit 130.21 KB, 80 kbit/s');
  }));

  /* The original takes 133336 characters in the unit as base64. */
  ([[133337, true], [133336, false]] as const).forEach(([length, hinted]) => {
    it(`should ${hinted ? '' : 'not '}explain a result of ${length} characters as larger`, fakeAsync(() => {
      vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(length));
      createDialog();
      tick(ENCODE_DELAY);
      fixture.detectChanges();

      expect(element('.size-increase-hint')?.textContent?.trim() ?? null)
        .toBe(hinted ? 'audioImportDialog.sizeIncreaseHint' : null);
    }));
  });

  ([[false, null], [true, '(audioImportDialog.bitrateMinimum)']] as const).forEach(([bitrateAtMinimum, label]) => {
    it(`should ${label ? '' : 'not '}say that the minimum decided the bitrate`, fakeAsync(() => {
      vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000, 1, { bitrateAtMinimum }));
      createDialog();
      tick(ENCODE_DELAY);
      fixture.detectChanges();

      expect(element('.new-bitrate')?.textContent).toContain('64 kbit/s');
      expect(element('.bitrate-limit')?.textContent ?? null).toBe(label);
    }));
  });

  describe('quality', () => {
    const stop = (quality: string): HTMLElement | null => element(`.quality-${quality}`);
    const locked = (quality: string): boolean | undefined => stop(quality)?.classList.contains('quality-locked');
    const shown = (): string | undefined => Array.from(element('.quality-selected')?.classList ?? [])
      .find(name => /^quality-(source|standard|high|max)$/.test(name));
    const thumb = (): HTMLInputElement | null => element<HTMLInputElement>('.quality-thumb');
    /** Moves the slider the way the browser reports a let-go thumb, to the quality's index in `qualities`. */
    const choose = (index: number): void => {
      const input = thumb() as HTMLInputElement;
      input.value = String(index);
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('change'));
      fixture.detectChanges();
    };
    const onlySource = encodedAudio(1000, 1, {
      quality: 'source',
      bitrates: {
        source: 52000, standard: null, high: null, max: null
      },
      bitrate: 52000
    });
    const withoutMax = (quality: 'standard' | 'high'): EncodedAudio => encodedAudio(1000, 1, {
      quality,
      bitrates: {
        source: null, standard: 64000, high: 96000, max: null
      }
    });

    it('should offer every tier and not the source until the first result', fakeAsync(() => {
      vi.spyOn(AudioTranscoder, 'encode').mockReturnValue(deferred().promise);
      createDialog();

      expect(stop('source')).toBeNull();
      expect([locked('standard'), locked('high'), locked('max')]).toEqual([false, false, false]);
      expect([thumb()?.min, thumb()?.max, thumb()?.value]).toEqual(['1', '3', '1']);
      expect(shown()).toBe('quality-standard');
    }));

    /* "Standard" was asked for and gave way: the scale shows what was encoded, the choice stays. */
    it('should show the source below the standard once offered, as its only open stop', fakeAsync(() => {
      vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(onlySource);
      createDialog();
      tick(ENCODE_DELAY);
      fixture.detectChanges();

      expect(shown()).toBe('quality-source');
      expect(element('.quality-source .quality-below-standard')).not.toBeNull();
      expect([locked('standard'), locked('high'), locked('max')]).toEqual([true, true, true]);
      /* A range of one value has no track: the stop stands alone, with nothing to move. */
      expect(thumb()).toBeNull();
      expect(element('.quality-source .quality-single-stop')?.getAttribute('aria-label'))
        .toBe('audioImportDialog.qualities.source');
      expect(fixture.componentInstance.options.quality).toBe('standard');
    }));

    it('should end the slider at the last open quality, leaving the ones above out of its reach', fakeAsync(() => {
      vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(withoutMax('standard'));
      createDialog();
      tick(ENCODE_DELAY);
      fixture.detectChanges();

      expect([thumb()?.min, thumb()?.max]).toEqual(['1', '2']);
      expect([locked('standard'), locked('high'), locked('max')]).toEqual([false, false, true]);
      expect(element('.quality-locked-track')?.getAttribute('aria-label')).toBe('audioImportDialog.qualityAboveSource');
    }));

    it('should advise against the maximum and encode it once it is chosen', fakeAsync(() => {
      const encode = vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000));
      createDialog();
      tick(ENCODE_DELAY);
      fixture.detectChanges();

      expect(element('.quality-max .quality-warning')).not.toBeNull();
      expect(element('.quality-high .quality-warning')).toBeNull();
      choose(3);
      tick(ENCODE_DELAY);

      expect(encode).toHaveBeenLastCalledWith(decoded, { ...defaults, quality: 'max' }, context);
    }));

    /* The slider is a range of numbers; what it reads out has to be the quality, not its index. */
    it('should read out the name of the quality rather than its index', fakeAsync(() => {
      vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000));
      createDialog();
      tick(ENCODE_DELAY);
      fixture.detectChanges();

      choose(2);

      expect(thumb()?.getAttribute('aria-valuetext')).toBe('audioImportDialog.qualities.high');
    }));

    it('should show the size of every open quality, exact only for the one encoded', fakeAsync(() => {
      vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(2048, 1, {
        bitrates: {
          source: null, standard: 64000, high: 96000, max: null
        }
      }));
      createDialog();
      const translate = TestBed.inject(TranslateService);
      translate.setTranslation('de', { audioImportDialog: { qualitySizeEstimate: 'ca. {{size}}' } });
      translate.use('de');
      tick(ENCODE_DELAY);
      fixture.detectChanges();
      const detail = (quality: string): string => Array.from(
        fixture.nativeElement.querySelectorAll(`.quality-${quality} .quality-detail`) as NodeListOf<HTMLElement>
      ).map(line => line.textContent?.trim()).join(' | ');

      expect(detail('standard')).toBe('2 KB');
      expect(detail('high')).toBe('ca. 3 KB');
      expect(detail('max')).toBe('');
    }));

    /* The thumb stays where it was let go; the result is "Hoch" again, as before, so only a value held
       apart from the result puts the thumb back on it. */
    it('should show the quality encoded also when it is the one encoded before the move', fakeAsync(() => {
      const encode = vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000, 1, { quality: 'high' }));
      createDialog();
      tick(ENCODE_DELAY);
      fixture.detectChanges();

      encode.mockResolvedValue(withoutMax('high'));
      choose(3);
      tick(ENCODE_DELAY);
      fixture.detectChanges();

      expect(thumb()?.value).toBe('2');
      expect(shown()).toBe('quality-high');
      expect(fixture.componentInstance.options.quality).toBe('max');
    }));

    /* Mono after stereo, say, where the lower tier is open again. */
    it('should show the chosen quality again once it is open again', fakeAsync(() => {
      const encode = vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(onlySource);
      createDialog();
      tick(ENCODE_DELAY);
      fixture.detectChanges();

      encode.mockResolvedValue(withoutMax('standard'));
      element('.channels-mono input')?.click();
      tick(ENCODE_DELAY);
      fixture.detectChanges();

      expect(shown()).toBe('quality-standard');
      expect(thumb()?.value).toBe('1');
      expect(stop('source')).toBeNull();
    }));
  });

  it('should show the waveform of every channel of the decoded audio', fakeAsync(() => {
    vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000));
    const peaks = vi.spyOn(AudioWaveform, 'peaks').mockReturnValue([0.5, 1]);
    createDialog();
    tick(ENCODE_DELAY);

    expect(peaks).toHaveBeenCalledWith([decoded.getChannelData(0), decoded.getChannelData(1)], WAVEFORM_COLUMNS);
    expect(waveform().peaks).toEqual([0.5, 1]);
  }));

  it('should encode the trimmed range once the thumbs are let go', fakeAsync(() => {
    const encode = vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000));
    createDialog();
    tick(ENCODE_DELAY);
    fixture.detectChanges();

    moveThumb('.trim-start', 2);
    moveThumb('.trim-end', 7);
    tick(ENCODE_DELAY);

    expect(encode).toHaveBeenCalledTimes(2);
    expect(encode).toHaveBeenLastCalledWith(
      decoded, { ...defaults, trim: { start: 2, end: 7 } }, context
    );
  }));

  /* A drag reports every step, and each encoding is a full pass over the audio. */
  it('should follow a dragged thumb in the waveform and encode only when it is let go', fakeAsync(() => {
    const encode = vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000));
    createDialog();
    tick(ENCODE_DELAY);
    fixture.detectChanges();

    moveThumb('.trim-start', 2, false);
    tick(ENCODE_DELAY);

    expect(waveform().start).toBe(2);
    expect(encode).toHaveBeenCalledTimes(1);
    expect(saveButton().disabled).toBe(false);
  }));

  it('should keep the minimum length when a thumb is let go on the other one', fakeAsync(() => {
    const encode = vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000));
    createDialog();
    tick(ENCODE_DELAY);
    fixture.detectChanges();

    moveThumb('.trim-end', 5);
    moveThumb('.trim-start', 5);
    tick(ENCODE_DELAY);

    const { trim } = encode.mock.lastCall?.[1] as AudioImportOptions;
    expect(trim.start).toBeCloseTo(4.9);
    expect(trim.end).toBe(5);
  }));

  /* A range input only takes values on its step grid, and the duration of an audio rarely lies on it. */
  it('should put an end let go just before the end of the audio on it', fakeAsync(() => {
    const encode = vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000));
    createDialog();
    tick(ENCODE_DELAY);

    fixture.componentInstance.options.trim.end = 9.995;
    fixture.componentInstance.onTrimChange('end');
    tick(ENCODE_DELAY);

    expect((encode.mock.lastCall?.[1] as AudioImportOptions).trim.end).toBe(10);
  }));

  /* The slider writes into the range in place on every step of a drag, while an encoding may still
     be reading it. */
  it('should hand the encoding a range of its own', fakeAsync(() => {
    const encode = vi.spyOn(AudioTranscoder, 'encode').mockReturnValue(new Promise(() => {}));
    createDialog();
    tick(ENCODE_DELAY);

    fixture.componentInstance.options.trim.start = 3;

    expect((encode.mock.calls[0][1] as AudioImportOptions).trim.start).toBe(0);
    fixture.destroy();
  }));

  it('should abort an overtaken encoding, and the running one when the dialog closes', fakeAsync(() => {
    const encode = vi.spyOn(AudioTranscoder, 'encode').mockReturnValue(new Promise(() => {}));
    createDialog();
    tick(ENCODE_DELAY);
    fixture.detectChanges();

    element('.noise-floor-checkbox input')?.click();
    tick(ENCODE_DELAY);
    const [overtaken, running] = encode.mock.calls.map(call => call[2]?.signal as AbortSignal);
    expect(overtaken.aborted).toBe(true);
    expect(running.aborted).toBe(false);

    fixture.destroy();
    expect(running.aborted).toBe(true);
  }));

  it('should keep the result of the current options when an overtaken encoding finishes late', fakeAsync(() => {
    const first = deferred();
    const second = deferred();
    vi.spyOn(AudioTranscoder, 'encode')
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    createDialog();
    tick(ENCODE_DELAY);
    fixture.detectChanges();

    element('.noise-floor-checkbox input')?.click();
    tick(ENCODE_DELAY);
    second.resolve(encodedAudio(2000));
    tick();
    first.resolve(encodedAudio(1000));
    tick();

    expect(fixture.componentInstance.encoded?.content.length).toBe(2000);
  }));

  it('should offer saving only for the result of the options on screen', fakeAsync(() => {
    const first = deferred();
    vi.spyOn(AudioTranscoder, 'encode')
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(new Promise(() => {}));
    createDialog();
    tick(ENCODE_DELAY);
    fixture.detectChanges();
    expect(saveButton().disabled).toBe(true);

    const result = encodedAudio(1000);
    first.resolve(result);
    tick();
    fixture.detectChanges();
    expect(saveButton().disabled).toBe(false);
    saveButton().click();
    expect(dialogRef.close).toHaveBeenCalledWith(result);

    element('.noise-floor-checkbox input')?.click();
    fixture.detectChanges();
    expect(saveButton().disabled).toBe(true);
    tick(ENCODE_DELAY);
  }));

  /* The error has to be caught inside the `switchMap`: caught outside, it would end the stream, and
     no later change of the options would encode again. */
  it('should report a failed encoding, offer no saving and encode again on the next change', fakeAsync(() => {
    const encode = vi.spyOn(AudioTranscoder, 'encode')
      .mockRejectedValueOnce(new Error('encoder failed'))
      .mockResolvedValueOnce(encodedAudio(1000));
    createDialog();
    tick(ENCODE_DELAY);
    fixture.detectChanges();

    expect(messageService.showError).toHaveBeenCalledWith('audioImportDialog.encodingFailed');
    expect(saveButton().disabled).toBe(true);

    element('.noise-floor-checkbox input')?.click();
    tick(ENCODE_DELAY);
    fixture.detectChanges();

    expect(encode).toHaveBeenCalledTimes(2);
    expect(saveButton().disabled).toBe(false);
  }));

  /* Opened by the real `MatDialog`, since Escape is handled by the dialog's overlay and not by
     anything in the component: the caller gets one value for every way out without saving. */
  describe('closing without saving', () => {
    const ways: Record<string, () => void> = {
      'the cancel button': () => document.querySelector<HTMLButtonElement>('.cancel-button')?.click(),
      Escape: () => document.body.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Escape', keyCode: 27, bubbles: true
      }))
    };

    Object.entries(ways).forEach(([way, close]) => {
      it(`should close with undefined through ${way}`, fakeAsync(() => {
        vi.spyOn(AudioTranscoder, 'encode').mockReturnValue(new Promise(() => {}));
        TestBed.configureTestingModule({
          imports: [AudioImportModule, TranslateModule.forRoot()],
          providers: [{ provide: MessageService, useValue: { showError: vi.fn() } }]
        });
        const data: AudioImportDialogData = { decoded, originalSize: 100000, isEmbedded: false };
        const opened = TestBed.inject(MatDialog)
          .open<AudioImportDialogComponent, AudioImportDialogData, EncodedAudio>(AudioImportDialogComponent, { data });
        const closed = vi.fn();
        opened.afterClosed().subscribe(closed);
        TestBed.inject(ApplicationRef).tick();
        flush();

        close();
        flush();

        expect(closed).toHaveBeenCalledWith(undefined);
      }));
    });
  });
});
