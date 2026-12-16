import { UnitNavParam } from 'common/models/elements/button';
import { NavigationTargetRule } from './navigation-target-rule';

describe('NavigationTargetRule', () => {
  it('should allow everything while no enabled navigation targets are given', () => {
    expect(NavigationTargetRule.isEnabled('unitNav', 'next', undefined)).toBe(true);
    expect(NavigationTargetRule.isEnabled('unitNav', 'previous', undefined)).toBe(true);
  });

  it('should allow a unitNav param whose target is enabled in capitals (#1623)', () => {
    expect(NavigationTargetRule.isEnabled('unitNav', 'next', ['PREVIOUS', 'NEXT'])).toBe(true);
  });

  it('should forbid a unitNav param that is not an enabled target', () => {
    expect(NavigationTargetRule.isEnabled('unitNav', 'end', ['PREVIOUS', 'NEXT'])).toBe(false);
    expect(NavigationTargetRule.isEnabled('unitNav', 'next', ['PREVIOUS'])).toBe(false);
    expect(NavigationTargetRule.isEnabled('unitNav', 'next', [])).toBe(false);
  });

  it('should forbid a unitNav param that names no target', () => {
    expect(NavigationTargetRule.isEnabled('unitNav', null, ['NEXT'])).toBe(false);
    expect(NavigationTargetRule.isEnabled('unitNav', 'constructor', ['NEXT'])).toBe(false);
  });

  it('should allow actions other than unitNav', () => {
    expect(NavigationTargetRule.isEnabled('pageNav', 2, [])).toBe(true);
    expect(NavigationTargetRule.isEnabled(null, null, [])).toBe(true);
  });

  it('should translate every unit navigation param into the target of the player API (#1623)', () => {
    const params: UnitNavParam[] = ['first', 'last', 'previous', 'next', 'end'];

    expect(params.map(param => NavigationTargetRule.toNavigationTarget(param)))
      .toEqual(['FIRST', 'LAST', 'PREVIOUS', 'NEXT', 'END']);
  });

  it('should find no target for a param that names none, inherited names included', () => {
    expect(NavigationTargetRule.toNavigationTarget('NEXT' as UnitNavParam)).toBeUndefined();
    expect(NavigationTargetRule.toNavigationTarget('toString' as UnitNavParam)).toBeUndefined();
  });
});
