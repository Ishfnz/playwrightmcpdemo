const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { DashboardPage } = require('../pages/DashboardPage');
require('dotenv').config();

const LOGIN_URL = 'https://keycloak.integration.tax.dev.diamos.com/auth/realms/TAX/protocol/openid-connect/auth?client_id=tax-base&redirect_uri=https%3A%2F%2Fintegration.tax.dev.diamos.com%2Ftax-base%2F%3Furls.primaryName%3Dinternal&state=dcc30f7d-f8a4-4207-8a68-d1b87e03ea48&response_mode=fragment&response_type=code&scope=openid&nonce=d0d16797-2ced-487d-96ea-2d79d478e897&code_challenge=GRwztfzXDc2Cto53fTYYhfZxJoWhKma7Cr3Qw0P8VSQ&code_challenge_method=S256';
const USERNAME = 'tax-admin';
const PASSWORD = process.env.PASSWORD;

// Define test cases for different modules
const modules = [
  { name: 'Data Archive', testName: 'Complete Login Flow and Access Data Archive' },
  { name: 'Tax Base', testName: 'Complete Login Flow and Access Tax Base' },
];

// Create a test for each module
modules.forEach((module) => {
  test(module.testName, async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    // Step 1: Navigate to login page
    await loginPage.goto(LOGIN_URL);
    console.log('Page loaded:', page.url());

    // Step 2: Click on 'EN' language button
    try {
      await loginPage.clickLanguageEN();
      console.log('Clicked EN language button');
    } catch (e) {
      console.log('Warning: Could not click EN button -', e.message);
    }

    // Step 3: Enter username 'tax-admin'
    await loginPage.enterUsername(USERNAME);
    console.log('Entered username:', USERNAME);

    // Step 4: Enter password from environment variable
    await loginPage.enterPassword(PASSWORD);
    console.log('Entered password');

    // Step 5: Press Enter to submit login
    await loginPage.pressEnter();
    console.log('Pressed Enter');

    // Wait for dashboard to load with longer timeout
    await page.waitForTimeout(3000);
    await page.waitForLoadState('networkidle');
    console.log('Page loaded after login. URL:', page.url());

    // Debug: Take a screenshot before accessing module
    await page.screenshot({ path: `after-login-${module.name}.png` });
    console.log(`Screenshot saved: after-login-${module.name}.png`);

    // Step 6: Access the specified module
    try {
      await dashboardPage.accessModule(module.name);
      console.log(`Successfully accessed ${module.name}`);
    } catch (e) {
      console.log(`Error: Could not access ${module.name} -`, e.message);
      // Take another screenshot to debug
      await page.screenshot({ path: `error-state-${module.name}.png` });
      throw e;
    }

    // Assertions to verify successful access
    expect(page.url()).not.toContain('auth');
  });
});
