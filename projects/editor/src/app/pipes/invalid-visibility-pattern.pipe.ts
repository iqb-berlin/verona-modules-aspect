import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'invalidVisibilityPattern',
  standalone: false
})
export class InvalidVisibilityPatternPipe implements PipeTransform {
  /**
   * Whether a rule compares with a pattern that is no regular expression. The player builds one from it, fails,
   * and the section appears at once or never, depending on when the error comes (#1927). Checked is what the
   * player builds, with `^` and `$` added where they are missing (`VisibilityRuleEvaluator`): `a\` alone is no
   * regular expression, `^a\$` is one.
   */
  transform(value: string, operator: string): boolean {
    if (operator !== 'pattern') return false;
    const anchored = `${value.startsWith('^') ? '' : '^'}${value}${value.endsWith('$') ? '' : '$'}`;
    try {
      // eslint-disable-next-line no-new
      new RegExp(anchored);
      return false;
    } catch {
      return true;
    }
  }
}
