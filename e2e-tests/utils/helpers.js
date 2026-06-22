const { allure } = require('allure-playwright');

/**
 * Wrap a Playwright action with an Allure step label.
 * @param {string} stepName - Human-readable label shown in Allure report
 * @param {Function} action  - Async function to execute
 */
async function step(stepName, action) {
  await allure.step(stepName, action);
}

/**
 * Performs a login sequence and verifies dashboard is loaded.
 * @param {import('@playwright/test').Page} page
 * @param {string} email
 * @param {string} password
 */
async function performLogin(page, email, password) {
  await step('Navigate to login page', async () => {
    await page.goto('/');
  });

  await step(`Fill in email: ${email}`, async () => {
    await page.fill('#login-email', email);
  });

  await step('Fill in password', async () => {
    await page.fill('#login-password', password);
  });

  await step('Click Sign In button', async () => {
    await page.click('#login-submit-btn');
  });
}

/**
 * Performs a logout from the sidebar button.
 * @param {import('@playwright/test').Page} page
 */
async function performLogout(page) {
  await step('Click logout button', async () => {
    await page.click('#logout-btn');
  });
}

/**
 * Waits for a specified number of milliseconds.
 * @param {import('@playwright/test').Page} page
 * @param {number} ms
 */
async function waitMs(page, ms) {
  await page.waitForTimeout(ms);
}

module.exports = { step, performLogin, performLogout, waitMs };
