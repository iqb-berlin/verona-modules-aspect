import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { StoredHtml } from 'common/utils/stored-html';

@Pipe({
  name: 'safeResourceHTML',
  standalone: false
})
export class SafeResourceHTMLPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}

  /**
   * The choke point for every stored rich text the app displays -- text element, the labels of
   * checkbox, radio, toggle button and image radio, dropdown options, tooltip, text image panel and
   * the header cells of a table.
   * Formulas are rebuilt from their LaTeX on the way through, for the reasons on
   * `MathFormulaMarkup` (#1105), and the text is filtered, for the reasons on `StoredHtml` (#1805).
   * Angular's own sanitizer is bypassed because it would strip what the editor writes. The pipe is
   * pure, so all of this happens once per distinct text rather than on every change detection run.
   */
  transform(safeHtml: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(StoredHtml.forDisplay(safeHtml));
  }
}
