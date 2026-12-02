import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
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
import { TrimTimePipe } from './pipes/trim-time.pipe';
import { KbpsPipe } from './pipes/kbps.pipe';
import { Base64SizePipe } from './pipes/base64-size.pipe';
import { WaveformColumnPipe } from './pipes/waveform-column.pipe';

/** The import of audio files: the dialog, and beside it the transcoding it runs in `utils/`. */
@NgModule({
  declarations: [
    AudioImportDialogComponent,
    AudioWaveformComponent,
    TrimTimePipe,
    KbpsPipe,
    Base64SizePipe,
    WaveformColumnPipe
  ],
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatButtonToggleModule,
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
    AudioImportDialogComponent
  ]
})
export class AudioImportModule { }
