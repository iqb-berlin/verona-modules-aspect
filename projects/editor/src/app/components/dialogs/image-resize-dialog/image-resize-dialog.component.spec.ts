import {
  ComponentFixture, TestBed, fakeAsync, tick
} from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSliderModule } from '@angular/material/slider';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';
import { ImageResizeDialogData } from 'common/models/image-interfaces';
import { FileService } from 'common/services/file.service';
import { redraw } from 'common/utils/vitest-redraw';
import { BytesPipe } from 'editor/modules/editor-shared/pipes/bytes.pipe';
import { SupportsQualityPipe } from 'editor/src/app/pipes/supports-quality.pipe';
import {
  ImageResizeDialogComponent
} from 'editor/src/app/components/dialogs/image-resize-dialog/image-resize-dialog.component';
import {
  NumberFieldBadInputDirective
} from 'editor/modules/editor-shared/directives/number-field-bad-input.directive';
import { NumberFieldDirective } from 'editor/modules/editor-shared/directives/number-field.directive';

describe('ImageResizeDialogComponent', () => {
  let component: ImageResizeDialogComponent;
  let fixture: ComponentFixture<ImageResizeDialogComponent>;
  let mockDialogData: ImageResizeDialogData;

  beforeEach(async () => {
    mockDialogData = {
      // eslint-disable-next-line @stylistic/max-len
      base64: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      options: {
        maxWidth: 500,
        quality: 0.8
      }
    };

    await TestBed.configureTestingModule({
      declarations: [
        ImageResizeDialogComponent,
        BytesPipe,
        SupportsQualityPipe,
        NumberFieldDirective,
        NumberFieldBadInputDirective
      ],
      imports: [
        CommonModule,
        MatDialogModule,
        FormsModule,
        MatCheckboxModule,
        MatFormFieldModule,
        MatInputModule,
        MatSliderModule,
        MatIconModule,
        MatTooltipModule,
        MatButtonModule,
        TranslateModule.forRoot()
      ],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: mockDialogData },
        { provide: MatDialogRef, useValue: {} }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ImageResizeDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should initialize with provided data', () => {
    expect(component.data.options.maxWidth).toBe(500);
    expect(component.data.options.quality).toBe(0.8);
  });

  describe('SupportsQualityPipe', () => {
    let pipe: SupportsQualityPipe;

    beforeEach(() => {
      pipe = new SupportsQualityPipe();
    });

    it('should return true if targetMimeType is webp', () => {
      expect(pipe.transform('data:image/png;base64,...', 'image/webp')).toBe(true);
    });

    it('should return true for jpeg', () => {
      expect(pipe.transform('data:image/jpeg;base64,...')).toBe(true);
    });

    it('should return false for png', () => {
      expect(pipe.transform('data:image/png;base64,...')).toBe(false);
    });
  });

  it('should set original dimensions on init', () => new Promise<void>(done => {
    // The onload is async, so we wait for the image to be loaded
    setTimeout(() => {
      expect(component.originalWidth).toBe(1);
      expect(component.originalHeight).toBe(1);
      done();
    }, 200);
  }));

  /* The browser reads the picture after the dialog was drawn, so the size has to be drawn afterwards (#1903). */
  it('should show the original dimensions once the picture is read (#1903)', fakeAsync(() => {
    const picture = { width: 640, height: 480 } as HTMLImageElement;
    function createPicture(): HTMLImageElement { return picture; }
    vi.spyOn(window, 'Image').mockImplementation(createPicture);
    vi.spyOn(FileService, 'scaleImage').mockResolvedValue('data:image/png;base64,abcd');
    const dialog = TestBed.createComponent(ImageResizeDialogComponent);
    const originalSize = () => dialog.nativeElement.querySelector('.original-size').textContent;
    dialog.detectChanges();
    tick(300);
    dialog.detectChanges();
    expect(originalSize()).toContain('0 x 0 px');

    picture.onload?.(new Event('load'));
    dialog.detectChanges();

    expect(originalSize()).toContain('640 x 480 px');
    tick(300);
  }));

  /* The unit holds the data URL itself, so its length is the space the picture takes there. The file
     size next to it is what the author knows from the file manager (#1758). */
  it('should give the original both as a file and as the space in the unit', () => {
    expect(component.originalSizeInUnit).toBe(118); // the whole data URL of the fixture
    expect(component.originalFileSize).toBe(89); // three quarters of it
  });

  it('should clamp maxWidth to the original width and sync maxHeight on init', () => new Promise<void>(done => {
    setTimeout(() => {
      expect(component.data.options.maxWidth).toBe(1);
      expect(component.data.options.maxHeight).toBe(1);
      done();
    }, 200);
  }));

  it('should always sync maxHeight to the aspect ratio when the width changes', () => {
    component.originalWidth = 200;
    component.originalHeight = 100;
    component.onWidthChange(100);
    expect(component.data.options.maxHeight).toBe(50);
  });

  it('should always sync maxWidth to the aspect ratio when the height changes', () => {
    component.originalWidth = 200;
    component.originalHeight = 100;
    component.onHeightChange(30);
    expect(component.data.options.maxWidth).toBe(60);
  });

  it('should not sync dimensions while the input is empty', () => {
    component.originalWidth = 200;
    component.originalHeight = 100;
    component.data.options.maxHeight = 75;
    component.onWidthChange(null as unknown as number);
    expect(component.data.options.maxHeight).toBe(75);
  });

  /* The two dimension boxes were bound two-way with an unenforced `min="1"`, so a 0, a negative
     number or an emptied box went into the scaling options and on to `FileService.scaleImage`,
     which is asked for an estimate on every keystroke (#1164). */
  describe('the dimension boxes', () => {
    const widthBox = (): HTMLInputElement => fixture.nativeElement
      .querySelectorAll('input[type="number"]')[0] as HTMLInputElement;

    /* `ngOnInit` loads the image and then clamps the width to it - and the fixture's image is a
       single pixel. Waiting for that to happen before setting a starting point of our own is what
       makes these deterministic; otherwise `img.onload` lands in the middle of a test and puts the
       width back to 1. */
    beforeEach(async () => {
      await new Promise<void>((resolve, reject) => {
        // Bounded on purpose: without it a decoder that never fires would hang the whole block
        // until the runner's timeout, which says nothing about what went wrong.
        let attempts = 0;
        const waitForImage = (): void => {
          attempts += 1;
          if (component.originalWidth !== 0) resolve();
          else if (attempts > 100) reject(new Error('the fixture image never loaded'));
          else setTimeout(waitForImage);
        };
        waitForImage();
      });

      component.originalWidth = 800;
      component.originalHeight = 400;
      component.data.options.maxWidth = 400;
      component.data.options.maxHeight = 200;
      fixture.detectChanges();
      await fixture.whenStable();
    });

    const edit = async (box: HTMLInputElement, value: string): Promise<void> => {
      box.value = value;
      box.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      box.dispatchEvent(new Event('blur'));
      fixture.detectChanges();
      await fixture.whenStable();
    };

    it('should take an edited width and follow it with the height', async () => {
      await edit(widthBox(), '300');

      expect(component.data.options.maxWidth).toBe(300);
      expect(component.data.options.maxHeight).toBe(150); // the aspect ratio is kept
    });

    it('should refuse a width below the minimum and put the box back', async () => {
      await edit(widthBox(), '0');

      expect(component.data.options.maxWidth).toBe(400);
      expect(component.data.options.maxHeight).toBe(200); // and the other box is left alone
      expect(widthBox().value).toBe('400');
    });

    it('should refuse an emptied width', async () => {
      await edit(widthBox(), '');

      expect(component.data.options.maxWidth).toBe(400);
      expect(widthBox().value).toBe('400');
    });
  });

  /* Two notices that only some callers get. Both are decided by the data the dialog was opened with,
     so they are the one thing a spec on the dialog itself can pin (#1378, #1399). */
  describe('the notices for an image that is already in the unit', () => {
    const hint = () => fixture.nativeElement.querySelector('.recompression-hint');
    const warning = () => fixture.nativeElement.querySelector('.fixed-overlays-warning');

    it('should say nothing about a second pass on the way in', () => {
      expect(hint()).toBeNull();
    });

    it('should say what a second pass costs for an image that is already there', () => {
      component.data.isEmbedded = true;
      redraw(fixture);

      expect(hint()).not.toBeNull();
    });

    // The hotspots only matter once the picture would actually get smaller.
    it('should warn about pinned hotspots as soon as the image would shrink', () => {
      component.data.hasFixedOverlays = true;
      component.willResize = true;
      redraw(fixture);

      expect(warning()).not.toBeNull();
    });

    it('should keep the warning away while only the quality changes', () => {
      component.data.hasFixedOverlays = true;
      component.willResize = false;
      redraw(fixture);

      expect(warning()).toBeNull();
    });

    it('should keep the warning away for an element without hotspots', () => {
      component.willResize = true;
      redraw(fixture);

      expect(warning()).toBeNull();
    });
  });

  /* The flag is read synchronously at the start of `updateEstimatedSize`, and it is read here before
     the promise is awaited on purpose: `ngOnInit` loads the image in the background and writes the
     original dimensions when it is done, which would otherwise land in the middle of the test. */
  describe('willResize', () => {
    const decide = (options: { maxWidth: number; maxHeight?: number; uncompressed?: boolean }): boolean => {
      component.originalWidth = 400;
      component.originalHeight = 200;
      component.data.options.maxWidth = options.maxWidth;
      component.data.options.maxHeight = options.maxHeight ?? 200;
      component.data.options.uncompressed = options.uncompressed;
      component.updateEstimatedSize();
      return component.willResize;
    };

    it('should be true when the chosen width is below the original', () => {
      expect(decide({ maxWidth: 300 })).toBe(true);
    });

    it('should be false when the width is left at the original', () => {
      expect(decide({ maxWidth: 400 })).toBe(false);
    });

    /* `scaleImage` scales on either axis, and the height box writes the width back through the
       aspect ratio - for a tall image that rounding can land on the original width again, and a
       width-only comparison would then miss a picture that does get smaller. */
    it('should be true when only the height is below the original', () => {
      expect(decide({ maxWidth: 400, maxHeight: 190 })).toBe(true);
    });

    /* "Originaldatei verwenden" hands the image back untouched, so nothing moves whatever the boxes
       say. */
    it('should be false while the original file is kept', () => {
      expect(decide({ maxWidth: 300, uncompressed: true })).toBe(false);
    });
  });

  /* Green reads as a saving. Since an image that is already in the unit is re-encoded from the
     start, the result can just as well be bigger, and the readout has to say which way it went. */
  describe('the estimated size', () => {
    const readout = () => fixture.nativeElement.querySelector('.estimated-size');

    it('should mark a result that is bigger than what is there now', () => {
      component.originalSizeInUnit = 1000;
      component.estimatedSizeInUnit = 1500;
      redraw(fixture);

      expect(readout().classList).toContain('estimated-size-larger');
      expect(readout().textContent).toContain('newSizeLarger');
    });

    /* Measured against the space in the unit, which the result is given in. The file size is a quarter
       below it, and against that this saving would read as bigger (#1758). */
    it('should leave a saving unmarked', () => {
      component.originalFileSize = 750;
      component.originalSizeInUnit = 1000;
      component.estimatedSizeInUnit = 900;
      redraw(fixture);

      expect(readout().classList).not.toContain('estimated-size-larger');
      expect(readout().textContent).not.toContain('newSizeLarger');
    });
  });

  /* At 100 % a WebP is written without loss, so for a flat graphic 100 % can come out smaller than
     80 %. The label says so, and it is driven through the slider itself, the way an author moves it
     (#1603). */
  describe('the quality label', () => {
    const note = () => fixture.nativeElement.querySelector('.lossless-note');

    const moveSlider = (base64: string, quality: number): void => {
      component.data.base64 = base64;
      fixture.detectChanges();
      const thumb = fixture.nativeElement.querySelector('mat-slider input') as HTMLInputElement;
      thumb.value = String(quality);
      thumb.dispatchEvent(new Event('input'));
      thumb.dispatchEvent(new Event('change'));
      fixture.detectChanges();
    };

    it('should call a WebP at 100 % lossless', () => {
      moveSlider('data:image/webp;base64,AAAA', 1);

      expect(note().textContent).toContain('imageResizeDialog.lossless');
    });

    it('should say nothing below 100 %', () => {
      moveSlider('data:image/webp;base64,AAAA', 0.95);

      expect(note()).toBeNull();
    });

    it('should say nothing for a JPEG, which stays lossy at 100 %', () => {
      moveSlider('data:image/jpeg;base64,AAAA', 1);

      expect(note()).toBeNull();
    });

    // The format that counts is the one written, not the one picked from disk.
    it('should call a picture converted to WebP at 100 % lossless', () => {
      component.onFormatChange(true);
      moveSlider(mockDialogData.base64, 1);

      expect(note()).not.toBeNull();
    });
  });

  /* Scaling the image is what the estimate costs, and where the browser reads the whole picture that
     is around 90 ms of the main thread. Typing a width is a burst of those, and only the last one is
     ever read (#1434). */
  describe('the estimate', () => {
    /* The widths are taken down as the calls come in rather than read off the recorded arguments
       afterwards: those hold the options object itself, which the dialog keeps editing in place. */
    it('should scale once for a burst of edits, with the last of them', fakeAsync(() => {
      const scaled: (number | undefined)[] = [];
      vi.spyOn(FileService, 'scaleImage').mockImplementation((base64, options) => {
        scaled.push(options?.maxWidth);
        return Promise.resolve('data:image/png;base64,abcd');
      });
      component.originalWidth = 800;
      component.originalHeight = 400;

      [500, 400, 300].forEach(width => {
        component.data.options.maxWidth = width;
        component.updateEstimatedSize();
      });
      tick(300);

      expect(scaled).toEqual([300]);
    }));

    it('should mark the figure as stale until the scaling has answered', fakeAsync(() => {
      vi.spyOn(FileService, 'scaleImage').mockResolvedValue('data:image/png;base64,abcd');

      component.updateEstimatedSize();
      expect(component.estimatePending).toBe(true);

      tick(300);
      expect(component.estimatePending).toBe(false);
    }));

    // Not worked back to the bytes of a file: the unit holds the data URL, prefix and all (#1758).
    it('should give the scaled picture as the space it takes in the unit', fakeAsync(() => {
      vi.spyOn(FileService, 'scaleImage').mockResolvedValue('data:image/png;base64,abcd');

      component.updateEstimatedSize();
      tick(300);

      expect(component.estimatedSizeInUnit).toBe(26);
    }));

    it('should show the estimate once the scaling has answered (#1903)', fakeAsync(() => {
      vi.spyOn(FileService, 'scaleImage').mockResolvedValue('data:image/png;base64,abcd');
      const readout = () => fixture.nativeElement.querySelector('.estimated-size');
      component.updateEstimatedSize();
      fixture.detectChanges();
      tick();
      fixture.detectChanges();
      expect(readout()).toBeNull();

      tick(300);
      fixture.detectChanges();

      expect(readout()).not.toBeNull();
    }));

    it('should not scale before the typing has come to rest', fakeAsync(() => {
      const scaling = vi.spyOn(FileService, 'scaleImage')
        .mockResolvedValue('data:image/png;base64,abcd');

      component.updateEstimatedSize();
      tick(299);
      expect(scaling).not.toHaveBeenCalled();

      tick(1);
      expect(scaling).toHaveBeenCalledTimes(1);
    }));
  });

  /* Until the slider is moved, the quality is the dialog's own default rather than a decision, and
     re-encoding on it would put every confirmed upload through the canvas (#1398). */
  it('should not ask for a re-encode before the quality slider is touched', () => {
    expect(component.data.options.recompress).toBeUndefined();
  });

  it('should ask for a re-encode once the quality slider is moved', () => {
    component.onQualityChange();

    expect(component.data.options.recompress).toBe(true);
  });
});
