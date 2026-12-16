import { defineConfig } from 'cypress';
import baseConfig from './cypress.config';

/** Width and height of the screenshots. The editor needs more than 1280 pixels before its properties panel fits. */
const WIDTH = 1600;
const HEIGHT = 900;

/**
 * The scenes that take the screenshots of the authors' help (#1852): `npm run help-screenshots`, then
 * `npm run build-help`. Kept apart from the end-to-end suite, whose specPattern does not reach `e2e/help`, so the
 * suite does not take longer and a scene that fails does not fail it. A headless browser opens a window of 1280×720
 * and crops every screenshot to it, so the window is made as large as the viewport.
 */
export default defineConfig({
  ...baseConfig,
  e2e: {
    ...baseConfig.e2e,
    setupNodeEvents(on, config) {
      on('before:browser:launch', (browser, launchOptions) => {
        if (browser.name === 'electron') {
          Object.assign(launchOptions.preferences, { width: WIDTH, height: HEIGHT });
        } else if (browser.family === 'chromium') {
          launchOptions.args.push(`--window-size=${WIDTH},${HEIGHT}`);
        }
        return launchOptions;
      });
      return baseConfig.e2e?.setupNodeEvents?.(on, config) ?? config;
    },
    specPattern: 'e2e/help/**/*.help.cy.ts',
    screenshotsFolder: 'e2e/help-screenshots',
    screenshotOnRunFailure: false,
    viewportWidth: WIDTH,
    viewportHeight: HEIGHT
  }
});
