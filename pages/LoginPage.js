class LoginPage {
  constructor(page) {
    this.page = page;
    this.languageButton = 'text=EN';
    this.usernameField = 'input[id="username"]';
    this.passwordField = 'input[id="password"]';
    this.loginButton = 'input[id="kc-login"]';
  }

  async goto(url) {
    await this.page.goto(url);
    await this.page.waitForLoadState('networkidle');
  }

  async clickLanguageEN() {
    await this.page.click(this.languageButton);
  }

  async enterUsername(username) {
    await this.page.fill(this.usernameField, username);
  }

  async enterPassword(password) {
    await this.page.fill(this.passwordField, password);
  }

  async clickLogin() {
    await this.page.click(this.loginButton);
  }

  async pressEnter() {
    await this.page.press(this.passwordField, 'Enter');
  }

  async login(username, password) {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.pressEnter();
    await this.page.waitForLoadState('networkidle');
  }
}

module.exports = { LoginPage };
