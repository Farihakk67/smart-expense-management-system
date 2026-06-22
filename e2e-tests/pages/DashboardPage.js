class DashboardPage {
  constructor(page) {
    this.page = page;
    this.totalExpensesMetric = page.locator('#total-expense-amount');
    this.monthlyBudgetCard = page.locator('#monthly-budget-card');
    this.categoryChart = page.locator('#category-chart-container');
    
    // Sidebar Navigation
    this.dashboardNavBtn = page.locator('#nav-dashboard-btn');
    this.expensesNavBtn = page.locator('#nav-expenses-btn');
    this.settingsNavBtn = page.locator('#nav-settings-btn');
    this.userHeaderName = page.locator('#user-header-name');
    this.logoutBtn = page.locator('#logout-btn');
    
    // Actions
    this.addExpenseBtn = page.locator('#dashboard-add-expense-btn');
    this.recentExpenseRows = page.locator('.expense-row');
  }

  async navigateToDashboard() {
    await this.dashboardNavBtn.click();
  }

  async navigateToExpenses() {
    await this.expensesNavBtn.click();
  }

  async navigateToSettings() {
    await this.settingsNavBtn.click();
  }

  async clickAddExpense() {
    await this.addExpenseBtn.click();
  }

  async getTotalExpense() {
    return await this.totalExpensesMetric.textContent();
  }

  async getLoggedUserName() {
    return await this.userHeaderName.textContent();
  }

  async waitForTotalExpenseChange(previousValue) {
    await this.page.waitForFunction(
      (selector, oldText) => {
        const el = document.querySelector(selector);
        return el && el.textContent !== oldText;
      },
      '#total-expense-amount',
      previousValue
    );
  }

  async logout() {
    await this.logoutBtn.click();
  }
}

module.exports = DashboardPage;
