# 💸 Smart Expense Management System

A full-stack MERN application with complete SDLC automation — Jira, Docker, Playwright E2E, and Allure reports.

---

## 🗂️ Jira Structure

| Type      | Key          | Title                              |
|-----------|--------------|------------------------------------|
| Epic      | SCRUM-5      | Smart Expense Management System    |
| Story 1   | SCRUM-6      | Login System                       |
| Story 2   | SCRUM-7      | Logout System                      |
| Story 3   | SCRUM-8      | Dashboard Overview                 |
| Story 4   | SCRUM-9      | Add Expense                        |
| Story 5   | SCRUM-10     | Edit Expense                       |
| Story 6   | SCRUM-11     | Delete Expense                     |
| Story 7   | SCRUM-12     | View Expenses                      |
| Story 8   | SCRUM-13     | Search Expenses                    |
| Story 9   | SCRUM-14     | Filter by Category                 |
| Story 10  | SCRUM-15     | Monthly Summary                    |
| Story 11  | SCRUM-16     | Expense Details Page               |
| Story 12  | SCRUM-17     | Input Validation                   |
| Story 13  | SCRUM-18     | User Profile                       |
| Story 14  | SCRUM-19     | Export CSV                         |
| Story 15  | SCRUM-20     | Reports                            |
| Subtasks  | SCRUM-21..50 | 30 Test Cases (TC-FUNC, TC-NEG...) |

---

## 🏗️ Project Structure

```
smart-expense-management/
├── backend/               # Node.js + Express API
│   ├── config/db.js
│   ├── middleware/auth.js
│   ├── models/
│   ├── routes/
│   ├── seeder.js          # Auto-seeds DB on startup
│   ├── server.js
│   └── Dockerfile
├── frontend/              # React + Vite SPA
│   ├── src/
│   │   ├── App.jsx        # All pages + state management
│   │   └── index.css      # Premium dark theme design system
│   └── Dockerfile
├── e2e-tests/             # Playwright POM test framework
│   ├── data/expenseData.json
│   ├── pages/             # LoginPage, DashboardPage, ExpensePage, SettingsPage
│   ├── tests/expense.spec.js   # 32 E2E test scenarios
│   ├── utils/helpers.js
│   └── playwright.config.js
├── docker-compose.yml
└── package.json
```

---

## 🚀 Running with Docker (Single Command)

```bash
docker compose up --build
```

This will:
1. Start **MongoDB** container
2. Start **backend** API — auto-seeds DB with John Doe's account + 3 expenses
3. Start **frontend** React app

| Service   | URL                        |
|-----------|----------------------------|
| Frontend  | http://localhost:3000      |
| Backend   | http://localhost:5000/api  |

---

## 🔐 Demo Login Credentials

```
Email:    john@test.com
Password: 123456
```

---

## 🧪 Running E2E Tests (Playwright)

```bash
# Install Playwright dependencies (first time)
cd e2e-tests
npm install
npx playwright install chromium

# Run all 32 tests
npm run test:e2e
```

---

## 📊 Allure Reports

```bash
# Generate HTML report from results
npm run allure:generate

# Open report in browser
npm run allure:open
```

---

## 🧩 Test Coverage (33 Tests)

| Category              | Count |
|-----------------------|-------|
| Authentication        | 7     |
| Dashboard Summaries   | 5     |
| Expense CRUD          | 8     |
| Search & Filter       | 5     |
| Input Validation      | 5     |
| Profile & Export      | 2     |
| Full E2E Flow         | 1     |
| **Total**             | **33**|

---

## 📋 Allure Features

- ✅ Screenshots on test failure
- ✅ Video recording of every test
- ✅ Trace viewer (step-by-step replay)
- ✅ Allure test labels by describe block
