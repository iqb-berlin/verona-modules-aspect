import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSliderModule } from '@angular/material/slider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { EditorSharedModule } from 'editor/modules/editor-shared/editor-shared.module';
import { AudioImportDialogComponent } from './components/audio-import-dialog/audio-import-dialog.component';
import { AudioWaveformComponent } from './components/audio-waveform/audio-waveform.component';
import { AudioPlayButtonComponent } from './components/audio-play-button/audio-play-button.component';
import { TrimTimePipe } from './pipes/trim-time.pipe';
import { KbpsPipe } from './pipes/kbps.pipe';
import { Base64SizePipe } from './pipes/base64-size.pipe';
import { QualitySizePipe } from './pipes/quality-size.pipe';
import { QualityStopsPipe } from './pipes/quality-stops.pipe';
import { WaveformColumnPipe } from './pipes/waveform-column.pipe';
import { AudioAdjustabilityPipe } from './pipes/audio-adjustability.pipe';
import { ScrollIntoViewDirective } from './directives/scroll-into-view.directive';

/** The import of audio files: the dialog, and beside it the transcoding it runs in `utils/`. */
@NgModule({
  declarations: [
    AudioImportDialogComponent,
    AudioWaveformComponent,
    AudioPlayButtonComponent,
    TrimTimePipe,
    KbpsPipe,
    Base64SizePipe,
    QualitySizePipe,
    QualityStopsPipe,
    WaveformColumnPipe,
    AudioAdjustabilityPipe,
    ScrollIntoViewDirective
  ],
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatDialogModule,
    MatIconModule,
    MatProgressBarModule,
    MatSliderModule,
    MatTooltipModule,
    TranslateModule,
    EditorSharedModule
  ],
  exports: [
    AudioImportDialogComponent,
    AudioAdjustabilityPipe
  ]
})
export class AudioImportModule { }
