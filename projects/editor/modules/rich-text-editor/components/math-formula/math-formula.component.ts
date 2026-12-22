import {
  Component, OnInit, ViewChild,
  ElementRef,
  ChangeDetectionStrategy
} from '@angular/core';
import { AngularNodeViewComponent } from 'ngx-tiptap';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { MathFormulaMarkup } from 'common/utils/math-formula-markup';

@Component({
  selector: 'aspect-nodeview-math-formula',
  standalone: false,
  templateUrl: './math-formula.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './math-formula.component.scss'
})
export class MathFormulaNodeviewComponent extends AngularNodeViewComponent implements OnInit {
  @ViewChild('editField') editField!: ElementRef<HTMLSpanElement>;
  editMode = false;
  formula = '';
  sanitizedFormula: SafeHtml | undefined;

  constructor(private domSanitizer: DomSanitizer) {
    super();
  }

  ngOnInit(): void {
    this.updateFormula(this.node().attrs.formula);
  }

  toggleEditMode(): void {
    this.editMode = !this.editMode;
    setTimeout(() => this.editField.nativeElement.focus(), 0);
  }

  updateFormula(formula: string) {
    this.formula = formula;
    const markup = formula ? MathFormulaMarkup.fromLatex(formula) : '';
    this.sanitizedFormula = this.domSanitizer.bypassSecurityTrustHtml(markup);
    this.editMode = false;

    // Fix Angular change detection, when TipTap re-renders the something(?)
    setTimeout(() => this.updateAttributes()({
      formula: formula,
      formulaHTML: markup
    }), 0);
  }
}
