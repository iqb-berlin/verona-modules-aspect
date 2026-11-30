import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WaveformColumnPipe } from '../../pipes/waveform-column.pipe';
import { AudioWaveformComponent } from './audio-waveform.component';

describe('AudioWaveformComponent', () => {
  let fixture: ComponentFixture<AudioWaveformComponent>;

  const render = (inputs: { peaks: number[]; start: number; end: number; duration: number }): void => {
    Object.entries(inputs).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
    fixture.detectChanges();
  };
  const all = (selector: string): SVGRectElement[] => Array.from(fixture.nativeElement.querySelectorAll(selector));
  const attribute = (selector: string, name: string): number => Number(all(selector)[0].getAttribute(name));

  beforeEach(() => {
    TestBed.configureTestingModule({ declarations: [AudioWaveformComponent, WaveformColumnPipe] });
    fixture = TestBed.createComponent(AudioWaveformComponent);
  });

  it('should draw one bar per column, as high as its peak and never thinner than a line', () => {
    render({
      peaks: [0, 0.5, 1], start: 0, end: 3, duration: 3
    });

    expect(all('.waveform-bar').map(bar => Number(bar.getAttribute('height')))).toEqual([1, 49, 97]);
    expect(fixture.nativeElement.querySelector('svg').getAttribute('viewBox')).toBe('0 0 3 100');
  });

  it('should dim the columns before the start and after the end', () => {
    render({
      peaks: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], start: 1, end: 4, duration: 5
    });

    expect(attribute('.waveform-cut-start', 'width')).toBe(2);
    expect(attribute('.waveform-cut-end', 'x')).toBe(8);
    expect(attribute('.waveform-cut-end', 'width')).toBe(2);
  });

  it('should dim nothing while the whole audio is kept', () => {
    render({
      peaks: [0, 0, 0, 0], start: 0, end: 2, duration: 2
    });

    expect(attribute('.waveform-cut-start', 'width')).toBe(0);
    expect(attribute('.waveform-cut-end', 'width')).toBe(0);
  });
});
