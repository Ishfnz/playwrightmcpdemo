class DashboardPage {
  constructor(page) {
    this.page = page;
    this.taxBaseDropdown = 'text=TAX BASE';
  }

  async clickTaxBaseDropdown() {
    await this.page.click(this.taxBaseDropdown);
    await this.page.waitForLoadState('networkidle');
  }

  async clickModuleOption(moduleName) {
    const moduleSelector = `text=${moduleName}`;
    await this.page.click(moduleSelector);
    await this.page.waitForLoadState('networkidle');
  }

  async accessModule(moduleName) {
    // First click TAX BASE dropdown
    await this.clickTaxBaseDropdown();
    // Then click the specified module
    await this.clickModuleOption(moduleName);
  }
}

module.exports = { DashboardPage };
