import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { TrimTimePipe } from '../../pipes/trim-time.pipe';
import { AudioPlayButtonComponent } from './audio-play-button.component';

describe('AudioPlayButtonComponent', () => {
  let fixture: ComponentFixture<AudioPlayButtonComponent>;

  const audio = (): HTMLAudioElement => fixture.nativeElement.querySelector('.play-audio');
  const button = (): HTMLButtonElement => fixture.nativeElement.querySelector('.play-button');
  const time = (): string => fixture.nativeElement.querySelector('.play-time').textContent.trim();
  const setSrc = (src: string | null): void => {
    fixture.componentRef.setInput('src', src);
    fixture.detectChanges();
  };
  /* The element's own state, as the browser would set it, and the event it would fire. */
  const audioState = (paused: boolean, event: string): void => {
    vi.spyOn(audio(), 'paused', 'get').mockReturnValue(paused);
    audio().dispatchEvent(new Event(event));
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MatIconModule, TranslateModule.forRoot()],
      declarations: [AudioPlayButtonComponent, TrimTimePipe]
    });
    fixture = TestBed.createComponent(AudioPlayButtonComponent);
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
  });

  it('should be disabled and leave the audio without a source while there is none', () => {
    setSrc(null);

    expect(button().disabled).toBe(true);
    expect(audio().hasAttribute('src')).toBe(false);
  });

  it('should play a stopped audio and pause a playing one', () => {
    setSrc('data:audio/webm;base64,a');

    button().click();
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);

    audioState(false, 'play');
    button().click();
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(1);
  });

  it('should say what a click does, following the audio rather than the clicks', () => {
    setSrc('data:audio/webm;base64,a');
    expect(button().getAttribute('aria-label')).toBe('audioImportDialog.play');

    audioState(false, 'play');
    expect(button().getAttribute('aria-label')).toBe('audioImportDialog.pause');

    /* The end of the audio stops it with a `pause` of its own. */
    audioState(true, 'pause');
    expect(button().getAttribute('aria-label')).toBe('audioImportDialog.play');
  });

  it('should show where playback stands of how long the audio is', () => {
    setSrc('data:audio/webm;base64,a');
    vi.spyOn(audio(), 'duration', 'get').mockReturnValue(8.4);
    vi.spyOn(audio(), 'currentTime', 'get').mockReturnValue(2.25);

    audio().dispatchEvent(new Event('loadedmetadata'));
    audio().dispatchEvent(new Event('timeupdate'));
    fixture.detectChanges();

    expect(time()).toBe('0:02,3 / 0:08,4');
  });

  /* `null` as well: a failed encoding takes the source away, and the element would play on. */
  ['data:audio/webm;base64,b', null].forEach(next => {
    it(`should stop the audio and start again from the beginning when the source becomes ${next}`, () => {
      setSrc('data:audio/webm;base64,a');
      vi.spyOn(audio(), 'currentTime', 'get').mockReturnValue(3);
      audio().dispatchEvent(new Event('timeupdate'));
      audioState(false, 'play');

      setSrc(next);

      expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(1);
      expect(time()).toMatch(/^0:00,0 \//);
      expect(button().getAttribute('aria-label')).toBe('audioImportDialog.play');
    });
  });
});
