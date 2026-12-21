import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TextMarkingButtonSvgComponent } from './text-marking-button-svg.component';

describe('TextMarkingButtonSvgComponent', () => {
  let fixture: ComponentFixture<TextMarkingButtonSvgComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TextMarkingButtonSvgComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TextMarkingButtonSvgComponent);
  });

  it('should render exactly one icon for every button type', () => {
    const buttonTypes: ('selection' | 'word' | 'range' | 'delete')[] = ['selection', 'word', 'range', 'delete'];
    buttonTypes.forEach(buttonType => {
      fixture.componentRef.setInput('buttonType', buttonType);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('svg').length).toBe(1);
    });
  });

  it('should render the delete icon for the delete button type', () => {
    fixture.componentRef.setInput('buttonType', 'delete');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('svg polygon')).not.toBeNull();
  });

  it('should render a marker icon without polygon for the selection button type', () => {
    fixture.componentRef.setInput('buttonType', 'selection');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('svg polygon')).toBeNull();
    expect(fixture.nativeElement.querySelector('svg path')).not.toBeNull();
  });

  it('should switch the icon when the button type changes', () => {
    fixture.componentRef.setInput('buttonType', 'word');
    fixture.detectChanges();
    const wordPath = fixture.nativeElement.querySelector('svg path')?.getAttribute('d');

    fixture.componentRef.setInput('buttonType', 'range');
    fixture.detectChanges();
    const rangePath = fixture.nativeElement.querySelector('svg path')?.getAttribute('d');

    expect(wordPath).toBeDefined();
    expect(rangePath).toBeDefined();
    expect(wordPath).not.toBe(rangePath);
  });
});
