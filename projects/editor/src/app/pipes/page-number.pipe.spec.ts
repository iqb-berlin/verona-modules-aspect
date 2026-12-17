import { Page } from 'common/models/page';
import { PageNumberPipe } from './page-number.pipe';

describe('PageNumberPipe', () => {
  const pipe = new PageNumberPipe();
  const pageOf = (alwaysVisible: boolean): Page => ({ alwaysVisible } as Page);

  it('should count every page when none is permanently visible', () => {
    const pages = [pageOf(false), pageOf(false)];

    expect([0, 1].map(index => pipe.transform(index, pages))).toEqual([1, 2]);
  });

  /* The label above the page counts without the permanently visible page, and the lists said page 2
     for the page labelled 1 (#1896). */
  it('should leave the permanently visible page uncounted and give it no number', () => {
    const pages = [pageOf(true), pageOf(false), pageOf(false)];

    expect([0, 1, 2].map(index => pipe.transform(index, pages))).toEqual([null, 1, 2]);
  });
});
