import { UnitNavParam } from 'common/models/elements/button';
import { NavigationTarget } from 'player/modules/verona/models/verona';
import { StateVariable } from 'common/models/state-variable';

/**
 * Whether the player may offer a button's action. Templates ask it through
 * `IsEnabledNavigationTargetPipe`, the children of a cloze -- which are created in code -- ask it
 * directly in `CompoundGroupElementComponent`, so both follow one rule.
 */
export class NavigationTargetRule {
  /**
   * Units name the target of a navigation button in small letters (`UnitNavParam`), the player API 7.0 in
   * capitals. Stored units stay as they are; the player translates at the interface (#1623).
   */
  private static readonly navigationTargets: Record<UnitNavParam, NavigationTarget> = {
    first: 'FIRST', last: 'LAST', previous: 'PREVIOUS', next: 'NEXT', end: 'END'
  };

  /** The target the host knows for a button's unit navigation param; `undefined` for a param that is none. */
  static toNavigationTarget(param: UnitNavParam): NavigationTarget | undefined {
    // own keys only: a param like `constructor` must not find what every object inherits
    return Object.hasOwn(NavigationTargetRule.navigationTargets, param) ?
      NavigationTargetRule.navigationTargets[param] : undefined;
  }

  /**
   * Only unit navigation can be forbidden, and only by the host: while it has said nothing --
   * `enabledNavigationTargets` still `undefined` -- everything is allowed, so a player running without a
   * host keeps all its buttons.
   */
  static isEnabled(action: string | null,
                   param: UnitNavParam | number | string | StateVariable | null,
                   enabledNavigationTargets: NavigationTarget[] | undefined): boolean {
    if (!enabledNavigationTargets) {
      return true;
    }
    if (action === 'unitNav') {
      const target = NavigationTargetRule.toNavigationTarget(param as UnitNavParam);
      return !!target && enabledNavigationTargets.includes(target);
    }
    return true;
  }
}
