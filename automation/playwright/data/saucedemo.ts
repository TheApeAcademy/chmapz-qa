import type { Customer } from '../pages/saucedemo/CheckoutPages';

/** Demo users that SauceDemo lists on its own login page. */
export const users = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
  problem: 'problem_user',
  performanceGlitch: 'performance_glitch_user',
  error: 'error_user',
  visual: 'visual_user',
} as const;

export type SauceUser = (typeof users)[keyof typeof users];

/** Users that can log in (every listed user except locked_out_user). */
export const activeUsers: SauceUser[] = [users.standard, users.problem, users.performanceGlitch, users.error, users.visual];

/** Catalogue as shown to standard_user on 2026-12-03 (the reference "correct" data). */
export const catalogue = [
  { name: 'Sauce Labs Backpack', price: 29.99 },
  { name: 'Sauce Labs Bike Light', price: 9.99 },
  { name: 'Sauce Labs Bolt T-Shirt', price: 15.99 },
  { name: 'Sauce Labs Fleece Jacket', price: 49.99 },
  { name: 'Sauce Labs Onesie', price: 7.99 },
  { name: 'Test.allTheThings() T-Shirt (Red)', price: 15.99 },
] as const;

export const TAX_RATE = 0.08;

export const customer: Customer = { firstName: 'Ana', lastName: 'Lopez', postalCode: '28001' };

export const messages = {
  lockedOut: 'Epic sadface: Sorry, this user has been locked out.',
  badCredentials: 'Epic sadface: Username and password do not match any user in this service',
  usernameRequired: 'Epic sadface: Username is required',
  passwordRequired: 'Epic sadface: Password is required',
  firstNameRequired: 'Error: First Name is required',
  lastNameRequired: 'Error: Last Name is required',
  postalCodeRequired: 'Error: Postal Code is required',
  orderComplete: 'Thank you for your order!',
};
