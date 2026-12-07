import { defineConfig } from 'vitest/config';

/**
 * Vitest options for all five test projects, read through `runnerConfig` of their test targets in
 * `angular.json`. The unit-test builder merges these into the configuration it builds itself.
 *
 * `restoreMocks` restores every spy before each test (#1684, #1780). The builder runs the spec files
 * of a project with `isolate: false`, in one browser context, so a `vi.spyOn` on a static method or
 * on `window` that one spec leaves in place would otherwise reach every spec after it: a later
 * `vi.spyOn` on the same method gets that spy back, with its calls (#1679). The restore runs before
 * each test and at no other time. A spy set in `beforeAll` is gone before the first test, and one set
 * by the last test of a spec file is still in place in that file's `afterAll` and in the next spec
 * file, up to its first test: set spies in `beforeEach` or in the test itself.
 *
 * This used to be an `afterEach` in a file under `setupFiles`. With `--coverage`, @angular/build
 * 21.2 runs such a file for the first spec file only (angular/angular-cli#34137, fixed in 22.2.0),
 * so from the second spec file on, spies were no longer restored and 13 tests in `common` failed
 * under `npm run test:coverage`. An option of Vitest itself does not depend on how often a setup file
 * runs. Guarded by `projects/common/vitest-restore-mocks.spec.ts`.
 */
export default defineConfig({
  test: {
    restoreMocks: true
  }
});
