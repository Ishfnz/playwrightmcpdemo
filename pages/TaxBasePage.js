class TaxBasePage {
  constructor(page) {
    this.page = page;
    this.transactionButton = 'text=Transaction';
  }

  async clickTransaction() {
    await this.page.click(this.transactionButton);
    await this.page.waitForLoadState('networkidle');
  }
}

module.exports = { TaxBasePage };
