import { Injectable } from '@angular/core';
import { Observable, firstValueFrom } from 'rxjs';
import { filter, take, takeUntil } from 'rxjs/operators';
import { MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import { ClozeDocument } from 'common/models/elements/cloze';
import { TEXT_EDITOR_DIALOG_CONFIG } from 'editor/modules/rich-text-editor/configs/text-editor-dialog.config';
import { LikertRowElement } from 'common/models/elements/likert-row';
import {
  SectionInsertDialogComponent
} from 'editor/src/app/components/dialogs/section-insert-dialog/section-insert-dialog.component';
import {
  LabelEditDialogComponent
} from 'editor/src/app/components/dialogs/label-edit-dialog/label-edit-dialog.component';
import {
  GeogebraAppDefinitionDialogComponent
} from 'editor/src/app/components/dialogs/geogebra-app-definition-dialog/geogebra-app-definition-dialog.component';
import {
  HotspotEditDialogComponent
} from 'editor/src/app/components/dialogs/hotspot-edit-dialog/hotspot-edit-dialog.component';
import { PlayerProperties } from 'common/models/elements/property-group-interfaces';
import { Hotspot } from 'common/models/elements/hotspot-image';
import {
  StateVariablesDialogComponent
} from 'editor/src/app/components/dialogs/state-variables-dialog/state-variables-dialog.component';
import { VisibilityRule } from 'common/models/visibility-rule';
import { VisibilityRuleTarget } from 'editor/src/app/utils/visibility-rule-targets';
import {
  VisibilityRulesDialogComponent
} from 'editor/src/app/components/dialogs/visibility-rules-dialog/visibility-rules-dialog.component';
import { StateVariable } from 'common/models/state-variable';
import {
  VariableInfoFindingsDialogComponent
} from 'editor/src/app/components/dialogs/variable-info-findings-dialog/variable-info-findings-dialog.component';
import { UnitDefErrorDialogComponent } from 'common/components/unit-def-error-dialog/unit-def-error-dialog.component';
import { ReferenceList } from 'editor/src/app/classes/reference-manager';
import { MessageService } from 'editor/src/app/services/message.service';
import {
  SanitizationDialogComponent
} from 'editor/src/app/components/dialogs/sanitization-dialog/sanitization-dialog.component';
import {
  TooltipPropertiesDialogComponent
} from 'editor/src/app/components/dialogs/tooltip-properties-dialog/tooltip-properties-dialog.component';
import { UIElement } from 'common/models/elements/element';
import {
  TableEditDialogComponent, TableEditResult
} from 'editor/src/app/components/dialogs/table-edit-dialog/table-edit-dialog.component';
import { TableElement } from 'common/models/elements/table';
import { FileService, FileInformation } from 'common/services/file.service';
import { DragNDropValueObject, Label, TextImageLabel } from 'common/models/label-interfaces';
import { TooltipPosition } from 'common/models/ui-element-interfaces';
import { ImageOptions } from 'common/models/image-interfaces';

import {
  ImageResizeDialogComponent
} from 'editor/src/app/components/dialogs/image-resize-dialog/image-resize-dialog.component';
import {
  DeleteConfirmationDialogComponent
} from 'editor/src/app/components/dialogs/delete-confirmation-dialog/delete-confirmation-dialog.component';
import { TextEditDialogComponent } from 'editor/src/app/components/dialogs/text-edit-dialog/text-edit-dialog.component';
import {
  TextEditMultilineDialogComponent
} from 'editor/src/app/components/dialogs/text-edit-multiline-dialog/text-edit-multiline-dialog.component';
import {
  RichTextEditDialogComponent
} from 'editor/src/app/components/dialogs/rich-text-edit-dialog/rich-text-edit-dialog.component';
import {
  PlayerEditDialogComponent
} from 'editor/src/app/components/dialogs/player-edit-dialog/player-edit-dialog.component';
import {
  LikertRowEditDialogComponent
} from 'editor/src/app/components/dialogs/likert-row-edit-dialog/likert-row-edit-dialog.component';
import {
  DropListOptionEditDialogComponent
} from 'editor/src/app/components/dialogs/drop-list-option-edit-dialog/drop-list-option-edit-dialog.component';
import {
  DeleteReferenceDialogComponent
} from 'editor/src/app/components/dialogs/delete-reference-dialog/delete-reference-dialog.component';
import { EditorSection } from 'editor/src/app/models/editor-section';
import {
  AudioImportDialogComponent
} from 'editor/modules/audio-import/components/audio-import-dialog/audio-import-dialog.component';
import { AudioImportDialogData, EncodedAudio } from 'editor/modules/audio-import/models/audio-import';
import { AudioTranscoder } from 'editor/modules/audio-import/utils/audio-transcoder';
import { DataUrl } from 'editor/modules/audio-import/utils/data-url';

@Injectable({
  providedIn: 'root'
})
export class DialogService {
  private variableInfoFindingsDialog: MatDialogRef<VariableInfoFindingsDialogComponent> | undefined;

  /** Whether this browser can encode audio, see `isAudioEncodingSupported`. */
  private audioEncodingSupported: Promise<boolean> | undefined;

  /**
   * Whether an `adjustEmbeddedAudio` is under way. The audio is decoded before its dialog opens, which
   * for a long one takes a moment in which the button can be clicked again; that click opens no second
   * dialog.
   */
  private audioAdjusting = false;

  constructor(private dialog: MatDialog,
              private messageService: MessageService,
              private translateService: TranslateService) { }

  /**
   * Closes every open dialog and then does what the author asked for, so that it happens in view: a delete dialog can
   * stand on the element overview, and taking the author to an element under it would go unseen. Waiting for the
   * close also lets the dialogs hand back the focus first, which would otherwise scroll back to where they were
   * opened (#1520).
   */
  closeAllThen(action: () => void): void {
    this.dialog.afterAllClosed.pipe(take(1)).subscribe(action);
    this.dialog.closeAll();
  }

  /** `showTextAlignment` adds the alignment to the reduced editor, which a table header cell needs and
     the labels of options do not (#1430). */
  showLabelEditDialog(label: Label, showTextAlignment: boolean = false): Observable<Label> {
    const dialogRef = this.dialog.open(LabelEditDialogComponent, {
      ...TEXT_EDITOR_DIALOG_CONFIG,
      data: { label, showTextAlignment },
      autoFocus: false
    });
    return dialogRef.afterClosed();
  }

  /** The confirmation belongs to the unit the caller asked about, and the dialog outlives that unit as
     soon as the host loads another one -- so a replaced unit takes the dialog with it, closing it with
     `false`. UnitService.prepareDelete checks the unit it asked about on every result (#1253). */
  showDeleteConfirmDialog(text: string, supersededBy: Observable<void>,
                          elementList?: UIElement[], refs?: ReferenceList[]): Observable<boolean> {
    const dialogRef = this.dialog.open(DeleteConfirmationDialogComponent, {
      data: { text, elementList, refs }
    });
    supersededBy
      .pipe(takeUntil(dialogRef.afterClosed()))
      .subscribe(() => dialogRef.close(false));
    return dialogRef.afterClosed();
  }

  /** The dialog has no close option, as the unit did not load as it should. The host keeps the editor when the author
     moves to another unit and only sends a new start command, so the next load closes it (#1581). */
  showUnitDefErrorDialog(text: string, supersededBy: Observable<void>): void {
    const dialogRef = this.dialog.open(UnitDefErrorDialogComponent, {
      data: { text },
      disableClose: true
    });
    supersededBy
      .pipe(takeUntil(dialogRef.afterClosed()))
      .subscribe(() => dialogRef.close());
  }

  showDeleteReferenceDialog(refs: ReferenceList[]): Observable<boolean> {
    const dialogRef = this.dialog.open(DeleteReferenceDialogComponent, {
      data: { refs }
    });
    return dialogRef.afterClosed();
  }

  /** The dialog carries no close option and stays up until the user confirms it, so the load that
     opened it can be superseded while it is still on screen. It then describes a unit that is no
     longer loaded, and a second outdated unit would stack another dialog on top of it -- therefore a
     superseding load closes it. What the caller may act on is a confirmation of the load it asked
     about, and the returned stream is narrowed to exactly that. Ending it with the superseding load
     covers the click that still reaches the closing dialog; the value check covers every close that
     comes from somewhere other than the dialog's own button, which is the only one reporting true --
     the superseding close, and the result-less close MatDialog performs on its own dialogs when it is
     torn down (#1247). */
  showSanitizationDialog(supersededBy: Observable<void>): Observable<boolean> {
    const dialogRef = this.dialog.open<SanitizationDialogComponent, undefined, boolean>(
      SanitizationDialogComponent, { disableClose: true }
    );
    supersededBy
      .pipe(takeUntil(dialogRef.afterClosed()))
      .subscribe(() => dialogRef.close(false));
    return dialogRef.afterClosed()
      .pipe(takeUntil(supersededBy), filter(confirmed => confirmed === true));
  }

  showTextEditDialog(text: string): Observable<string> {
    const dialogRef = this.dialog.open(TextEditDialogComponent, {
      data: { text },
      autoFocus: false
    });
    return dialogRef.afterClosed();
  }

  showDropListOptionEditDialog(value: DragNDropValueObject): Observable<DragNDropValueObject> {
    const dialogRef = this.dialog.open(DropListOptionEditDialogComponent, {
      ...TEXT_EDITOR_DIALOG_CONFIG,
      data: { value },
      // The rich text editor gives its text area a minimum width of 700px. Opened any narrower,
      // the dialog has a horizontal scrollbar even while empty and the right half of the toolbar
      // sits outside the visible area (#1347). 700px plus the content padding of 48px is already
      // 748, so 750 would leave two pixels and no room for the vertical scrollbar this dialog
      // has whenever the window is lower than its content. Material's default `maxWidth` of 80vw
      // would take the 800 back below a 1000px window, which is where the scrollbar came from in
      // the first place.
      width: '800px',
      maxWidth: '95vw'
    });
    return dialogRef.afterClosed();
  }

  showMultilineTextEditDialog(text: string): Observable<string> {
    const dialogRef = this.dialog.open(TextEditMultilineDialogComponent, {
      data: { text }
    });
    return dialogRef.afterClosed();
  }

  showRichTextEditDialog(text: string, defaultFontSize: number): Observable<string> {
    const dialogRef = this.dialog.open(RichTextEditDialogComponent, this.richTextEditDialogConfig({
      content: text,
      defaultFontSize,
      clozeMode: false
    }));
    return dialogRef.afterClosed();
  }

  showClozeTextEditDialog(document: ClozeDocument, defaultFontSize: number): Observable<ClozeDocument | undefined> {
    const dialogRef = this.dialog.open(RichTextEditDialogComponent, this.richTextEditDialogConfig({
      content: document,
      defaultFontSize,
      clozeMode: true
    }));
    return dialogRef.afterClosed();
  }

  /** The dialog is nothing but the text area, so it takes the height of the window. It has no title: that only
     repeated the action that opens it, and took a line the text needs. It is announced by what the title said,
     for the cloze as well (#1006). */
  private richTextEditDialogConfig(data: RichTextEditDialogComponent['data']): MatDialogConfig {
    return {
      ...TEXT_EDITOR_DIALOG_CONFIG,
      data,
      height: '95vh',
      ariaLabel: this.translateService.instant('propertiesPanel.editText'),
      autoFocus: false
    };
  }

  showPlayerEditDialog(elementID: string, playerProps: PlayerProperties): Observable<PlayerProperties> {
    const dialogRef = this.dialog.open(PlayerEditDialogComponent, {
      data: { elementID, playerProps },
      height: '600px',
      width: '480px'
    });
    return dialogRef.afterClosed();
  }

  showLikertRowEditDialog(row: LikertRowElement, options: TextImageLabel[]): Observable<LikertRowElement> {
    const dialogRef = this.dialog.open(LikertRowEditDialogComponent, {
      ...TEXT_EDITOR_DIALOG_CONFIG,
      data: { row, options },
      autoFocus: false
    });
    return dialogRef.afterClosed();
  }

  showHotspotEditDialog(hotspot: Hotspot): Observable<Hotspot> {
    const dialogRef = this.dialog.open(HotspotEditDialogComponent, {
      data: { hotspot }
    });
    return dialogRef.afterClosed();
  }

  showSectionInsertDialog(isSelectedSectionEmpty: boolean):
  Observable<{ newSection: EditorSection, replaceSection: boolean }> {
    const dialogRef = this.dialog.open(SectionInsertDialogComponent, {
      data: { isSelectedSectionEmpty }
    });
    return dialogRef.afterClosed();
  }

  /** Undefined when the dialog is closed without a result -- the cancel button, ESC, a click on the
     backdrop. Declared, because both callers read a field of it and would throw instead of taking the
     cancellation for what it is (#1296). */
  showGeogebraAppDefinitionDialog(): Observable<FileInformation | undefined> {
    const dialogRef = this.dialog.open(GeogebraAppDefinitionDialogComponent, {
      data: { },
      autoFocus: false
    });
    return dialogRef.afterClosed();
  }

  showTableEditDialog(table: TableElement): Observable<TableEditResult | undefined> {
    const dialogRef = this.dialog.open(TableEditDialogComponent, {
      data: { table },
      autoFocus: false
    });
    return dialogRef.afterClosed();
  }

  showVisibilityRulesDialog(visibilityRules: VisibilityRule[],
                            logicalConnectiveOfRules: 'disjunction' | 'conjunction',
                            controlIds: VisibilityRuleTarget[],
                            visibilityDelay: number,
                            animatedVisibility: boolean,
                            enableReHide: boolean
  ): Observable<{
    visibilityRules: VisibilityRule[],
    logicalConnectiveOfRules: 'disjunction' | 'conjunction',
    visibilityDelay: number,
    animatedVisibility: boolean,
    enableReHide: boolean
  }> {
    const dialogRef = this.dialog
      .open(VisibilityRulesDialogComponent, {
        data: {
          visibilityRules,
          logicalConnectiveOfRules,
          controlIds,
          visibilityDelay,
          animatedVisibility,
          enableReHide
        },
        autoFocus: false
      });
    return dialogRef.afterClosed();
  }

  /** Opens the validation area, unless it is open already: it follows the findings, so a second one would only
      show the same (#1129). */
  showVariableInfoFindingsDialog(): void {
    if (this.variableInfoFindingsDialog) return;
    this.variableInfoFindingsDialog = this.dialog.open(VariableInfoFindingsDialogComponent, {
      autoFocus: false,
      maxWidth: '90vw'
    });
    this.variableInfoFindingsDialog.afterClosed().subscribe(() => {
      this.variableInfoFindingsDialog = undefined;
    });
  }

  showStateVariablesDialog(stateVariables: StateVariable[]): Observable<StateVariable[]> {
    const dialogRef = this.dialog.open(StateVariablesDialogComponent, {
      data: { stateVariables: stateVariables },
      autoFocus: false
    });
    return dialogRef.afterClosed();
  }

  showTooltipDialog(
    tooltipText: string | undefined, tooltipPosition: TooltipPosition | undefined
  ): Observable<{ tooltipText: string, tooltipPosition: TooltipPosition, action: 'save' | 'delete' }> {
    const dialogRef = this.dialog.open(TooltipPropertiesDialogComponent, {
      ...TEXT_EDITOR_DIALOG_CONFIG,
      data: { tooltipText, tooltipPosition },
      width: '750px',
      autoFocus: false
    });
    return dialogRef.afterClosed();
  }

  showImageResizeDialog(base64: string, options: ImageOptions, isEmbedded: boolean = false,
                        hasFixedOverlays: boolean = false): Observable<ImageOptions> {
    const dialogRef = this.dialog.open(ImageResizeDialogComponent, {
      data: {
        base64, options: { ...options }, isEmbedded, hasFixedOverlays
      },
      width: '500px',
      autoFocus: false
    });
    return dialogRef.afterClosed();
  }

  /**
   * Puts an image that is already in the unit through the compression dialog and returns the new
   * base64 -- or `null` if there is nothing to do, so a caller can leave its property alone.
   *
   * The counterpart to `importImage`, which does the same for a file picked from disk. Both end in
   * `FileService.scaleImage`; only the way in differs (#1378).
   *
   * Three ways out with `null`, and each of them needs the caller to write nothing: the buttons are
   * `disabledInteractive`, so a click still arrives for a format that cannot be scaled; the dialog
   * was cancelled; or the stored base64 no longer decodes, which is the one case the author has to
   * hear about, because the button offered itself on the `data:` prefix alone.
   *
   * `recompress` is on from the start here: an image that is already in the unit is opened in order
   * to make it smaller, so the quality has to decide something even when the dimensions stay as they
   * are -- which for a Bildbereiche element is the only way that leaves its hotspots in place
   * (#1398, #1399).
   */
  async compressEmbeddedImage(base64: string, hasFixedOverlays: boolean = false): Promise<string | null> {
    if (!FileService.isResizableBase64(base64)) return null;
    const options = await firstValueFrom(
      this.showImageResizeDialog(base64, { recompress: true }, true, hasFixedOverlays)
    );
    if (!options) return null;
    try {
      return await FileService.scaleImage(base64, options);
    } catch {
      this.messageService.showError(this.translateService.instant('imageCompressionFailed'));
      return null;
    }
  }

  async importImage(): Promise<FileInformation | null> {
    const file = await FileService.getRawFile('image/*');
    const base64 = await FileService.readFileAsText(file, true);
    let content = base64;
    if (FileService.isResizable(file.type)) {
      const options = await firstValueFrom(this.showImageResizeDialog(base64, {}));
      if (options) {
        content = await FileService.scaleImage(base64, options);
      } else {
        return null;
      }
    }
    return { name: file.name, content };
  }

  /**
   * An audio file picked from disk, decoded, heard and encoded in the import dialog, and handed back in
   * the one format units store. The counterpart to `importImage`.
   *
   * `null` means there is nothing to write: the browser cannot encode the format, the file cannot be
   * decoded, or the dialog was left without saving. The first two have been said to the author here
   * already, so a caller says nothing more.
   *
   * The file picker opens before anything is awaited: a browser opens it only within the click that
   * asked for it, and Safari counts an `await` in between as leaving that click. Whether the browser
   * can encode is asked meanwhile and read once the file is there, and asked once per session, since
   * the answer cannot change.
   *
   * The name stays the file's own: it is only shown in the properties panel, the file itself is in
   * `content`.
   */
  async importAudio(): Promise<FileInformation | null> {
    const supported = this.isAudioEncodingSupported();
    const file = await FileService.getRawFile('audio/*');
    const content = await this.openAudioImportDialog(supported, () => file.arrayBuffer(), false);
    return content ? { name: file.name, content } : null;
  }

  /**
   * Puts an audio that is already in the unit through the import dialog and returns the new data URL --
   * or `null` if there is nothing to write, so a caller can leave its property alone (#1784).
   *
   * The counterpart to `importAudio`, as `compressEmbeddedImage` is to `importImage`: the same dialog and
   * the same ways out, only without the file picker in front. The bytes in the unit stand in for the
   * file. Only for an audio that is not yet in the format of the import, see `AudioTranscoder.adjustability`:
   * one stored before #1688 in its original format, read like a file of that format.
   */
  async adjustEmbeddedAudio(dataUrl: string): Promise<string | null> {
    if (this.audioAdjusting || AudioTranscoder.adjustability(dataUrl) !== 'adjustable') return null;
    this.audioAdjusting = true;
    try {
      return await this.openAudioImportDialog(
        this.isAudioEncodingSupported(), async () => DataUrl.bytes(dataUrl), true
      );
    } finally {
      this.audioAdjusting = false;
    }
  }

  /** Asked on the first audio and kept, since the answer cannot change within a session. */
  private isAudioEncodingSupported(): Promise<boolean> {
    this.audioEncodingSupported ??= AudioTranscoder.isSupported().catch(() => false);
    return this.audioEncodingSupported;
  }

  /**
   * What `importAudio` and `adjustEmbeddedAudio` share once the audio is at hand: the support check, the
   * decoding and the dialog. `null` for each way out that writes nothing; the two failures are said to
   * the author here.
   *
   * The size is taken before decoding, since `decodeAudioData` detaches the buffer it is given.
   */
  private async openAudioImportDialog(supported: Promise<boolean>, read: () => Promise<ArrayBuffer>,
                                      isEmbedded: boolean): Promise<string | null> {
    if (!await supported) {
      this.messageService.showError(this.translateService.instant('audioImportUnsupported'));
      return null;
    }
    let decoded: AudioBuffer;
    let originalSize: number;
    try {
      const data = await read();
      originalSize = data.byteLength;
      decoded = await AudioTranscoder.decode(data);
    } catch {
      this.messageService.showError(this.translateService.instant('audioImportDecodeFailed'));
      return null;
    }
    const dialogRef = this.dialog.open<AudioImportDialogComponent, AudioImportDialogData, EncodedAudio>(
      AudioImportDialogComponent,
      {
        data: { decoded, originalSize, isEmbedded },
        width: '500px',
        // The preview stands outside the scrolled content: bounded, the dialog shrinks the content to make
        // room for it, rather than growing past the window and taking the buttons with it.
        maxHeight: '90vh',
        autoFocus: false
      }
    );
    const encoded = await firstValueFrom(dialogRef.afterClosed());
    return encoded?.content ?? null;
  }
}
