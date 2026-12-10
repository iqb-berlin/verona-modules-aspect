import {
  ComponentFixture, TestBed, fakeAsync, tick
} from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ElementRef } from '@angular/core';
import { Mock } from 'vitest';
import {
  MathFormulaNodeviewComponent
} from 'editor/modules/rich-text-editor/components/math-formula/math-formula.component';

describe('MathFormulaNodeviewComponent', () => {
  let component: MathFormulaNodeviewComponent;
  let fixture: ComponentFixture<MathFormulaNodeviewComponent>;
  let updateAttributes: Mock;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MathFormulaNodeviewComponent],
      imports: [FormsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(MathFormulaNodeviewComponent);
    component = fixture.componentInstance;

    // Mock Tiptap node and method
    fixture.componentRef.setInput('node', { attrs: { formula: '\\frac{1}{2}' } });
    updateAttributes = vi.fn();
    fixture.componentRef.setInput('updateAttributes', updateAttributes);

    fixture.detectChanges();
  });

  it('should render formula on init', () => {
    expect(component.formula).toBe('\\frac{1}{2}');
    expect(component.sanitizedFormula).toBeTruthy();
  });

  it('should toggle edit mode', fakeAsync(() => {
    expect(component.editMode).toBe(false);

    // Mock the ViewChild because detectChanges() won't update it immediately in this test setup
    component.editField = {
      nativeElement: { focus: vi.fn() }
    } as unknown as ElementRef<HTMLSpanElement>;

    component.toggleEditMode();
    expect(component.editMode).toBe(true);

    tick(); // for setTimeout
    expect(component.editField.nativeElement.focus).toHaveBeenCalled();
  }));

  it('should update formula and exit edit mode', fakeAsync(() => {
    component.updateFormula('\\sqrt{x}');

    expect(component.formula).toBe('\\sqrt{x}');
    expect(component.editMode).toBe(false);

    tick(); // for setTimeout in updateFormula
    expect(updateAttributes).toHaveBeenCalledWith(expect.objectContaining({
      formula: '\\sqrt{x}'
    }));
  }));

  it('should take a formula MathLive refuses and store its LaTeX as the markup (#1806)', fakeAsync(() => {
    expect(() => component.updateFormula('\\href{www.iqb.de}{Link}')).not.toThrow();
    expect(component.editMode).toBe(false);

    tick();
    expect(updateAttributes).toHaveBeenCalledWith({
      formula: '\\href{www.iqb.de}{Link}',
      formulaHTML: '\\href{www.iqb.de}{Link}'
    });
  }));

  it('should handle empty formula', () => {
    component.updateFormula('');
    expect(component.formula).toBe('');
    expect(component.sanitizedFormula).toBeDefined();
  });
});
