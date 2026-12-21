// eslint-disable-next-line max-classes-per-file
import {
  Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { Mock } from 'vitest';
import { DragNDropValueObject, TextImageLabel } from 'common/models/label-interfaces';
import { createSpyObj, SpyObj } from 'common/utils/vitest-spy-object';
import { redraw } from 'common/utils/vitest-redraw';
import { DialogService } from 'editor/src/app/services/dialog.service';
import {
  LabelEditDialogComponent
} from 'editor/src/app/components/dialogs/label-edit-dialog/label-edit-dialog.component';
import {
  IsCompressibleImagePipe
} from 'editor/modules/editor-shared/pipes/is-compressible-image.pipe';

@Component({
  selector: 'aspect-rich-text-editor',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
class MockRichTextEditorComponent {
  @Input() content!: string | Record<string, unknown>;
  @Input() showReducedControls: boolean = false;
  @Input() showTextAlignment: boolean = false;
  @Output() contentChange = new EventEmitter<string>();
}

@Component({
  selector: 'aspect-text-image-panel',
  template: '<span class="shown-image">{{ label.imgSrc }}</span>' +
    '<span class="shown-position">{{ label.imgPosition }}</span>',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
class MockTextImagePanelComponent {
  @Input() label!: TextImageLabel | DragNDropValueObject;
}

describe('LabelEditDialogComponent', () => {
  let component: LabelEditDialogComponent;
  let fixture: ComponentFixture<LabelEditDialogComponent>;
  let dialogService: SpyObj<DialogService>;
  let dialogRefMock: { close: Mock };

  const configureTestBed = async (label: TextImageLabel, showTextAlignment?: boolean): Promise<void> => {
    dialogService = createSpyObj<DialogService>(['importImage', 'compressEmbeddedImage']);
    dialogRefMock = { close: vi.fn() };

    await TestBed.configureTestingModule({
      declarations: [
        LabelEditDialogComponent,
        IsCompressibleImagePipe,
        MockRichTextEditorComponent,
        MockTextImagePanelComponent
      ],
      imports: [
        CommonModule,
        FormsModule,
        MatDialogModule,
        MatButtonModule,
        MatFormFieldModule,
        MatSelectModule,
        MatTooltipModule,
        TranslateModule.forRoot()
      ],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: { label, showTextAlignment } },
        { provide: MatDialogRef, useValue: dialogRefMock },
        { provide: DialogService, useValue: dialogService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LabelEditDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  describe('with an image label', () => {
    let label: TextImageLabel;

    beforeEach(async () => {
      label = {
        text: 'Beschriftung',
        imgSrc: null,
        imgFileName: '',
        imgPosition: 'above'
      };
      await configureTestBed(label);
    });

    it('should edit a copy of the injected label', () => {
      expect(component.newLabel).toEqual(label);
      expect(component.newLabel).not.toBe(label);

      component.newLabel.text = 'geändert';

      expect(label.text).toBe('Beschriftung');
    });

    it('should show the image panel', () => {
      expect(fixture.nativeElement.querySelector('.image-panel')).toBeTruthy();
    });

    it('should apply the imported image to the copy', async () => {
      dialogService.importImage.mockResolvedValue({ name: 'bild.png', content: 'data:image/png;base64,abc' });

      await component.loadImage();

      expect(component.newLabel.imgSrc).toBe('data:image/png;base64,abc');
      expect(component.newLabel.imgFileName).toBe('bild.png');
    });

    /* The panel in the preview is `OnPush`, and the dialog writes into the label in place. */
    it('should show an image and its position in the preview as they are changed (#1903)', async () => {
      dialogService.importImage.mockResolvedValue({ name: 'bild.png', content: 'data:image/png;base64,abc' });
      await component.loadImage();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.shown-image').textContent).toBe('data:image/png;base64,abc');

      component.newLabel.imgPosition = 'right';
      redraw(fixture);
      expect(fixture.nativeElement.querySelector('.shown-position').textContent).toBe('right');
    });

    it('should keep the image untouched when the import is cancelled', async () => {
      dialogService.importImage.mockResolvedValue(null);

      await component.loadImage();

      expect(component.newLabel.imgSrc).toBeNull();
      expect(component.newLabel.imgFileName).toBe('');
    });

    /* Compressing an image that is already there: the dialog is the way in, `compressEmbeddedImage`
       does the work, and only the result reaches the copy under edit (#1378). */
    it('should apply the compressed image to the copy', async () => {
      component.newLabel.imgSrc = 'data:image/png;base64,gross';
      dialogService.compressEmbeddedImage.mockResolvedValue('data:image/webp;base64,klein');

      await component.compressImage();

      expect(dialogService.compressEmbeddedImage).toHaveBeenCalledWith('data:image/png;base64,gross');
      expect(component.newLabel.imgSrc).toBe('data:image/webp;base64,klein');
    });

    // A cancelled dialog answers null, and the image has to stay exactly as it was.
    it('should keep the image untouched when the compression is cancelled', async () => {
      component.newLabel.imgSrc = 'data:image/png;base64,gross';
      dialogService.compressEmbeddedImage.mockResolvedValue(null);

      await component.compressImage();

      expect(component.newLabel.imgSrc).toBe('data:image/png;base64,gross');
    });

    /* Both answers arrive after the click was drawn, and nothing else redraws the dialog then (#1903). */
    it('should show an image once it is loaded, and once it is compressed (#1903)', async () => {
      const shownImage = () => fixture.nativeElement.querySelector('.shown-image').textContent;
      dialogService.importImage.mockResolvedValue({ name: 'bild.png', content: 'data:image/png;base64,gross' });
      dialogService.compressEmbeddedImage.mockResolvedValue('data:image/webp;base64,klein');
      await fixture.whenStable();
      fixture.detectChanges();

      await component.loadImage();
      fixture.detectChanges();
      expect(shownImage()).toBe('data:image/png;base64,gross');

      await fixture.whenStable();
      fixture.detectChanges();
      await component.compressImage();
      fixture.detectChanges();
      expect(shownImage()).toBe('data:image/webp;base64,klein');
    });

    it('should close with the edited copy', () => {
      const saveButton = fixture.nativeElement.querySelector('.mat-mdc-dialog-actions button') as HTMLButtonElement;

      saveButton.click();

      expect(dialogRefMock.close).toHaveBeenCalledWith(component.newLabel);
    });
  });

  /* An image without a position stands left of the text, and the select names it so (#1898). */
  describe('with an image position missing', () => {
    it('should name the position of an image left (#1898)', async () => {
      await configureTestBed(
        { text: '', imgSrc: 'data:image/png;base64,abc', imgFileName: 'bild.png' } as TextImageLabel
      );

      expect(component.newLabel.imgPosition).toBe('left');
    });

    it('should keep the position an image has', async () => {
      await configureTestBed({
        text: '', imgSrc: 'data:image/png;base64,abc', imgFileName: 'bild.png', imgPosition: 'right'
      });

      expect(component.newLabel.imgPosition).toBe('right');
    });

    it('should name it left once an image is loaded, not before (#1898)', async () => {
      await configureTestBed({ text: '', imgSrc: null } as TextImageLabel);
      expect(component.newLabel.imgPosition).toBeUndefined();
      dialogService.importImage.mockResolvedValue({ name: 'bild.png', content: 'data:image/png;base64,abc' });

      await component.loadImage();

      expect(component.newLabel.imgPosition).toBe('left');
    });
  });

  describe('with a text only label', () => {
    beforeEach(async () => {
      await configureTestBed({ text: 'Nur Text' } as TextImageLabel);
    });

    it('should not show the image panel', () => {
      expect(fixture.nativeElement.querySelector('.image-panel')).toBeNull();
    });

    it('should leave the text alignment out of the editor by default', () => {
      const editor = fixture.debugElement.query(By.directive(MockRichTextEditorComponent))
        .componentInstance as MockRichTextEditorComponent;
      expect(editor.showTextAlignment).toBe(false);
    });
  });

  /* A table header cell is edited here and asks for the alignment (#1430). */
  describe('with the text alignment asked for', () => {
    beforeEach(async () => {
      await configureTestBed({ text: 'Kopf' } as TextImageLabel, true);
    });

    it('should hand the request on to the editor', () => {
      const editor = fixture.debugElement.query(By.directive(MockRichTextEditorComponent))
        .componentInstance as MockRichTextEditorComponent;
      expect(editor.showReducedControls).toBe(true);
      expect(editor.showTextAlignment).toBe(true);
    });
  });
});
