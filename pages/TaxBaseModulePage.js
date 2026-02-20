class TaxBaseModulePage {
  constructor(page) {
    this.page = page;
  }

  async clickPageInLeftPanel(pageName) {
    const pageSelector = `text=${pageName}`;
    await this.page.click(pageSelector);
    await this.page.waitForLoadState('networkidle');
  }

  async verifyPageLoaded() {
    // Check if page is not in auth URL (user is still logged in)
    return !this.page.url().includes('auth');
  }

  async navigateAndVerifyPage(pageName) {
    try {
      await this.clickPageInLeftPanel(pageName);
      const isLoaded = await this.verifyPageLoaded();
      return { success: isLoaded, pageName, url: this.page.url() };
    } catch (error) {
      return { success: false, pageName, error: error.message };
    }
  }
}

module.exports = { TaxBaseModulePage };
