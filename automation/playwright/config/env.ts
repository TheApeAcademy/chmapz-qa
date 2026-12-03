import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });

/**
 * One place for every environment-dependent value.
 * Override any URL with an environment variable (for example a staging build in CI).
 */
export const env = {
  champzzBaseURL: process.env.CHAMPZZ_BASE_URL ?? 'https://champzz.vercel.app',
  saucedemoBaseURL: process.env.SAUCEDEMO_BASE_URL ?? 'https://www.saucedemo.com',
  restfulBookerBaseURL: process.env.RESTFUL_BOOKER_BASE_URL ?? 'https://restful-booker.herokuapp.com',

  /** Restful-Booker publishes these demo credentials in its own docs. Overridable for other environments. */
  restfulBookerUser: process.env.RESTFUL_BOOKER_USER ?? 'admin',
  restfulBookerPass: process.env.RESTFUL_BOOKER_PASS ?? 'password123',

  /** SauceDemo prints this password on its login page for every demo user. */
  saucedemoPassword: process.env.SAUCEDEMO_PASSWORD ?? 'secret_sauce',

  isCI: !!process.env.CI,
  /** Firefox and WebKit projects are enabled in CI or when PW_ALL_BROWSERS=1. */
  allBrowsers: !!process.env.CI || process.env.PW_ALL_BROWSERS === '1',
};
