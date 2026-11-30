import { Pipe, PipeTransform } from '@angular/core';

/**
 * The height in pixels of a multi-line math field that shows a given number of lines of text (#1703),
 * frame included, or `null` where the field is to have none of its own (`shown` false). MathLive lays the
 * lines out itself, so their room is worked out rather than measured.
 *
 * Measured in the player: the field is 32 px of frame plus one step per line, and a step -- a line and
 * the gap below it -- came to 1.43 to 1.49 times the font size (23.4 px at 16, 29 px at 20, 34.6 px at
 * 24, 41.6 px at 28, 46.8 px at 32). The steps are rounded by MathLive and do not grow evenly with the
 * font size. Taking 1.5 for all keeps every measured line inside its row, so a field of three rows shows
 * three lines without a scrollbar, at the price of about a pixel of room per row.
 *
 * Not the formula area's `AreaRowHeightPipe`: that one gives every row the height of a whole single-line
 * field, which in a multi-line field is room for more than twice as many lines.
 *
 * The rows are the dynamic ones once they are counted, as for the text area's `rows`; until then, and
 * without dynamic rows (`false`), the row count set.
 */
@Pipe({
  name: 'mathFieldRowsHeight',
  standalone: false
})
export class MathFieldRowsHeightPipe implements PipeTransform {
  private static readonly FRAME = 32;
  private static readonly ROW_PER_FONT_SIZE = 1.5;

  transform(shown: boolean, fontSize: number, rowCount: number, dynamicRows: number | false = false): number | null {
    if (!shown) return null;
    const rows = dynamicRows || rowCount;
    return MathFieldRowsHeightPipe.FRAME + rows * MathFieldRowsHeightPipe.ROW_PER_FONT_SIZE * fontSize;
  }
}
