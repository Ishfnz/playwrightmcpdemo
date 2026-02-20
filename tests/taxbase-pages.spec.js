const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { DashboardPage } = require('../pages/DashboardPage');
const { TaxBaseModulePage } = require('../pages/TaxBaseModulePage');
require('dotenv').config();

const LOGIN_URL = 'https://keycloak.integration.tax.dev.diamos.com/auth/realms/TAX/protocol/openid-connect/auth?client_id=tax-base&redirect_uri=https%3A%2F%2Fintegration.tax.dev.diamos.com%2Ftax-base%2F%3Furls.primaryName%3Dinternal&state=dcc30f7d-f8a4-4207-8a68-d1b87e03ea48&response_mode=fragment&response_type=code&scope=openid&nonce=d0d16797-2ced-487d-96ea-2d79d478e897&code_challenge=GRwztfzXDc2Cto53fTYYhfZxJoWhKma7Cr3Qw0P8VSQ&code_challenge_method=S256';
const USERNAME = 'tax-admin';
const PASSWORD = process.env.PASSWORD;

// Define all pages in Tax Base left panel
const taxBasePages = [
  'Transaction',
  'Taxlot',
  'Gross Assessment Basis',
  'TaxBox',
  'User Manual',
];

test.describe('Tax Base Module - All Pages Navigation', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    // Login and navigate to Tax Base
    await loginPage.goto(LOGIN_URL);
    console.log('✓ Navigated to login page');

    try {
      await loginPage.clickLanguageEN();
    } catch (e) {
      console.log('⚠ Could not click EN language button');
    }

    await loginPage.enterUsername(USERNAME);
    await loginPage.enterPassword(PASSWORD);
    await loginPage.pressEnter();

    await page.waitForTimeout(3000);
    await page.waitForLoadState('networkidle');
    console.log('✓ Logged in successfully');

    // Access Tax Base module
    await dashboardPage.accessModule('Tax Base');
    console.log('✓ Accessed Tax Base module');

    // Wait for module to fully render
    await page.waitForTimeout(1000);
  });

  // Create a test for each page
  taxBasePages.forEach((pageName) => {
    test(`Navigate to ${pageName} page and verify it opens`, async ({ page }) => {
      const taxBaseModulePage = new TaxBaseModulePage(page);

      console.log(`\n--- Testing Page: ${pageName} ---`);

      // Click on the page in left panel
      try {
        await taxBaseModulePage.clickPageInLeftPanel(pageName);
        console.log(`✓ Clicked on ${pageName}`);
      } catch (e) {
        console.log(`✗ Failed to click on ${pageName} -`, e.message);
        throw e;
      }

      // Verify page loaded
      const isLoaded = await taxBaseModulePage.verifyPageLoaded();
      console.log(`✓ Page URL: ${page.url()}`);

      // Take screenshot
      await page.screenshot({ path: `taxbase-page-${pageName.toLowerCase().replace(/\s+/g, '-')}.png` });
      console.log(`✓ Screenshot saved: taxbase-page-${pageName.toLowerCase().replace(/\s+/g, '-')}.png`);

      // Assertion
      expect(isLoaded).toBe(true);
      console.log(`✓ ${pageName} page verification passed!`);
    });
  });
});

// Optional: Create a test that navigates through all pages in sequence
test('Tax Base Module - Navigate Through All Pages in Sequence', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const dashboardPage = new DashboardPage(page);
  const taxBaseModulePage = new TaxBaseModulePage(page);

  // Login and navigate to Tax Base
  await loginPage.goto(LOGIN_URL);
  await loginPage.clickLanguageEN().catch(() => {});
  await loginPage.enterUsername(USERNAME);
  await loginPage.enterPassword(PASSWORD);
  await loginPage.pressEnter();

  await page.waitForTimeout(3000);
  await page.waitForLoadState('networkidle');

  await dashboardPage.accessModule('Tax Base');
  await page.waitForTimeout(1000);

  console.log('\n=== Sequential Page Navigation Test ===');

  // Navigate through all pages
  for (const pageName of taxBasePages) {
    const result = await taxBaseModulePage.navigateAndVerifyPage(pageName);
    
    if (result.success) {
      console.log(`✓ ${result.pageName} - Opened successfully (${result.url})`);
      await page.screenshot({ path: `sequential-${pageName.toLowerCase().replace(/\s+/g, '-')}.png` });
    } else {
      console.log(`✗ ${result.pageName} - Failed to open (${result.error})`);
      throw new Error(`Failed to navigate to ${result.pageName}`);
    }
  }

  console.log('\n✓ All pages navigation completed successfully!');
});
