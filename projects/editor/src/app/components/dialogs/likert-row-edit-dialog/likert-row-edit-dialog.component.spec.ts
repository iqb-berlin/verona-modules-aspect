// eslint-disable-next-line max-classes-per-file
import {
  Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { Mock } from 'vitest';
import {
  LikertRowElement, LikertRowProperties
} from 'common/models/elements/likert-row';
import { DragNDropValueObject, TextImageLabel, TextLabel } from 'common/models/label-interfaces';
import { SafeResourceHTMLPipe } from 'common/pipes/safe-resource-html.pipe';
import { createSpyObj, SpyObj } from 'common/utils/vitest-spy-object';
import { redraw } from 'common/utils/vitest-redraw';
import { DialogService } from 'editor/src/app/services/dialog.service';
import { IDService } from 'editor/src/app/services/id.service';
import {
  LikertRowEditDialogComponent
} from 'editor/src/app/components/dialogs/likert-row-edit-dialog/likert-row-edit-dialog.component';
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

describe('LikertRowEditDialogComponent', () => {
  let component: LikertRowEditDialogComponent;
  let fixture: ComponentFixture<LikertRowEditDialogComponent>;
  let dialogService: SpyObj<DialogService>;
  let idService: SpyObj<IDService>;
  let dialogRefMock: { close: Mock };
  let row: LikertRowElement;

  const options: TextLabel[] = [{ text: 'trifft zu' }, { text: 'trifft nicht zu' }];

  beforeEach(async () => {
    row = new LikertRowElement({
      type: 'likert-row',
      id: 'likert-row_1',
      alias: 'likert-row_1',
      rowLabel: {
        text: 'Zeile 1',
        imgSrc: null,
        imgFileName: '',
        imgPosition: 'above'
      }
    } as Partial<LikertRowProperties>);
    dialogService = createSpyObj<DialogService>(['importImage', 'compressEmbeddedImage']);
    idService = createSpyObj<IDService>(['isAliasAvailable']);
    idService.isAliasAvailable.mockReturnValue(true);
    dialogRefMock = { close: vi.fn() };

    await TestBed.configureTestingModule({
      declarations: [
        LikertRowEditDialogComponent,
        IsCompressibleImagePipe,
        MockRichTextEditorComponent,
        MockTextImagePanelComponent,
        SafeResourceHTMLPipe
      ],
      imports: [
        CommonModule,
        FormsModule,
        MatDialogModule,
        MatButtonModule,
        MatCheckboxModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatTooltipModule,
        TranslateModule.forRoot()
      ],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: { row, options } },
        { provide: MatDialogRef, useValue: dialogRefMock },
        { provide: DialogService, useValue: dialogService },
        { provide: IDService, useValue: idService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LikertRowEditDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  const getSaveButton = (): HTMLButtonElement => fixture.nativeElement
    .querySelector('.mat-mdc-dialog-actions button') as HTMLButtonElement;

  /* Removing the preset column left a row preset past the end of the list until #1923, and the dialog of such a row
     threw while drawing it. */
  it('should open for a row whose preset is past the end of the list (#1923)', () => {
    component.newLikertRow.value = 5;

    expect(() => fixture.detectChanges()).not.toThrow();
  });

  it('should edit a detached copy of the injected row', () => {
    expect(component.newLikertRow).toBeInstanceOf(LikertRowElement);
    expect(component.newLikertRow).not.toBe(row);
    expect(component.newLikertRow.id).toBe('likert-row_1');
    expect(component.newLikertRow.rowLabel).not.toBe(row.rowLabel);
    expect(component.newLikertRow.rowLabel.text).toBe('Zeile 1');

    component.newLikertRow.rowLabel.text = 'geändert';

    expect(row.rowLabel.text).toBe('Zeile 1');
  });

  /* The panel in the preview is `OnPush`, and the dialog writes into the label in place. */
  it('should show an image and its position in the preview as they are changed (#1903)', async () => {
    dialogService.importImage.mockResolvedValue({ name: 'bild.png', content: 'data:image/png;base64,abc' });
    await component.loadImage();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.shown-image').textContent).toBe('data:image/png;base64,abc');

    component.newLikertRow.rowLabel.imgPosition = 'right';
    redraw(fixture);
    expect(fixture.nativeElement.querySelector('.shown-position').textContent).toBe('right');
  });

  it('should apply the imported image to the copied row label', async () => {
    dialogService.importImage.mockResolvedValue({ name: 'bild.png', content: 'data:image/png;base64,abc' });

    await component.loadImage();

    expect(component.newLikertRow.rowLabel.imgSrc).toBe('data:image/png;base64,abc');
    expect(component.newLikertRow.rowLabel.imgFileName).toBe('bild.png');
    expect(row.rowLabel.imgSrc).toBeNull();
  });

  it('should keep the image untouched when the import is cancelled', async () => {
    dialogService.importImage.mockResolvedValue(null);

    await component.loadImage();

    expect(component.newLikertRow.rowLabel.imgSrc).toBeNull();
  });

  it('should disable saving for an invalid alias', () => {
    const aliasInput = fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement;
    aliasInput.value = 'ungültige ID';
    aliasInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(getSaveButton().disabled).toBe(true);
  });

  /* Refused only after saving, a new row would go with the image and label just entered (#1507). */
  it('should disable saving for an alias someone else holds, regardless of letter case', () => {
    idService.isAliasAvailable.mockReturnValue(false);
    const aliasInput = fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement;
    aliasInput.value = 'Vergeben';
    aliasInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(idService.isAliasAvailable).toHaveBeenCalledWith('Vergeben', row.alias);
    expect(getSaveButton().disabled).toBe(true);
    expect(fixture.nativeElement.querySelector('.alias-taken-hint')).toBeTruthy();
  });

  it('should close with the edited row', async () => {
    // the save button stays disabled until NgModel has published its validity
    await fixture.whenStable();
    fixture.detectChanges();
    getSaveButton().click();

    expect(dialogRefMock.close).toHaveBeenCalledWith(component.newLikertRow);
  });

  /* Compressing an image that is already there: the dialog is the way in, `compressEmbeddedImage`
     does the work, and only the result reaches the copy under edit (#1378). */
  it('should apply the compressed image to the copy', async () => {
    component.newLikertRow.rowLabel.imgSrc = 'data:image/png;base64,gross';
    dialogService.compressEmbeddedImage.mockResolvedValue('data:image/webp;base64,klein');

    await component.compressImage();

    expect(dialogService.compressEmbeddedImage).toHaveBeenCalledWith('data:image/png;base64,gross');
    expect(component.newLikertRow.rowLabel.imgSrc).toBe('data:image/webp;base64,klein');
  });

  // A cancelled dialog answers null, and the image has to stay exactly as it was.
  it('should keep the image untouched when the compression is cancelled', async () => {
    component.newLikertRow.rowLabel.imgSrc = 'data:image/png;base64,gross';
    dialogService.compressEmbeddedImage.mockResolvedValue(null);

    await component.compressImage();

    expect(component.newLikertRow.rowLabel.imgSrc).toBe('data:image/png;base64,gross');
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
});
