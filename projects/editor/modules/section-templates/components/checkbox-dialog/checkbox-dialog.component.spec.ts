import {
  ComponentFixture, TestBed, fakeAsync, flush, flushMicrotasks
} from '@angular/core/testing';
import {
  Component, EventEmitter, Input, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { TextFieldModule } from '@angular/cdk/text-field';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { TranslateModule } from '@ngx-translate/core';
import { of, Subject } from 'rxjs';
import { FileService } from 'common/services/file.service';
import { SpyObj, createSpyObj } from 'common/utils/vitest-spy-object';
import { redraw } from 'common/utils/vitest-redraw';
import { DialogService } from 'editor/src/app/services/dialog.service';
import {
  CheckboxWizardDialogComponent
} from 'editor/modules/section-templates/components/checkbox-dialog/checkbox-dialog.component';

@Component({
  standalone: false,
  selector: 'aspect-rich-text-editor',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ''
})
class MockRichTextEditorComponent {
  @Input() content: string = '';
  @Input() placeholder: string = '';
  @Output() contentChange = new EventEmitter<string>();
}

describe('CheckboxWizardDialogComponent', () => {
  let component: CheckboxWizardDialogComponent;
  let fixture: ComponentFixture<CheckboxWizardDialogComponent>;
  let mockDialogService: SpyObj<DialogService>;

  const mockDialogRef = {
    close: vi.fn()
  };

  beforeEach(async () => {
    mockDialogRef.close.mockClear();
    mockDialogService = createSpyObj<DialogService>(['showImageResizeDialog', 'showTextEditDialog']);

    await TestBed.configureTestingModule({
      declarations: [
        CheckboxWizardDialogComponent,
        MockRichTextEditorComponent
      ],
      imports: [
        CommonModule,
        FormsModule,
        DragDropModule,
        TextFieldModule,
        MatDialogModule,
        MatButtonModule,
        MatCheckboxModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        TranslateModule.forRoot()
      ],
      providers: [
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: DialogService, useValue: mockDialogService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CheckboxWizardDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should remove an option from the list', () => {
    component.textOptions = ['a', 'b', 'c'];
    component.removeListItem(component.textOptions, 1);
    expect(component.textOptions).toEqual(['a', 'c']);
  });

  it('should keep the option when editing is cancelled or leaves the text empty', () => {
    component.textOptions = ['a'];
    mockDialogService.showTextEditDialog.mockReturnValue(of(undefined as never));
    component.editItem(component.textOptions, 0);
    mockDialogService.showTextEditDialog.mockReturnValue(of(''));
    component.editItem(component.textOptions, 0);

    expect(component.textOptions).toEqual(['a']);
  });

  it('should offer the wrench for text options only', () => {
    const iconsOfFirstOption = () => Array.from(
      (fixture.nativeElement.querySelector('.drop-list-option') as HTMLElement).querySelectorAll('mat-icon')
    ).map(icon => icon.textContent?.trim());

    component.textOptions = ['a'];
    redraw(fixture);
    expect(iconsOfFirstOption()).toEqual(['build', 'clear']);

    component.useImages = true;
    component.imageOptions = ['data:image/png;base64,abc'];
    redraw(fixture);
    expect(iconsOfFirstOption()).toEqual(['clear']);
  });

  it('should open the text dialog for the option whose wrench is clicked', () => {
    component.textOptions = ['a', 'b'];
    mockDialogService.showTextEditDialog.mockReturnValue(of('edited'));
    redraw(fixture);

    const wrenches = Array.from(fixture.nativeElement.querySelectorAll('.drop-list-option button') as
      NodeListOf<HTMLButtonElement>).filter(button => button.textContent?.includes('build'));
    wrenches[1].click();

    expect(mockDialogService.showTextEditDialog).toHaveBeenCalledWith('b');
    expect(component.textOptions).toEqual(['a', 'edited']);
  });

  it('should reorder options on drop', () => {
    component.textOptions = ['a', 'b', 'c'];
    component.drop({
      previousIndex: 0, currentIndex: 2, container: { data: component.textOptions }
    } as CdkDragDrop<string[]>);
    expect(component.textOptions).toEqual(['b', 'c', 'a']);
  });

  it('should push non-resizable images directly to the list', fakeAsync(() => {
    vi.spyOn(FileService, 'readFileAsText').mockResolvedValue('data:image/gif;base64,abc');
    vi.spyOn(FileService, 'isResizable').mockReturnValue(false);
    const eventTarget = { files: [new File([''], 'test.gif', { type: 'image/gif' })] } as unknown as HTMLInputElement;

    component.loadImage(component.imageOptions, eventTarget);
    flushMicrotasks();

    expect(component.imageOptions).toEqual(['data:image/gif;base64,abc']);
    expect(mockDialogService.showImageResizeDialog).not.toHaveBeenCalled();
  }));

  it('should scale resizable images via the resize dialog', fakeAsync(() => {
    vi.spyOn(FileService, 'readFileAsText').mockResolvedValue('data:image/png;base64,abc');
    vi.spyOn(FileService, 'isResizable').mockReturnValue(true);
    vi.spyOn(FileService, 'scaleImage').mockResolvedValue('data:image/png;base64,scaled');
    mockDialogService.showImageResizeDialog.mockReturnValue(of({ maxWidth: 100 }));
    const eventTarget = { files: [new File([''], 'test.png', { type: 'image/png' })] } as unknown as HTMLInputElement;

    component.loadImage(component.imageOptions, eventTarget);
    flushMicrotasks();

    expect(mockDialogService.showImageResizeDialog).toHaveBeenCalledWith('data:image/png;base64,abc', {});
    expect(component.imageOptions).toEqual(['data:image/png;base64,scaled']);
  }));

  /* Every one of these answers arrives after the click was drawn (#1903). */
  it('should show an edited option once the dialog has answered (#1903)', () => {
    const answer = new Subject<string>();
    mockDialogService.showTextEditDialog.mockReturnValue(answer);
    component.textOptions.push('a');
    redraw(fixture);
    component.editItem(component.textOptions, 0);
    fixture.detectChanges();

    answer.next('edited');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.drop-list-option .text-item').textContent).toBe('edited');
  });

  it('should show an image once it is read, and one once it is scaled (#1903)', async () => {
    const shownImages = () => Array.from(
      fixture.nativeElement.querySelectorAll('.drop-list-option img') as NodeListOf<HTMLImageElement>
    ).map(image => image.getAttribute('src'));
    const eventTarget = { files: [new File([''], 'test.gif')] } as unknown as HTMLInputElement;
    vi.spyOn(FileService, 'readFileAsText').mockResolvedValue('data:image/gif;base64,abcd');
    vi.spyOn(FileService, 'scaleImage').mockResolvedValue('data:image/png;base64,abcd');
    const isResizable = vi.spyOn(FileService, 'isResizable').mockReturnValue(false);
    mockDialogService.showImageResizeDialog.mockReturnValue(of({ maxWidth: 100 }));
    component.useImages = true;
    redraw(fixture);
    await fixture.whenStable();
    fixture.detectChanges();

    await component.loadImage(component.imageOptions, eventTarget);
    fixture.detectChanges();
    expect(shownImages()).toEqual(['data:image/gif;base64,abcd']);

    isResizable.mockReturnValue(true);
    await component.loadImage(component.imageOptions, eventTarget);
    await vi.waitFor(() => expect(component.imageOptions.length).toBe(2));
    fixture.detectChanges();
    expect(shownImages()).toEqual(['data:image/gif;base64,abcd', 'data:image/png;base64,abcd']);
  });

  it('should disable the confirm button until an option is present', () => {
    const confirmButton = fixture.nativeElement.querySelector('div[mat-dialog-actions] button') as HTMLButtonElement;
    expect(confirmButton.disabled).toBe(true);

    component.textOptions.push('option 1');
    redraw(fixture);
    expect(confirmButton.disabled).toBe(false);
  });

  it('should close the dialog with the entered values on confirm', () => {
    component.text1 = 'question';
    component.textOptions = ['a', 'b'];
    component.useImages = false;
    fixture.detectChanges();

    const confirmButton = fixture.nativeElement.querySelector('div[mat-dialog-actions] button') as HTMLButtonElement;
    confirmButton.click();

    expect(mockDialogRef.close).toHaveBeenCalledWith({ text1: 'question', options: ['a', 'b'], useImages: false });
  });

  describe('switching image options (#1610)', () => {
    const addTextOption = (text: string) => {
      const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
      textarea.value = text;
      textarea.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' }));
      fixture.detectChanges();
    };
    /** Focuses first, as a click does, so the text field the switch removes does not blur mid-check. */
    const toggleImageOptions = () => {
      const checkbox = fixture.nativeElement.querySelector('mat-checkbox input') as HTMLInputElement;
      checkbox.focus();
      checkbox.click();
      fixture.detectChanges();
    };
    const uploadImage = (dataUrl: string) => {
      vi.spyOn(FileService, 'readFileAsText').mockResolvedValue(dataUrl);
      vi.spyOn(FileService, 'isResizable').mockReturnValue(false);
      const input = fixture.nativeElement.querySelector('input[type="file"]') as HTMLInputElement;
      Object.defineProperty(input, 'files', { value: [new File([''], 'test.gif', { type: 'image/gif' })] });
      input.dispatchEvent(new Event('change'));
      flush();
      fixture.detectChanges();
    };
    const confirmButton = () => fixture.nativeElement
      .querySelector('div[mat-dialog-actions] button') as HTMLButtonElement;
    const shownTexts = () => Array.from(fixture.nativeElement.querySelectorAll('.drop-list-option .text-item'))
      .map(item => (item as HTMLElement).textContent?.trim());

    it('should not show text options as images, nor hand them over as such', fakeAsync(() => {
      addTextOption('Apfel');
      toggleImageOptions();

      expect(fixture.nativeElement.querySelectorAll('.drop-list-option').length).toBe(0);
      expect(confirmButton().disabled).toBe(true);

      uploadImage('data:image/gif;base64,abc');
      confirmButton().click();

      expect(mockDialogRef.close)
        .toHaveBeenLastCalledWith({ text1: '', options: ['data:image/gif;base64,abc'], useImages: true });
    }));

    it('should bring the text options back, without the images, when switched off again', fakeAsync(() => {
      addTextOption('Apfel');
      toggleImageOptions();
      uploadImage('data:image/gif;base64,abc');
      toggleImageOptions();

      expect(shownTexts()).toEqual(['Apfel']);
      expect(fixture.nativeElement.querySelectorAll('.drop-list-option img').length).toBe(0);

      confirmButton().click();

      expect(mockDialogRef.close).toHaveBeenLastCalledWith({ text1: '', options: ['Apfel'], useImages: false });
    }));
  });
});
