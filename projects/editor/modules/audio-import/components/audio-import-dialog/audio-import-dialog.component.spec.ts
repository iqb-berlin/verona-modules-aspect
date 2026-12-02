import { ApplicationRef } from '@angular/core';
import {
  ComponentFixture, TestBed, fakeAsync, flush, tick
} from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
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
import { AudioImportDialogComponent, ENCODE_DELAY, WAVEFORM_COLUMNS } from './audio-import-dialog.component';

/* `AudioTranscoder.encode` is replaced throughout: what it produces is its own spec's business. This
   one is about when the dialog asks for an encoding, with which options, and which answer it keeps. */
describe('AudioImportDialogComponent', () => {
  let fixture: ComponentFixture<AudioImportDialogComponent>;
  let dialogRef: { close: ReturnType<typeof vi.fn> };
  let messageService: { showError: ReturnType<typeof vi.fn> };
  const decoded = new AudioBuffer({ numberOfChannels: 2, length: 10 * 48000, sampleRate: 48000 });
  const defaults: AudioImportOptions = {
    noiseFloor: false, quality: 'standard', channelMode: 'auto', trim: { start: 0, end: 10 }
  };

  /** An encoded audio whose data URL is `length` characters long, which is what the dialog shows as its size. */
  const encodedAudio = (length: number, channelCount: 1 | 2 = 1, more: Partial<EncodedAudio> = {}): EncodedAudio => ({
    content: `data:audio/webm;base64,${'A'.repeat(length - 'data:audio/webm;base64,'.length)}`,
    channelCount,
    quality: 'standard',
    qualities: { standard: true, high: true, original: false },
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

  const createDialog = (source: AudioBuffer = decoded): void => {
    dialogRef = { close: vi.fn() };
    messageService = { showError: vi.fn() };
    TestBed.configureTestingModule({
      imports: [AudioImportModule, TranslateModule.forRoot()],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: { decoded: source, originalSize: 100000 } },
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
    element('.quality-high button')?.click();
    element('.channels-mono button')?.click();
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

  it('should show the noise floor hint only while the noise floor is chosen', fakeAsync(() => {
    vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000));
    createDialog();
    expect(element('.noise-floor-hint')).toBeNull();

    element('.noise-floor-checkbox input')?.click();
    fixture.detectChanges();
    expect(element('.noise-floor-hint')).not.toBeNull();

    element('.noise-floor-checkbox input')?.click();
    fixture.detectChanges();
    expect(element('.noise-floor-hint')).toBeNull();
    tick(ENCODE_DELAY);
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

  /* One channel has nothing to become stereo of, and three have no speaker layout to be mixed by. */
  ([[1, true], [2, false], [3, true]] as const).forEach(([numberOfChannels, locked]) => {
    it(`should ${locked ? '' : 'not '}lock stereo for a source with ${numberOfChannels} channels`, fakeAsync(() => {
      const encode = vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000));
      createDialog(new AudioBuffer({ numberOfChannels, length: 48000, sampleRate: 48000 }));
      tick(ENCODE_DELAY);
      fixture.detectChanges();

      element('.channels-stereo button')?.click();
      tick(ENCODE_DELAY);

      expect(element('.channels-stereo button')?.getAttribute('aria-disabled') === 'true').toBe(locked);
      expect(fixture.componentInstance.options.channelMode).toBe(locked ? 'auto' : 'stereo');
      expect(encode).toHaveBeenCalledTimes(locked ? 1 : 2);
    }));
  });

  /* The unit stores the audio as base64 in a data URL, a third larger than the file. */
  it('should show the original as a file and in the unit, and the new size in the unit', fakeAsync(() => {
    vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(2048));
    createDialog();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('de', { audioImportDialog: { originalSize: 'file {{file}}, unit {{unit}}' } });
    translate.use('de');
    tick(ENCODE_DELAY);
    fixture.detectChanges();

    expect(element('.original-size')?.textContent?.trim()).toBe('file 97.66 KB, unit 130.21 KB');
    expect(element('.new-size')?.textContent).toContain('2 KB');
  }));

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
    /* A single-selection toggle is a radio button to assistive technology. */
    const checked = (quality: string): boolean => element(`.quality-${quality} button`)
      ?.getAttribute('aria-checked') === 'true';
    const locked = (quality: string): boolean => element(`.quality-${quality} button`)
      ?.getAttribute('aria-disabled') === 'true';
    /** `ngModel` hands its value to the toggle group a microtask after the change detection that bound it. */
    const render = (): void => {
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
    };
    const onlyOriginal = encodedAudio(1000, 1, {
      quality: 'original', qualities: { standard: false, high: false, original: true }, bitrate: 52000
    });

    it('should lock the original until the first result says whether there is one', fakeAsync(() => {
      vi.spyOn(AudioTranscoder, 'encode').mockReturnValue(deferred().promise);
      createDialog();
      render();

      expect(locked('original')).toBe(true);
      expect(locked('standard')).toBe(false);
      expect(checked('standard')).toBe(true);
    }));

    /* "Standard" was asked for and gave way: the toggle shows what was encoded, the choice stays. */
    it('should show the quality encoded and lock the ones not open', fakeAsync(() => {
      vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(onlyOriginal);
      createDialog();
      tick(ENCODE_DELAY);
      render();

      expect(checked('original')).toBe(true);
      expect(checked('standard')).toBe(false);
      expect([locked('standard'), locked('high'), locked('original')]).toEqual([true, true, false]);
      expect(fixture.componentInstance.options.quality).toBe('standard');
    }));

    it('should not encode again on a click on a locked quality', fakeAsync(() => {
      const encode = vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(onlyOriginal);
      createDialog();
      tick(ENCODE_DELAY);
      fixture.detectChanges();

      element('.quality-high button')?.click();
      tick(ENCODE_DELAY);

      expect(fixture.componentInstance.options.quality).toBe('standard');
      expect(encode).toHaveBeenCalledTimes(1);
    }));

    it('should encode the original once it is chosen where it is open', fakeAsync(() => {
      const encode = vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000, 1, {
        qualities: { standard: true, high: true, original: true }
      }));
      createDialog();
      tick(ENCODE_DELAY);
      fixture.detectChanges();

      element('.quality-original button')?.click();
      tick(ENCODE_DELAY);

      expect(encode).toHaveBeenLastCalledWith(decoded, { ...defaults, quality: 'original' }, context);
    }));

    /* The click selects "Standard" in the toggle itself; the result is "Original" again, as before the
       click, so only a value held apart from the result puts the toggle back on it. */
    it('should show the quality encoded also when it is the one encoded before the click', fakeAsync(() => {
      const encode = vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(encodedAudio(1000, 1, {
        quality: 'original', qualities: { standard: true, high: false, original: true }, bitrate: 80000
      }));
      createDialog();
      tick(ENCODE_DELAY);
      render();

      encode.mockResolvedValue(onlyOriginal);
      element('.quality-standard button')?.click();
      /* What the app does after every click, and what lets the toggle's binding see the click. */
      fixture.detectChanges();
      element('.channels-stereo button')?.click();
      tick(ENCODE_DELAY);
      render();

      expect(checked('original')).toBe(true);
      expect(checked('standard')).toBe(false);
      expect(fixture.componentInstance.options.quality).toBe('standard');
    }));

    /* Mono after stereo, say, where the lower tier is open again. */
    it('should show the chosen quality again once it is open again', fakeAsync(() => {
      const encode = vi.spyOn(AudioTranscoder, 'encode').mockResolvedValue(onlyOriginal);
      createDialog();
      tick(ENCODE_DELAY);
      fixture.detectChanges();

      encode.mockResolvedValue(encodedAudio(1000, 1, { qualities: { standard: true, high: false, original: true } }));
      element('.channels-mono button')?.click();
      tick(ENCODE_DELAY);
      render();

      expect(checked('standard')).toBe(true);
      expect(locked('high')).toBe(true);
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
        const data: AudioImportDialogData = { decoded, originalSize: 100000 };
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
