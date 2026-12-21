import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Pipe, PipeTransform } from '@angular/core';
import { ValidationErrors } from '@angular/forms';
import { InputElement } from 'common/models/elements/element';
import { ClozeChildErrorMessageComponent } from './cloze-child-error-message.component';

@Pipe({
  name: 'errorTransform',
  standalone: false
})
class MockErrorTransformPipe implements PipeTransform {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  transform(errors: ValidationErrors | null, _elementModel: InputElement): string {
    return `Transformed ${Object.keys(errors || {}).join()}`;
  }
}

describe('ClozeChildErrorMessageComponent', () => {
  let component: ClozeChildErrorMessageComponent;
  let fixture: ComponentFixture<ClozeChildErrorMessageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClozeChildErrorMessageComponent, MockErrorTransformPipe]
    }).compileComponents();

    fixture = TestBed.createComponent(ClozeChildErrorMessageComponent);
    component = fixture.componentInstance;
    component.elementModel = {
      id: 'test-id',
      type: 'text-field',
      dimensions: {
        width: 100, height: 20, isWidthFixed: true, isHeightFixed: true
      }
    } as unknown as InputElement;
    component.errors = null;
    fixture.detectChanges();
  });

  it('should display the message of the present error, and of the next one when it changes', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).not.toContain('Transformed');

    fixture.componentRef.setInput('errors', { required: true });
    fixture.detectChanges();
    expect(compiled.textContent).toContain('Transformed required');

    fixture.componentRef.setInput('errors', { minlength: true });
    fixture.detectChanges();
    expect(compiled.textContent).toContain('Transformed minlength');
  });
});
