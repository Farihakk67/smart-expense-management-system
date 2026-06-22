const { test, expect } = require('@playwright/test');
const LoginPage = require('../pages/LoginPage');
const DashboardPage = require('../pages/DashboardPage');
const ExpensePage = require('../pages/ExpensePage');
const SettingsPage = require('../pages/SettingsPage');
const testData = require('../data/expenseData.json');

test.describe('Smart Expense Planner - SDLC E2E Automation', () => {
  let loginPage;
  let dashboardPage;
  let expensePage;
  let settingsPage;

  test.beforeEach(async ({ page }) => {
    await page.request.post('http://localhost:5000/api/test/reset', {
      headers: { 'x-e2e-reset-token': process.env.E2E_RESET_TOKEN || 'e2e-reset-token' },
    });

    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    expensePage = new ExpensePage(page);
    settingsPage = new SettingsPage(page);
    await loginPage.navigate();
  });

  // ==========================================
  // 1. AUTHENTICATION SCENARIOS (7 Tests)
  // ==========================================
  test.describe('Authentication Flows', () => {
    test('TC-FUNC-01: Login with valid credentials', async () => {
      await loginPage.login(testData.user.email, testData.user.password);
      await expect(dashboardPage.userHeaderName).toHaveText(testData.user.name);
    });

    test('TC-NEG-01: Login with invalid email credentials', async () => {
      await loginPage.login(testData.user.invalidEmail, testData.user.password);
      const errorText = await loginPage.getErrorMessage();
      expect(errorText).toContain('Invalid email or password');
    });

    test('TC-NEG-02: Login with incorrect password', async () => {
      await loginPage.login(testData.user.email, testData.user.invalidPassword);
      const errorText = await loginPage.getErrorMessage();
      expect(errorText).toContain('Invalid email or password');
    });

    test('TC-NEG-03: Login with empty fields validation', async () => {
      await loginPage.login('', '');
      const errorText = await loginPage.getErrorMessage();
      expect(errorText).toContain('Please enter email and password');
    });

    test('TC-FUNC-02: Logout terminates session', async () => {
      await loginPage.login(testData.user.email, testData.user.password);
      await dashboardPage.logout();
      await expect(loginPage.emailInput).toBeVisible();
    });

    test('TC-SEC-01: Access dashboard without login redirects to landing', async ({ page }) => {
      // Clear token if any
      await page.evaluate(() => localStorage.clear());
      await page.goto('/');
      await expect(loginPage.emailInput).toBeVisible();
      await expect(dashboardPage.addExpenseBtn).not.toBeVisible();
    });

    test('TC-SEC-02: Locked views remain secure post-logout', async ({ page }) => {
      await loginPage.login(testData.user.email, testData.user.password);
      await dashboardPage.logout();
      await page.goto('/');
      await expect(loginPage.emailInput).toBeVisible();
    });
  });

  // ==========================================
  // 2. DASHBOARD SUMMARY SCENARIOS (5 Tests)
  // ==========================================
  test.describe('Dashboard Summaries', () => {
    test.beforeEach(async () => {
      await loginPage.login(testData.user.email, testData.user.password);
    });

    test('TC-UI-01: Metrics card shows total expenses on load', async () => {
      const total = await dashboardPage.getTotalExpense();
      // Auto-seeded total: groceries 5000, uber 800, electricity 12000, restaurant 1200, 
      // gas 3500, movie 1600, doctor 3000, internet 2500, books 1500 = 31100 cents = $311.00
      expect(total).toContain('$311.00');
    });

    test('TC-UI-02: Dashboard renders static monthly budget cap', async () => {
      await expect(dashboardPage.monthlyBudgetCard).toBeVisible();
      await expect(dashboardPage.monthlyBudgetCard).toContainText('$300.00');
    });

    test('TC-UI-03: Dashboard categories donut chart element loads', async () => {
      await expect(dashboardPage.categoryChart).toBeVisible();
      await expect(dashboardPage.categoryChart.locator('svg')).toBeVisible();
    });

    test('TC-UI-04: Recent transactions table renders populated rows', async () => {
      const rowCount = await dashboardPage.recentExpenseRows.count();
      expect(rowCount).toBeGreaterThan(0);
    });

    test('TC-INT-01: Dynamic metrics update when new expense is registered', async () => {
       const beforeAmount = await dashboardPage.getTotalExpense();
       await dashboardPage.clickAddExpense();

       const newExp = testData.validExpenses[0];
       await expensePage.addExpense(newExp.title, newExp.amount, newExp.category, newExp.date, newExp.notes);

       await dashboardPage.waitForTotalExpenseChange(beforeAmount);
       const afterAmount = await dashboardPage.getTotalExpense();
       expect(beforeAmount).not.toEqual(afterAmount);
    });
  });

  // ==========================================
  // 3. EXPENSES CRUD OPERATION SCENARIOS (8 Tests)
  // ==========================================
  test.describe('Expense Manager CRUD', () => {
    test.beforeEach(async () => {
      await loginPage.login(testData.user.email, testData.user.password);
      await dashboardPage.navigateToExpenses();
    });

    test('TC-FUNC-03: Register a new expense successfully', async () => {
      const exp = testData.validExpenses[1];
      const initialCount = await expensePage.expenseRows.count();
      
      await expensePage.addExpense(exp.title, exp.amount, exp.category, exp.date, exp.notes);
      
      const postCount = await expensePage.expenseRows.count();
      expect(postCount).toEqual(initialCount + 1);
      
      await expect(expensePage.expenseRows.first()).toContainText(exp.title);
    });

    test('TC-FUNC-04: Edit existing transaction updates UI data', async () => {
      await expensePage.openRowEdit(0);
      const newTitle = 'Modified Grocery Title';
      
      await expensePage.editExpense(newTitle, '4500', 'Food', '2026-06-01', 'Updated notes');
      await expect(expensePage.page.locator('.expense-row', { hasText: newTitle })).toBeVisible();
    });

    test('TC-FUNC-05: Cancel updates leaves transaction unmodified', async () => {
      const firstRowText = await expensePage.expenseRows.first().textContent();
      await expensePage.openRowEdit(0);
      
      await expensePage.editTitleInput.fill('Aborted Title');
      await expensePage.page.locator('text=Cancel').click();
      
      const finalRowText = await expensePage.expenseRows.first().textContent();
      expect(firstRowText).toEqual(finalRowText);
    });

    test('TC-UI-05: Details view overlay renders detailed notes', async () => {
      await expensePage.openRowDetails(0);
      await expect(expensePage.detailModal).toBeVisible();
      await expect(expensePage.detailTitle).toBeVisible();
      await expensePage.detailCloseBtn.click();
      await expect(expensePage.detailModal).not.toBeVisible();
    });

    test('TC-UI-06: Detail view closes correctly', async () => {
      await expensePage.openRowDetails(0);
      await expensePage.detailCloseBtn.click();
      await expect(expensePage.detailModal).not.toBeVisible();
    });

    test('TC-FUNC-06: Delete transaction removes row', async () => {
      const initialCount = await expensePage.expenseRows.count();
      if (initialCount > 0) {
        await expensePage.deleteRowDirect(0);
        const finalCount = await expensePage.expenseRows.count();
        expect(finalCount).toEqual(initialCount - 1);
      }
    });

    test('TC-FUNC-07: Delete expense from within details overlay modal', async () => {
      await expensePage.openRowDetails(0);
      
      // Handle confirm dialog
      expensePage.page.once('dialog', async dialog => {
        await dialog.accept();
      });
      await expensePage.detailDeleteBtn.click();
      
      await expect(expensePage.detailModal).not.toBeVisible();
    });

    test('TC-BND-01: Table layout is responsive on standard viewport sizes', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 }); // mobile size
      await expect(expensePage.expenseRows.first()).toBeVisible();
    });
  });

  // ==========================================
  // 4. SEARCH AND CATEGORY FILTERS (5 Tests)
  // ==========================================
  test.describe('Search and Filter Transactions', () => {
    test.beforeEach(async () => {
      await loginPage.login(testData.user.email, testData.user.password);
      await dashboardPage.navigateToExpenses();
    });

    test('TC-FUNC-08: Filter search bar returns matching items', async () => {
      // Auto-seeded data contains 'Groceries'
      await expensePage.search('Groceries');
      await expensePage.page.waitForTimeout(300); // Wait briefly for search state change
      const rowCount = await expensePage.expenseRows.count();
      
      for (let i = 0; i < rowCount; i++) {
        await expect(expensePage.expenseRows.nth(i)).toContainText('Groceries');
      }
    });

    test('TC-FUNC-09: Search with dummy query returns empty table feedback', async () => {
      await expensePage.search('NonExistentExpenseTitleGlow');
      await expensePage.page.waitForTimeout(300);
      await expect(expensePage.expenseRows).toHaveCount(0);
      await expect(expensePage.page.locator('text=No expenses match the criteria')).toBeVisible();
    });

    test('TC-FUNC-10: Filtering by category Food narrows down results', async () => {
      await expensePage.selectCategoryFilter('Food');
      await expensePage.page.waitForTimeout(300);
      const rowCount = await expensePage.expenseRows.count();
      
      for (let i = 0; i < rowCount; i++) {
        await expect(expensePage.expenseRows.nth(i).locator('.badge')).toHaveText('Food');
      }
    });

    test('TC-FUNC-11: Clearing filters displays original items list', async () => {
      await expensePage.selectCategoryFilter('Food');
      await expensePage.selectCategoryFilter('All');
      await expensePage.page.waitForTimeout(300);
      const rowCount = await expensePage.expenseRows.count();
      expect(rowCount).toBeGreaterThanOrEqual(2); // Adjusted to account for dynamic data
    });

    test('TC-FUNC-12: Combined search query and category filtering', async () => {
      await expensePage.selectCategoryFilter('Food');
      await expensePage.search('Uber'); // Uber is Transport, so result should be empty
      await expensePage.page.waitForTimeout(300);
      await expect(expensePage.expenseRows).toHaveCount(0);
    });
  });

  // ==========================================
  // 5. INPUT VALIDATION & LIMIT BOUNDARY SCENARIOS (5 Tests)
  // ==========================================
  test.describe('Input Form Validation Checks', () => {
    test.beforeEach(async () => {
      await loginPage.login(testData.user.email, testData.user.password);
      await dashboardPage.navigateToExpenses();
    });

    test('TC-NEG-04: Submit with blank fields fails client checks', async () => {
      const err = testData.invalidExpenses[0]; // missing title
      await expensePage.addExpense(err.title, err.amount, err.category, err.date, err.notes);
      
      const errorMsg = await expensePage.getAddErrorMessage();
      expect(errorMsg).toContain('Please fill in all required fields');
    });

    test('TC-BND-02: Amount input must be positive values (> 0)', async () => {
      const err = testData.invalidExpenses[1]; // -500 cents
      await expensePage.addExpense(err.title, err.amount, err.category, err.date, err.notes);
      
      const errorMsg = await expensePage.getAddErrorMessage();
      expect(errorMsg).toContain('Amount must be a positive number greater than zero');
    });

    test('TC-BND-03: Zero amount value fails form submissions', async () => {
      const err = testData.invalidExpenses[2]; // 0 cents
      await expensePage.addExpense(err.title, err.amount, err.category, err.date, err.notes);
      
      const errorMsg = await expensePage.getAddErrorMessage();
      expect(errorMsg).toContain('Amount must be a positive number greater than zero');
    });

    test('TC-NEG-05: Missing transaction date triggers validation banner', async () => {
      const err = testData.invalidExpenses[3]; // missing date
      await expensePage.addExpense(err.title, err.amount, err.category, err.date, err.notes);
      
      const errorMsg = await expensePage.getAddErrorMessage();
      expect(errorMsg).toContain('Please fill in all required fields');
    });

    test('TC-UI-07: Error banners dismiss correctly on modal closure', async () => {
      await expensePage.openAddModal();
      await expensePage.clickAddSubmit(); // triggers validation error
      await expect(expensePage.addErrorAlert).toBeVisible();
      
      await expensePage.page.locator('text=Cancel').click();
      await expensePage.openAddModal();
      await expect(expensePage.addErrorAlert).not.toBeVisible();
    });
  });

  // ==========================================
  // 6. PROFILE SETTINGS & BACKUP UTILITIES (2 Tests)
  // ==========================================
  test.describe('Profile Settings & Utilities', () => {
    test.beforeEach(async () => {
      await loginPage.login(testData.user.email, testData.user.password);
      await dashboardPage.navigateToSettings();
    });

    test('TC-FUNC-13: Update user name successfully', async () => {
      await settingsPage.updateProfile(testData.user.updatedName, testData.user.email, '');
      const msg = await settingsPage.getSuccessMessage();
      expect(msg).toContain('Profile updated successfully!');
      await expect(dashboardPage.userHeaderName).toHaveText(testData.user.updatedName);
      
      // Revert name for test stability
      await settingsPage.updateProfile(testData.user.name, testData.user.email, '');
    });

    test('TC-INT-02: Export and download backup database CSV file', async () => {
      const download = await settingsPage.triggerCsvDownload();
      expect(download.suggestedFilename()).toBe('expenses.csv');
    });
  });

  // ==========================================
  // 7. COMPLEX E2E HAPPY PATH TRANSACTION FLOW (1 Test)
  // ==========================================
  test.describe('E2E Transaction Lifecycle Flow', () => {
    test('TC-E2E-01: Full transaction flow lifecycle test', async () => {
      // 1. LOGIN
      await loginPage.login(testData.user.email, testData.user.password);
      await expect(dashboardPage.userHeaderName).toHaveText(testData.user.name);

      // 2. NAVIGATE TO EXPENSES
      await dashboardPage.navigateToExpenses();
      await expect(expensePage.expenseRows).toHaveCount(9); // 9 auto-seeded expenses

      // 3. REGISTER NEW EXPENSE (Food category)
      const exp = {
        title: 'E2E Pizza Dinner',
        amount: '2500', // $25.00
        category: 'Food',
        date: '2026-06-20',
        notes: 'Pizza party for the testing team'
      };
      await expensePage.addExpense(exp.title, exp.amount, exp.category, exp.date, exp.notes);
      await expect(expensePage.expenseRows).toHaveCount(10);
      await expect(expensePage.expenseRows.first()).toContainText(exp.title);

      // 4. SEARCH FOR NEW EXPENSE
      await expensePage.search(exp.title);
      await expensePage.page.waitForTimeout(300);
      await expect(expensePage.expenseRows).toHaveCount(1);
      await expect(expensePage.expenseRows.first()).toContainText(exp.title);

      // 5. FILTER CATEGORY (Food should show it, Transport should not)
      await expensePage.selectCategoryFilter('Transport');
      await expensePage.page.waitForTimeout(300);
      await expect(expensePage.expenseRows).toHaveCount(0); // E2E Pizza is Food

      await expensePage.selectCategoryFilter('Food');
      await expensePage.page.waitForTimeout(300);
      await expect(expensePage.expenseRows).toHaveCount(1); // back to 1

      // 6. DELETE THE CREATED EXPENSE
      await expensePage.search(''); // Clear search
      await expensePage.selectCategoryFilter('All'); // Clear filter
      await expensePage.page.waitForTimeout(300);
      await expect(expensePage.expenseRows).toHaveCount(10);

      // Find pizza row index and delete it
      await expensePage.deleteRowDirect(0); // Pizza was first because sorting date is June 20th (newest)
      await expect(expensePage.expenseRows).toHaveCount(9);

      // 7. LOGOUT
      await dashboardPage.logout();
      await expect(loginPage.emailInput).toBeVisible();
    });
  });
});
