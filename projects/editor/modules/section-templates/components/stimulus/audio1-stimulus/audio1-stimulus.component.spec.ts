// eslint-disable-next-line max-classes-per-file
import {
  ComponentFixture, TestBed, fakeAsync, flushMicrotasks
} from '@angular/core/testing';
import {
  Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { By } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { createSpyObj, SpyObj } from 'common/utils/vitest-spy-object';
import { DialogService } from 'editor/src/app/services/dialog.service';
import {
  Audio1StimulusComponent
} from 'editor/modules/section-templates/components/stimulus/audio1-stimulus/audio1-stimulus.component';

@Component({
  standalone: false,
  selector: 'aspect-rich-text-editor',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockRichTextEditorComponent {
  @Input() content: string = '';
  @Input() placeholder: string = '';
  @Input() showReducedControls: boolean = false;
  @Output() contentChange = new EventEmitter<string>();
}

@Component({
  standalone: false,
  selector: 'aspect-editor-wizard-audio',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockWizardAudioComponent {
  @Input() src: string | undefined;
  @Input() maxRuns!: number;
  @Output() maxRunsChange = new EventEmitter<number>();
  @Output() changeMediaSrc = new EventEmitter<void>();
}

describe('Audio1StimulusComponent', () => {
  let component: Audio1StimulusComponent;
  let fixture: ComponentFixture<Audio1StimulusComponent>;
  let dialogService: SpyObj<DialogService>;

  beforeEach(async () => {
    dialogService = createSpyObj<DialogService>(['importAudio']);

    await TestBed.configureTestingModule({
      declarations: [
        Audio1StimulusComponent,
        MockRichTextEditorComponent,
        MockWizardAudioComponent
      ],
      imports: [TranslateModule.forRoot()],
      providers: [{ provide: DialogService, useValue: dialogService }]
    }).compileComponents();

    fixture = TestBed.createComponent(Audio1StimulusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should initialize without audio source and one allowed run', () => {
    expect(component.options.src1).toBeUndefined();
    expect(component.options.fileName1).toBeUndefined();
    expect(component.options.maxRuns1).toBe(1);
    expect(component.options.text).toBe('');
  });

  it('should set audio source and emit validity after loading a file', fakeAsync(() => {
    dialogService.importAudio.mockResolvedValue({ name: 'audio.mp3', content: 'audio-content' });
    const emitSpy = vi.spyOn(component.validityChange, 'emit');

    component.changeMediaSrc();
    flushMicrotasks();

    expect(component.options.src1).toBe('audio-content');
    expect(component.options.fileName1).toBe('audio.mp3');
    expect(emitSpy).toHaveBeenCalledWith(true);
  }));

  it('should hand the loaded audio to its row (#1903)', fakeAsync(() => {
    dialogService.importAudio.mockResolvedValue({ name: 'audio.mp3', content: 'audio-content' });

    component.changeMediaSrc();
    flushMicrotasks();
    fixture.detectChanges();

    const audioRow = fixture.debugElement.query(By.directive(MockWizardAudioComponent));
    expect((audioRow.componentInstance as MockWizardAudioComponent).src).toBe('audio-content');
  }));

  /* `null` is a cancelled import or a failure it has already reported: the step stays incomplete. */
  it('should keep the audio source empty and the step invalid when the import hands back nothing', fakeAsync(() => {
    dialogService.importAudio.mockResolvedValue(null);
    const emitSpy = vi.spyOn(component.validityChange, 'emit');

    component.changeMediaSrc();
    flushMicrotasks();

    expect(component.options.src1).toBeUndefined();
    expect(component.options.fileName1).toBeUndefined();
    expect(emitSpy).not.toHaveBeenCalled();
  }));

  it('should load a new audio file when the audio row requests it', () => {
    const changeMediaSrcSpy = vi.spyOn(component, 'changeMediaSrc').mockResolvedValue();
    const audioRow = fixture.debugElement.query(By.directive(MockWizardAudioComponent));

    (audioRow.componentInstance as MockWizardAudioComponent).changeMediaSrc.emit();

    expect(changeMediaSrcSpy).toHaveBeenCalled();
  });
});
