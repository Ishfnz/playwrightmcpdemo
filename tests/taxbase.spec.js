const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { DashboardPage } = require('../pages/DashboardPage');
const { TaxBasePage } = require('../pages/TaxBasePage');
require('dotenv').config();

const LOGIN_URL = 'https://keycloak.integration.tax.dev.diamos.com/auth/realms/TAX/protocol/openid-connect/auth?client_id=tax-base&redirect_uri=https%3A%2F%2Fintegration.tax.dev.diamos.com%2Ftax-base%2F%3Furls.primaryName%3Dinternal&state=dcc30f7d-f8a4-4207-8a68-d1b87e03ea48&response_mode=fragment&response_type=code&scope=openid&nonce=d0d16797-2ced-487d-96ea-2d79d478e897&code_challenge=GRwztfzXDc2Cto53fTYYhfZxJoWhKma7Cr3Qw0P8VSQ&code_challenge_method=S256';
const USERNAME = 'tax-admin';
const PASSWORD = process.env.PASSWORD;

test('Login into Tax Base and Click on Transaction', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const dashboardPage = new DashboardPage(page);
  const taxBasePage = new TaxBasePage(page);

  // Step 1: Navigate to login page
  await loginPage.goto(LOGIN_URL);
  console.log('✓ Page loaded:', page.url());

  // Step 2: Click on 'EN' language button
  try {
    await loginPage.clickLanguageEN();
    console.log('✓ Clicked EN language button');
  } catch (e) {
    console.log('⚠ Warning: Could not click EN button -', e.message);
  }

  // Step 3: Enter username 'tax-admin'
  await loginPage.enterUsername(USERNAME);
  console.log('✓ Entered username:', USERNAME);

  // Step 4: Enter password from environment variable
  await loginPage.enterPassword(PASSWORD);
  console.log('✓ Entered password');

  // Step 5: Press Enter to submit login
  await loginPage.pressEnter();
  console.log('✓ Pressed Enter');

  // Wait for dashboard to load
  await page.waitForTimeout(3000);
  await page.waitForLoadState('networkidle');
  console.log('✓ Dashboard loaded. URL:', page.url());

  // Debug: Take a screenshot after login
  await page.screenshot({ path: 'taxbase-after-login.png' });
  console.log('✓ Screenshot saved: taxbase-after-login.png');

  // Step 6: Access Tax Base module from dropdown
  try {
    await dashboardPage.accessModule('Tax Base');
    console.log('✓ Accessed Tax Base module');
  } catch (e) {
    console.log('✗ Error: Could not access Tax Base -', e.message);
    await page.screenshot({ path: 'taxbase-error-access.png' });
    throw e;
  }

  // Debug: Take a screenshot after accessing Tax Base
  await page.screenshot({ path: 'taxbase-after-access.png' });
  console.log('✓ Screenshot saved: taxbase-after-access.png');

  // Step 7: Click on Transaction
  try {
    await taxBasePage.clickTransaction();
    console.log('✓ Clicked on Transaction');
  } catch (e) {
    console.log('✗ Error: Could not click Transaction -', e.message);
    await page.screenshot({ path: 'taxbase-error-transaction.png' });
    throw e;
  }

  // Debug: Take a screenshot after clicking Transaction
  await page.screenshot({ path: 'taxbase-after-transaction.png' });
  console.log('✓ Screenshot saved: taxbase-after-transaction.png');

  // Assertions to verify successful workflow
  expect(page.url()).not.toContain('auth');
  console.log('✓ Test completed successfully!');
});
