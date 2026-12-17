import { Pipe, PipeTransform } from '@angular/core';
import { Page } from 'common/models/page';
import { ScrollPagesPipe } from 'common/pipes/scroll-pages.pipe';

/**
 * The number a page carries in the editor, as the label above it shows it (`pageView.pageLabel`): the
 * permanently visible page is not counted, as the player does not turn it. That page has no number, and
 * `null` stands for it, so that a list can name it instead. Lists that counted every page called the first
 * page after it page 2 (#1896).
 */
@Pipe({
  name: 'pageNumber',
  standalone: false
})
export class PageNumberPipe implements PipeTransform {
  transform(pageIndex: number, pages: Page[]): number | null {
    const page = pages[pageIndex];
    if (page?.alwaysVisible) return null;
    return new ScrollPagesPipe().transform(pages).indexOf(page) + 1;
  }
}
