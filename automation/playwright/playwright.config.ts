import { defineConfig, devices, type PlaywrightTestProject } from '@playwright/test';
import { env } from './config/env';

/**
 * One block of projects per product. To add a product:
 *   1. put its specs under tests/ui/<product> or tests/api/<product>
 *   2. add one line below with uiProjects(...) or apiProject(...)
 * Tags (@smoke, @regression, @api, @a11y) are filtered with --grep, not with projects.
 */

const browsers = {
  chromium: devices['Desktop Chrome'],
  firefox: devices['Desktop Firefox'],
  webkit: devices['Desktop Safari'],
} as const;

type BrowserName = keyof typeof browsers;

/** Chromium always; Firefox and WebKit only in CI or with PW_ALL_BROWSERS=1 (see config/env.ts). */
function uiProjects(
  product: string,
  baseURL: string,
  opts: { crossBrowser?: boolean; dependencies?: string[]; testIgnore?: RegExp } = {},
): PlaywrightTestProject[] {
  const names: BrowserName[] = opts.crossBrowser && env.allBrowsers ? ['chromium', 'firefox', 'webkit'] : ['chromium'];
  return names.map((browser) => ({
    name: `${product}-${browser}`,
    testDir: `./tests/ui/${product}`,
    testIgnore: opts.testIgnore,
    dependencies: opts.dependencies,
    use: { ...browsers[browser], baseURL },
  }));
}

function apiProject(product: string, baseURL: string): PlaywrightTestProject {
  return {
    name: `${product}-api`,
    testDir: `./tests/api/${product}`,
    use: { baseURL, extraHTTPHeaders: { Accept: 'application/json' } },
  };
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: env.isCI,
  retries: env.isCI ? 1 : 0,
  workers: env.isCI ? 2 : 4,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  outputDir: './test-results',
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['json', { outputFile: 'reports/results.json' }],
    ['junit', { outputFile: 'reports/junit.xml' }],
  ],
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    // Champzz (owned product, live site). Setup logs in the role accounts when credentials exist in .env.
    { name: 'champzz-setup', testDir: './tests/ui/champzz', testMatch: /.*\.setup\.ts/, use: { ...browsers.chromium, baseURL: env.champzzBaseURL } },
    ...uiProjects('champzz', env.champzzBaseURL, { dependencies: ['champzz-setup'], testIgnore: /.*\.setup\.ts/ }),

    // Practice targets.
    ...uiProjects('saucedemo', env.saucedemoBaseURL, { crossBrowser: true }),
    apiProject('restful-booker', env.restfulBookerBaseURL),

    // Spotify Web API (owner's own developer app). Run: npx playwright test --project=spotify-api
    { name: 'spotify-api', testDir: './tests/api/spotify' },
  ],
});
