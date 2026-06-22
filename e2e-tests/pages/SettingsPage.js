class SettingsPage {
  constructor(page) {
    this.page = page;
    this.nameInput = page.locator('#profile-name');
    this.emailInput = page.locator('#profile-email');
    this.passwordInput = page.locator('#profile-password');
    this.saveBtn = page.locator('#profile-save-btn');
    this.successAlert = page.locator('#profile-success-msg');
    this.exportCsvBtn = page.locator('#export-csv-btn');
  }

  async updateProfile(name, email, password) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    if (password) {
      await this.passwordInput.fill(password);
    }
    await this.saveBtn.click();
  }

  async getSuccessMessage() {
    return await this.successAlert.textContent();
  }

  async triggerCsvDownload() {
    const downloadPromise = this.page.waitForEvent('download');
    await this.exportCsvBtn.click();
    return await downloadPromise;
  }
}

module.exports = SettingsPage;
