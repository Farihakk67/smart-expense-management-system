class ExpensePage {
  constructor(page) {
    this.page = page;
    this.searchInput = page.locator('#expense-search-input');
    this.categoryFilter = page.locator('#expense-category-filter');
    this.expenseRows = page.locator('.expense-row');
    this.addExpenseBtn = page.locator('#expenses-add-expense-btn');

    // Add Modal Elements
    this.addModal = page.locator('#add-expense-modal');
    this.addTitleInput = page.locator('#add-title');
    this.addAmountInput = page.locator('#add-amount');
    this.addCategorySelect = page.locator('#add-category');
    this.addDateInput = page.locator('#add-date');
    this.addNotesInput = page.locator('#add-notes');
    this.addSubmitBtn = page.locator('#add-expense-submit-btn');
    this.addErrorAlert = page.locator('.validation-error-alert');

    // Edit Modal Elements
    this.editModal = page.locator('#edit-expense-modal');
    this.editTitleInput = page.locator('#edit-title');
    this.editAmountInput = page.locator('#edit-amount');
    this.editCategorySelect = page.locator('#edit-category');
    this.editDateInput = page.locator('#edit-date');
    this.editNotesInput = page.locator('#edit-notes');
    this.editSubmitBtn = page.locator('#edit-expense-submit-btn');

    // Detail Modal Elements
    this.detailModal = page.locator('#expense-detail-modal');
    this.detailTitle = page.locator('#detail-title');
    this.detailAmount = page.locator('#detail-amount');
    this.detailDate = page.locator('#detail-date');
    this.detailNotes = page.locator('#detail-notes');
    this.detailDeleteBtn = page.locator('#detail-delete-btn');
    this.detailCloseBtn = page.locator('#detail-close-btn');
  }

  async waitForExpensesFetch(action) {
    const responsePromise = this.page.waitForResponse(
      response => response.url().includes('/api/expenses') &&
        !response.url().includes('/api/expenses/stats') &&
        response.request().method() === 'GET'
    );
    await action();
    await responsePromise;
  }

  async search(query) {
    await this.waitForExpensesFetch(() => this.searchInput.fill(query));
  }

  async selectCategoryFilter(category) {
    await this.waitForExpensesFetch(() => this.categoryFilter.selectOption(category));
  }

  async addExpense(title, amount, category, date, notes) {
    const isValidExpense = title && date && Number(amount) > 0;
    const createResponse = isValidExpense
      ? this.page.waitForResponse(
          response => response.url().endsWith('/api/expenses') && response.request().method() === 'POST'
        )
      : null;
    const expensesRefresh = isValidExpense
      ? this.page.waitForResponse(
          response => response.url().includes('/api/expenses') &&
            !response.url().includes('/api/expenses/stats') &&
            response.request().method() === 'GET'
        )
      : null;

    if (!(await this.addModal.isVisible())) {
      await this.addExpenseBtn.click();
    }
    await this.addTitleInput.fill(title);
    await this.addAmountInput.fill(amount);
    await this.addCategorySelect.selectOption(category);
    await this.addDateInput.fill(date);
    if (notes) await this.addNotesInput.fill(notes);
    await this.addSubmitBtn.click();

    if (isValidExpense) {
      await createResponse;
      await expensesRefresh;
      await this.addModal.waitFor({ state: 'hidden' });
    }
  }

  async editExpense(title, amount, category, date, notes) {
    const updateResponse = this.page.waitForResponse(
      response => response.url().includes('/api/expenses/') && response.request().method() === 'PUT'
    );
    const expensesRefresh = this.page.waitForResponse(
      response => response.url().includes('/api/expenses') &&
        !response.url().includes('/api/expenses/stats') &&
        response.request().method() === 'GET'
    );

    await this.editTitleInput.fill(title);
    await this.editAmountInput.fill(amount);
    await this.editCategorySelect.selectOption(category);
    await this.editDateInput.fill(date);
    if (notes) await this.editNotesInput.fill(notes);
    await this.editSubmitBtn.click();

    await updateResponse;
    await expensesRefresh;
    await this.editModal.waitFor({ state: 'hidden' });
  }

  async openAddModal() {
    await this.addExpenseBtn.click();
  }

  async fillAddTitle(title) {
    await this.addTitleInput.fill(title);
  }

  async fillAddAmount(amount) {
    await this.addAmountInput.fill(amount);
  }

  async selectAddCategory(cat) {
    await this.addCategorySelect.selectOption(cat);
  }

  async fillAddDate(date) {
    await this.addDateInput.fill(date);
  }

  async clickAddSubmit() {
    await this.addSubmitBtn.click();
  }

  async getAddErrorMessage() {
    return await this.addErrorAlert.textContent();
  }

  async openRowDetails(index) {
    await this.expenseRows.nth(index).locator('.btn-icon').nth(0).click(); // First icon is Eye/Details
  }

  async openRowEdit(index) {
    await this.expenseRows.nth(index).locator('.btn-icon').nth(1).click(); // Second icon is Edit
  }

  async deleteRowDirect(index) {
    // Listen for confirm dialog
    this.page.once('dialog', async dialog => {
      await dialog.accept();
    });
    const initialCount = await this.expenseRows.count();
    const deleteResponse = this.page.waitForResponse(
      response => response.url().includes('/api/expenses/') && response.request().method() === 'DELETE'
    );
    const expensesRefresh = this.page.waitForResponse(
      response => response.url().includes('/api/expenses') &&
        !response.url().includes('/api/expenses/stats') &&
        response.request().method() === 'GET'
    );
    await this.expenseRows.nth(index).locator('.btn-icon').nth(2).click(); // Third icon is Trash
    await deleteResponse;
    await expensesRefresh;
    // Wait until row count decreases
    await this.page.waitForFunction(
      async (selector, before) => {
        const rows = document.querySelectorAll(selector);
        return rows.length === before - 1;
      },
      '.expense-row',
      initialCount
    );
  }
}

module.exports = ExpensePage;
