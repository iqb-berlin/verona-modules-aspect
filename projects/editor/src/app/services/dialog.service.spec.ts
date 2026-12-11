import { MatDialog } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import { Observable, of, Subject } from 'rxjs';
import { Mock, MockInstance } from 'vitest';
import { ClozeDocument } from 'common/models/elements/cloze';
import { LikertRowElement } from 'common/models/elements/likert-row';
import { DragNDropValueObject, Label } from 'common/models/label-interfaces';
import { TEXT_EDITOR_DIALOG_CONFIG } from 'editor/modules/rich-text-editor/configs/text-editor-dialog.config';
import { FileService } from 'common/services/file.service';
import { createSpyObj, SpyObj } from 'common/utils/vitest-spy-object';
import { MessageService } from 'editor/src/app/services/message.service';
import { UnitDefErrorDialogComponent } from 'common/components/unit-def-error-dialog/unit-def-error-dialog.component';
import { DialogService } from 'editor/src/app/services/dialog.service';
import {
  LabelEditDialogComponent
} from 'editor/src/app/components/dialogs/label-edit-dialog/label-edit-dialog.component';
import {
  DeleteConfirmationDialogComponent
} from 'editor/src/app/components/dialogs/delete-confirmation-dialog/delete-confirmation-dialog.component';
import {
  TextEditDialogComponent
} from 'editor/src/app/components/dialogs/text-edit-dialog/text-edit-dialog.component';
import {
  RichTextEditDialogComponent
} from 'editor/src/app/components/dialogs/rich-text-edit-dialog/rich-text-edit-dialog.component';
import {
  SanitizationDialogComponent
} from 'editor/src/app/components/dialogs/sanitization-dialog/sanitization-dialog.component';
import {
  ImageResizeDialogComponent
} from 'editor/src/app/components/dialogs/image-resize-dialog/image-resize-dialog.component';
import {
  VariableInfoFindingsDialogComponent
} from 'editor/src/app/components/dialogs/variable-info-findings-dialog/variable-info-findings-dialog.component';
import {
  LikertRowEditDialogComponent
} from 'editor/src/app/components/dialogs/likert-row-edit-dialog/likert-row-edit-dialog.component';
import {
  DropListOptionEditDialogComponent
} from 'editor/src/app/components/dialogs/drop-list-option-edit-dialog/drop-list-option-edit-dialog.component';
import {
  TooltipPropertiesDialogComponent
} from 'editor/src/app/components/dialogs/tooltip-properties-dialog/tooltip-properties-dialog.component';

import {
  AudioImportDialogComponent
} from 'editor/modules/audio-import/components/audio-import-dialog/audio-import-dialog.component';
import { AudioTranscoder } from 'editor/modules/audio-import/utils/audio-transcoder';

describe('DialogService', () => {
  let service: DialogService;
  let dialogMock: { open: Mock };
  let messageService: SpyObj<MessageService>;

  const mockDialogResult = (result: unknown): void => {
    dialogMock.open.mockReturnValue({ afterClosed: () => of(result) });
  };

  beforeEach(() => {
    dialogMock = { open: vi.fn() };
    messageService = createSpyObj<MessageService>(['showError']);
    const translateService = { instant: (key: string) => key } as unknown as TranslateService;
    service = new DialogService(dialogMock as unknown as MatDialog, messageService, translateService);
  });

  /* A delete dialog can stand on the element overview; what it asks for has to happen once both are gone (#1520). */
  it('should close every dialog and act only once they are all closed', () => {
    const afterAllClosed = new Subject<void>();
    const closeAll = vi.fn();
    Object.assign(dialogMock, { afterAllClosed, closeAll });
    const action = vi.fn();

    service.closeAllThen(action);

    expect(closeAll).toHaveBeenCalled();
    expect(action).not.toHaveBeenCalled();
    afterAllClosed.next();
    afterAllClosed.next();
    expect(action).toHaveBeenCalledTimes(1);
  });

  it('should open the label edit dialog and pass through its result', () => {
    const label: Label = { text: 'Beschriftung' };
    const editedLabel: Label = { text: 'Neue Beschriftung' };
    mockDialogResult(editedLabel);

    let result: Label | undefined;
    service.showLabelEditDialog(label).subscribe(dialogResult => {
      result = dialogResult;
    });

    expect(dialogMock.open).toHaveBeenCalledWith(
      LabelEditDialogComponent,
      { ...TEXT_EDITOR_DIALOG_CONFIG, data: { label, showTextAlignment: false }, autoFocus: false }
    );
    expect(result).toBe(editedLabel);
  });

  it('should hand the label edit dialog the request for the text alignment', () => {
    const label: Label = { text: 'Kopf' };
    mockDialogResult(label);

    service.showLabelEditDialog(label, true).subscribe();

    expect(dialogMock.open).toHaveBeenCalledWith(
      LabelEditDialogComponent,
      { ...TEXT_EDITOR_DIALOG_CONFIG, data: { label, showTextAlignment: true }, autoFocus: false }
    );
  });

  it('should open the delete confirmation dialog with the given text', () => {
    mockDialogResult(true);

    let result: boolean | undefined;
    service.showDeleteConfirmDialog('Wirklich löschen?', new Subject<void>()).subscribe(dialogResult => {
      result = dialogResult;
    });

    expect(dialogMock.open).toHaveBeenCalledWith(
      DeleteConfirmationDialogComponent,
      { data: { text: 'Wirklich löschen?', elementList: undefined, refs: undefined } }
    );
    expect(result).toBe(true);
  });

  /* The dialog belongs to the unit the caller asked about; UnitService.prepareDelete drops the result
     of one that outlived its unit, and leaving the dialog up would let the user answer for a unit that
     is no longer there (#1253). */
  it('should close the delete confirmation dialog when the unit under it is replaced', () => {
    const afterClosed = new Subject<boolean>();
    const close = vi.fn();
    dialogMock.open.mockReturnValue({ afterClosed: () => afterClosed, close });
    const unitReplaced = new Subject<void>();
    service.showDeleteConfirmDialog('Wirklich löschen?', unitReplaced).subscribe();

    unitReplaced.next();

    expect(close).toHaveBeenCalledWith(false);
  });

  it('should stop watching for a replaced unit once the delete confirmation dialog is closed', () => {
    const afterClosed = new Subject<boolean>();
    const close = vi.fn();
    dialogMock.open.mockReturnValue({ afterClosed: () => afterClosed, close });
    const unitReplaced = new Subject<void>();
    service.showDeleteConfirmDialog('Wirklich löschen?', unitReplaced).subscribe();

    afterClosed.next(true);
    unitReplaced.next();

    expect(close).not.toHaveBeenCalled();
  });

  /* No close option, so only the next load takes it away (#1581). */
  it('should open the unit definition error dialog without close option until a later load', () => {
    const close = vi.fn();
    dialogMock.open.mockReturnValue({ afterClosed: () => new Subject<void>(), close });
    const superseded = new Subject<void>();

    service.showUnitDefErrorDialog('Fehlertext', superseded);

    expect(dialogMock.open).toHaveBeenCalledWith(
      UnitDefErrorDialogComponent,
      { data: { text: 'Fehlertext' }, disableClose: true }
    );
    expect(close).not.toHaveBeenCalled();
    superseded.next();
    expect(close).toHaveBeenCalled();
  });

  describe('sanitization dialog superseded by a later load (#1247)', () => {
    let afterClosed: Subject<boolean | undefined>;
    let close: Mock;
    let superseded: Subject<void>;

    beforeEach(() => {
      afterClosed = new Subject<boolean | undefined>();
      close = vi.fn();
      superseded = new Subject<void>();
      dialogMock.open.mockReturnValue({ afterClosed: () => afterClosed, close });
    });

    it('should open the sanitization dialog without close option', () => {
      service.showSanitizationDialog(superseded).subscribe();

      expect(dialogMock.open).toHaveBeenCalledWith(
        SanitizationDialogComponent,
        { disableClose: true }
      );
    });

    it('should close the sanitization dialog when a later load supersedes it', () => {
      service.showSanitizationDialog(superseded).subscribe();

      superseded.next();

      /* Not the value the dialog's own button reports -- that is what tells the two apart below. */
      expect(close).toHaveBeenCalledWith(false);
    });

    it('should emit when the user confirms the sanitization dialog', () => {
      let confirmed = false;
      service.showSanitizationDialog(superseded).subscribe(() => { confirmed = true; });

      afterClosed.next(true);

      expect(confirmed).toBe(true);
    });

    /* MatDialogRef reports the result after the dialog is gone, so the stream has already ended by the
       time the superseding close arrives. The value it carries is what holds even without that order. */
    it('should emit nothing when the close it causes reports back at once', () => {
      close.mockImplementation((result?: boolean) => afterClosed.next(result as boolean));
      let confirmed = false;
      service.showSanitizationDialog(superseded).subscribe(() => { confirmed = true; });

      superseded.next();

      expect(confirmed).toBe(false);
    });

    it('should emit nothing once superseded, not even for a confirmation', () => {
      let confirmed = false;
      service.showSanitizationDialog(superseded).subscribe(() => { confirmed = true; });

      superseded.next();
      afterClosed.next(true);

      expect(confirmed).toBe(false);
    });

    /* MatDialog closes its open dialogs on teardown, with no result. Without a load behind it, that
       close reaches the stream unended -- migrating and reporting a unit to the host while the editor
       is going away. */
    it('should emit nothing when the dialog is closed without a confirmation', () => {
      let confirmed = false;
      service.showSanitizationDialog(superseded).subscribe(() => { confirmed = true; });

      afterClosed.next(undefined);

      expect(confirmed).toBe(false);
    });

    it('should stop watching for supersession once the sanitization dialog is closed', () => {
      service.showSanitizationDialog(superseded).subscribe();

      afterClosed.next(true);
      superseded.next();

      expect(close).not.toHaveBeenCalled();
    });
  });

  it('should open the text edit dialog and pass through the edited text', () => {
    mockDialogResult('bearbeiteter Text');

    let result: string | undefined;
    service.showTextEditDialog('alter Text').subscribe(dialogResult => {
      result = dialogResult;
    });

    expect(dialogMock.open).toHaveBeenCalledWith(
      TextEditDialogComponent,
      { data: { text: 'alter Text' }, autoFocus: false }
    );
    expect(result).toBe('bearbeiteter Text');
  });

  /* The dialog has no title, so it is announced by the name of the button that opens it, and it takes the height
     of the window for the text (#1006). */
  it('should open the rich text edit dialog without cloze mode', () => {
    mockDialogResult('<p>Text</p>');

    service.showRichTextEditDialog('<p>Alt</p>', 20).subscribe();

    expect(dialogMock.open).toHaveBeenCalledWith(
      RichTextEditDialogComponent,
      {
        ...TEXT_EDITOR_DIALOG_CONFIG,
        data: { content: '<p>Alt</p>', defaultFontSize: 20, clozeMode: false },
        height: '95vh',
        ariaLabel: 'propertiesPanel.editText',
        autoFocus: false
      }
    );
  });

  it('should open the cloze text in the same dialog, in cloze mode', () => {
    const document = { type: 'doc', content: [] } as unknown as ClozeDocument;
    mockDialogResult(document);

    service.showClozeTextEditDialog(document, 20).subscribe();

    expect(dialogMock.open).toHaveBeenCalledWith(
      RichTextEditDialogComponent,
      {
        ...TEXT_EDITOR_DIALOG_CONFIG,
        data: { content: document, defaultFontSize: 20, clozeMode: true },
        height: '95vh',
        ariaLabel: 'propertiesPanel.editText',
        autoFocus: false
      }
    );
  });

  /* Material stops the content of a dialog at 65vh, whatever the window; a dialog with a text editor lifts that
     limit and may take the window instead (#1006). The label, text and cloze dialogs are checked in full above. */
  const textEditorDialogs: [string, (dialogService: DialogService) => Observable<unknown>, unknown][] = [
    ['likert row', dialogService => dialogService.showLikertRowEditDialog({} as LikertRowElement, []),
      LikertRowEditDialogComponent],
    ['drop list option', dialogService => dialogService.showDropListOptionEditDialog({} as DragNDropValueObject),
      DropListOptionEditDialogComponent],
    ['tooltip', dialogService => dialogService.showTooltipDialog(undefined, undefined),
      TooltipPropertiesDialogComponent]
  ];

  it.each(textEditorDialogs)('should open the %s dialog as a text editor dialog', (_, open, component) => {
    mockDialogResult(undefined);

    open(service).subscribe();

    expect(dialogMock.open).toHaveBeenCalledWith(component, expect.objectContaining(TEXT_EDITOR_DIALOG_CONFIG));
  });

  /* The way in for an image that is already in the unit: the same dialog the upload path opens, and
     the same `scaleImage` behind it - only the file picker in front of it is missing (#1378). */
  describe('compressEmbeddedImage', () => {
    const image = 'data:image/png;base64,abc';

    it('should tell the dialog that the image is already embedded', async () => {
      mockDialogResult({ maxWidth: 100 });
      vi.spyOn(FileService, 'scaleImage').mockResolvedValue('data:image/png;base64,klein');

      await service.compressEmbeddedImage(image);

      expect(dialogMock.open).toHaveBeenCalledWith(
        ImageResizeDialogComponent,
        {
          data: {
            base64: image, options: { recompress: true }, isEmbedded: true, hasFixedOverlays: false
          },
          width: '500px',
          autoFocus: false
        }
      );
    });

    /* Only this element type has anything pinned to the image's pixels, and the dialog can only warn
       about it if the caller says so (#1399). */
    it('should pass on that the image carries hotspots', async () => {
      mockDialogResult({ maxWidth: 100 });
      vi.spyOn(FileService, 'scaleImage').mockResolvedValue('data:image/png;base64,klein');

      await service.compressEmbeddedImage(image, true);

      expect(dialogMock.open).toHaveBeenCalledWith(
        ImageResizeDialogComponent,
        {
          data: {
            base64: image, options: { recompress: true }, isEmbedded: true, hasFixedOverlays: true
          },
          width: '500px',
          autoFocus: false
        }
      );
    });

    it('should return the image scaled with the chosen options', async () => {
      mockDialogResult({ maxWidth: 100, targetMimeType: 'image/webp' });
      const scaleImage = vi.spyOn(FileService, 'scaleImage')
        .mockResolvedValue('data:image/webp;base64,klein');

      const result = await service.compressEmbeddedImage(image);

      expect(scaleImage).toHaveBeenCalledWith(image, { maxWidth: 100, targetMimeType: 'image/webp' });
      expect(result).toBe('data:image/webp;base64,klein');
    });

    /* The buttons are `disabledInteractive` so their tooltip can name the reason, and such a button
       still fires its click - so the refusal has to sit here rather than in the markup alone. */
    it('should refuse a format that cannot be scaled without opening the dialog', async () => {
      const result = await service.compressEmbeddedImage('data:image/svg+xml;base64,abc');

      expect(result).toBeNull();
      expect(dialogMock.open).not.toHaveBeenCalled();
    });

    /* The button offers itself on the `data:` prefix alone, so an image whose payload no longer
       decodes gets this far. Saying so beats the unexpected-error dialog that an escaping rejection
       would raise, and the caller still writes nothing. */
    it('should report an image that cannot be read instead of throwing', async () => {
      mockDialogResult({ maxWidth: 100 });
      vi.spyOn(FileService, 'scaleImage').mockRejectedValue(new Error('broken'));

      const result = await service.compressEmbeddedImage(image);

      expect(result).toBeNull();
      expect(messageService.showError).toHaveBeenCalledWith('imageCompressionFailed');
    });

    /* Null rather than the unchanged image, so a caller can leave its property alone instead of
       writing the same value back into every selected element. */
    it('should return null when the dialog is cancelled', async () => {
      mockDialogResult(undefined);
      // The spy outlives the tests above, which did scale - so it starts counting here.
      const scaleImage = vi.spyOn(FileService, 'scaleImage').mockClear();

      const result = await service.compressEmbeddedImage(image);

      expect(result).toBeNull();
      expect(scaleImage).not.toHaveBeenCalled();
    });
  });

  /* The upload path shares the dialog, and nothing there is embedded - the hint about a second loss
     of quality would be wrong on the way in, where there is nothing to lose yet. `recompress` stays
     off with it, so an upload the author only confirms travels through unaltered (#1398). */
  it('should open the image resize dialog without the embedded flag for an upload', () => {
    mockDialogResult({ maxWidth: 100 });

    service.showImageResizeDialog('data:image/png;base64,abc', {}).subscribe();

    expect(dialogMock.open).toHaveBeenCalledWith(
      ImageResizeDialogComponent,
      {
        data: {
          base64: 'data:image/png;base64,abc', options: {}, isEmbedded: false, hasFixedOverlays: false
        },
        width: '500px',
        autoFocus: false
      }
    );
  });

  describe('importAudio', () => {
    const file = new File([new Uint8Array(1234)], 'hoertext.mp3', { type: 'audio/mpeg' });
    const decoded = new AudioBuffer({ numberOfChannels: 1, length: 480, sampleRate: 48000 });
    let getRawFile: MockInstance<typeof FileService.getRawFile>;
    let decode: MockInstance<typeof AudioTranscoder.decode>;

    beforeEach(() => {
      vi.spyOn(AudioTranscoder, 'isSupported').mockResolvedValue(true);
      decode = vi.spyOn(AudioTranscoder, 'decode').mockResolvedValue(decoded);
      getRawFile = vi.spyOn(FileService, 'getRawFile').mockResolvedValue(file);
    });

    /* A browser opens the picker only within the click that asked for it, and Safari takes an
       `await` in between for leaving it -- so the picker must not wait for the support check. */
    it('should open the file picker before the support check has answered', () => {
      vi.spyOn(AudioTranscoder, 'isSupported').mockReturnValue(new Promise(() => {}));

      service.importAudio();

      expect(getRawFile).toHaveBeenCalledWith('audio/*');
    });

    it('should refuse a browser that cannot encode without decoding the file', async () => {
      vi.spyOn(AudioTranscoder, 'isSupported').mockResolvedValue(false);

      const result = await service.importAudio();

      expect(result).toBeNull();
      expect(messageService.showError).toHaveBeenCalledWith('audioImportUnsupported');
      expect(decode).not.toHaveBeenCalled();
      expect(dialogMock.open).not.toHaveBeenCalled();
    });

    it('should ask the browser whether it can encode only once', async () => {
      const isSupported = vi.spyOn(AudioTranscoder, 'isSupported').mockResolvedValue(true);
      mockDialogResult(undefined);

      await service.importAudio();
      await service.importAudio();

      expect(isSupported).toHaveBeenCalledTimes(1);
    });

    it('should report a file that cannot be decoded without opening the dialog', async () => {
      vi.spyOn(AudioTranscoder, 'decode').mockRejectedValue(new Error('not audio'));

      const result = await service.importAudio();

      expect(result).toBeNull();
      expect(messageService.showError).toHaveBeenCalledWith('audioImportDecodeFailed');
      expect(dialogMock.open).not.toHaveBeenCalled();
    });

    it('should open the dialog with the decoded audio and the size of the file', async () => {
      mockDialogResult(undefined);

      await service.importAudio();

      expect(dialogMock.open).toHaveBeenCalledWith(
        AudioImportDialogComponent,
        {
          data: { decoded, originalSize: 1234, isEmbedded: false },
          width: '500px',
          maxHeight: '90vh',
          autoFocus: false
        }
      );
    });

    /* `undefined` is what every way out without saving closes the dialog with: its cancel button,
       Escape and the backdrop. */
    it('should return null without a message when the dialog is left without saving', async () => {
      mockDialogResult(undefined);

      const result = await service.importAudio();

      expect(result).toBeNull();
      expect(messageService.showError).not.toHaveBeenCalled();
    });

    it('should return the encoded audio under the name of the picked file', async () => {
      mockDialogResult({ content: 'data:audio/webm;base64,AAAA', size: 3, channelCount: 1 });

      const result = await service.importAudio();

      expect(result).toEqual({ name: 'hoertext.mp3', content: 'data:audio/webm;base64,AAAA' });
    });
  });

  /* The way in for an audio that is already in the unit: the same dialog as the upload, without the file
     picker in front of it (#1784). */
  describe('adjustEmbeddedAudio', () => {
    /* Six bytes, so the size handed to the dialog is the payload's, not the length of the data URL. An
       MP3, as audios were stored before #1688: those are what can be adjusted. */
    const embedded = `data:audio/mpeg;base64,${btoa('abcdef')}`;
    const decoded = new AudioBuffer({ numberOfChannels: 1, length: 480, sampleRate: 48000 });
    let decode: MockInstance<typeof AudioTranscoder.decode>;

    beforeEach(() => {
      vi.spyOn(AudioTranscoder, 'isSupported').mockResolvedValue(true);
      decode = vi.spyOn(AudioTranscoder, 'decode').mockResolvedValue(decoded);
    });

    it('should decode the bytes in the unit and tell the dialog the audio is embedded', async () => {
      mockDialogResult(undefined);

      await service.adjustEmbeddedAudio(embedded);

      expect(Array.from(new Uint8Array(decode.mock.calls[0][0]))).toEqual([...'abcdef'].map(c => c.charCodeAt(0)));
      expect(dialogMock.open).toHaveBeenCalledWith(
        AudioImportDialogComponent,
        expect.objectContaining({ data: { decoded, originalSize: 6, isEmbedded: true } })
      );
    });

    it('should return the new data URL when saved, and null when left without saving', async () => {
      mockDialogResult({ content: 'data:audio/webm;base64,AAAA', size: 3, channelCount: 1 });
      expect(await service.adjustEmbeddedAudio(embedded)).toBe('data:audio/webm;base64,AAAA');

      mockDialogResult(undefined);
      expect(await service.adjustEmbeddedAudio(embedded)).toBeNull();
      expect(messageService.showError).not.toHaveBeenCalled();
    });

    /* `atob` throws for a payload that is not base64, the decoder for bytes that are no audio: both
       leave the property as it is and say why, rather than raising the unexpected-error dialog. */
    it('should report a payload that is not base64 without opening the dialog', async () => {
      const result = await service.adjustEmbeddedAudio('data:audio/mpeg;base64,%%%');

      expect(result).toBeNull();
      expect(messageService.showError).toHaveBeenCalledWith('audioImportDecodeFailed');
      expect(decode).not.toHaveBeenCalled();
      expect(dialogMock.open).not.toHaveBeenCalled();
    });

    it('should report bytes that are no audio without opening the dialog', async () => {
      decode.mockRejectedValue(new Error('not audio'));

      const result = await service.adjustEmbeddedAudio(embedded);

      expect(result).toBeNull();
      expect(messageService.showError).toHaveBeenCalledWith('audioImportDecodeFailed');
      expect(dialogMock.open).not.toHaveBeenCalled();
    });

    /* What the import wrote would only be encoded a second time. The button is disabled for it, but
       `disabledInteractive` still lets its click through. */
    it('should refuse an audio already in the format of the import without opening the dialog', async () => {
      const result = await service.adjustEmbeddedAudio(`data:audio/webm;base64,${btoa('abcdef')}`);

      expect(result).toBeNull();
      expect(decode).not.toHaveBeenCalled();
      expect(dialogMock.open).not.toHaveBeenCalled();
      expect(messageService.showError).not.toHaveBeenCalled();
    });

    /* Decoding comes before the dialog, so a long audio leaves time for a second click on the button. */
    it('should open one dialog for a second call while the first is under way, and again once it is done', async () => {
      mockDialogResult({ content: 'data:audio/webm;base64,AAAA', size: 3, channelCount: 1 });

      const first = service.adjustEmbeddedAudio(embedded);
      expect(await service.adjustEmbeddedAudio(embedded)).toBeNull();
      expect(await first).toBe('data:audio/webm;base64,AAAA');
      expect(dialogMock.open).toHaveBeenCalledTimes(1);

      expect(await service.adjustEmbeddedAudio(embedded)).toBe('data:audio/webm;base64,AAAA');
      expect(dialogMock.open).toHaveBeenCalledTimes(2);
    });

    it('should refuse a browser that cannot encode without decoding', async () => {
      vi.spyOn(AudioTranscoder, 'isSupported').mockResolvedValue(false);

      const result = await service.adjustEmbeddedAudio(embedded);

      expect(result).toBeNull();
      expect(messageService.showError).toHaveBeenCalledWith('audioImportUnsupported');
      expect(decode).not.toHaveBeenCalled();
    });
  });

  /* The validation area follows the findings, so a second one would only show the same; a host replaying loads
     would otherwise stack them (#1129). */
  describe('the validation area', () => {
    let closed: Subject<void>;

    beforeEach(() => {
      closed = new Subject<void>();
      dialogMock.open.mockReturnValue({ afterClosed: () => closed });
    });

    it('should open only once while it is open', () => {
      service.showVariableInfoFindingsDialog();
      service.showVariableInfoFindingsDialog();

      expect(dialogMock.open).toHaveBeenCalledTimes(1);
      expect(dialogMock.open).toHaveBeenCalledWith(VariableInfoFindingsDialogComponent, expect.anything());
    });

    it('should open again once it was closed', () => {
      service.showVariableInfoFindingsDialog();
      closed.next();
      service.showVariableInfoFindingsDialog();

      expect(dialogMock.open).toHaveBeenCalledTimes(2);
    });
  });
});
