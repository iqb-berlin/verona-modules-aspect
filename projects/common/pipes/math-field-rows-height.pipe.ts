import { Pipe, PipeTransform } from '@angular/core';

/**
 * The height in pixels of a multi-line math field that shows a given number of lines of text (#1703),
 * frame included, or `null` where the field is to have none of its own (`shown` false). MathLive lays the
 * lines out itself, so their room is worked out rather than measured.
 *
 * Measured in the player: the field is 32 px of frame plus one step per line, a line and the gap below
 * it. A line of text, set in the unit's font (#1746), steps 1.4 times the font size at every size
 * measured (22.4 px at 16, 28 px at 20, 33.6 px at 24, 39.2 px at 28, 44.8 px at 32). A line with a
 * simple formula such as x+1, laid out by MathLive from the formula font's metrics, steps 1.45 to 1.48
 * times. Taking 1.5 keeps either inside its row, so a field of three rows shows three lines without a
 * scrollbar, at the price of one or two pixels of room per row at the font size of 20. A line with a
 * fraction is taller still; the editor says so beside the rows.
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
