class LoginPage {
  constructor(page) {
    this.page = page;
    this.emailInput = page.locator('#login-email');
    this.passwordInput = page.locator('#login-password');
    this.loginButton = page.locator('#login-submit-btn');
    this.errorBanner = page.locator('#login-error');
  }

  async navigate() {
    await this.page.goto('/');
  }

  async login(email, password) {
    if (!email || !password) {
      await this.emailInput.fill(email);
      await this.passwordInput.fill(password);
      await this.loginButton.click();
      await this.errorBanner.waitFor({ state: 'visible' });
      return;
    }

    const loginResponse = this.page.waitForResponse(
      response => response.url().includes('/api/auth/login') && response.request().method() === 'POST'
    );
    const expensesResponse = this.page.waitForResponse(
      response => response.url().includes('/api/expenses') &&
        !response.url().includes('/api/expenses/stats') &&
        response.request().method() === 'GET'
    ).catch(() => null);
    const statsResponse = this.page.waitForResponse(
      response => response.url().includes('/api/expenses/stats') && response.request().method() === 'GET'
    ).catch(() => null);

    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();

    const response = await loginResponse;
    if (response.ok()) {
      await Promise.all([expensesResponse, statsResponse]);
      await this.page.locator('#user-header-name').waitFor({ state: 'visible' });
    }
  }

  async getErrorMessage() {
    return await this.errorBanner.textContent();
  }
}

module.exports = LoginPage;
