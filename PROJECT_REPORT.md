# Smart Expense Management System - Project Report

## 1. Project Overview

The Smart Expense Management System is a full-stack web application developed to help users record, manage, search, filter, and analyze personal expenses. The project follows a complete SDLC-style implementation with frontend development, backend API development, database integration, Docker-based deployment, automated end-to-end testing, and Allure test reporting.

The application provides a secure login flow, an expense dashboard, CRUD operations for expense records, category-based filtering, search functionality, profile management, and CSV export support.

## 2. Objectives

The main objectives of this project are:

- To build a practical expense management application using a modern full-stack architecture.
- To provide secure user authentication using JWT.
- To allow users to create, view, update, and delete expenses.
- To show dashboard metrics and category-wise expense summaries.
- To validate user input and handle negative test cases properly.
- To automate functional, negative, boundary, integration, and end-to-end test scenarios using Playwright.
- To generate a professional Allure report for test execution results.
- To containerize the full application using Docker Compose.

## 3. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JWT, bcryptjs |
| Testing | Playwright |
| Test Reporting | Allure Reports |
| Containerization | Docker, Docker Compose |
| Version Control | Git, GitHub |

## 4. Project Architecture

The project is divided into three major parts:

- `frontend/`: Contains the React single-page application.
- `backend/`: Contains the Express API, database models, authentication middleware, routes, and seed data logic.
- `e2e-tests/`: Contains the Playwright automation framework, test data, page object files, and test specifications.

Docker Compose is used to run MongoDB, backend, and frontend services together. The frontend runs on port `3000`, and the backend API runs on port `5000`.

## 5. Core Application Features

The system includes the following main features:

- User login and logout.
- Protected dashboard access.
- Dashboard summary cards for total expenses and budget information.
- Category-wise visual expense breakdown.
- Recent expenses table.
- Add new expense records.
- Edit existing expenses.
- Delete expenses from the table or detail modal.
- View detailed expense information.
- Search expenses by title.
- Filter expenses by category.
- Client-side and server-side validation for invalid inputs.
- User profile update.
- CSV export for expense data backup.

## 6. Backend Implementation

The backend is built using Node.js and Express.js. MongoDB is used as the database, with Mongoose models for users and expenses.

Important backend components:

- `server.js`: Starts the Express server, connects to MongoDB, seeds initial data, and mounts API routes.
- `config/db.js`: Handles MongoDB connection.
- `models/User.js`: Defines the user schema and password comparison method.
- `models/Expense.js`: Defines the expense schema.
- `routes/auth.js`: Handles login and profile update APIs.
- `routes/expenses.js`: Handles expense CRUD, stats, search, filter, and CSV export APIs.
- `middleware/auth.js`: Protects private routes using JWT authentication.
- `seeder.js`: Seeds the database with demo user and expense data for stable testing.

The backend health check endpoint is:

```text
http://localhost:5000/api/health
```

## 7. Frontend Implementation

The frontend is built with React and Vite. It provides a single-page application experience with dashboard, expense management, and settings views.

Important frontend components:

- `frontend/src/App.jsx`: Main application logic, routing state, forms, API calls, modals, and UI rendering.
- `frontend/src/index.css`: Global styles and visual design.
- `frontend/index.html`: Main HTML entry point.

The frontend communicates with the backend using REST API calls and stores the authenticated user token in local storage.

## 8. Docker Deployment

The application can be started using one Docker Compose command:

```bash
docker compose up --build
```

This starts:

- MongoDB database container.
- Backend API container on `http://localhost:5000`.
- Frontend application container on `http://localhost:3000`.

The user should open the frontend at:

```text
http://localhost:3000
```

Demo login credentials:

```text
Email: john@test.com
Password: 123456
```

## 9. Test Automation

The project includes a complete Playwright end-to-end automation framework using the Page Object Model pattern.

Test files are located in:

```text
e2e-tests/tests/expense.spec.js
```

Page Object files are located in:

```text
e2e-tests/pages/
```

Test data is stored in:

```text
e2e-tests/data/expenseData.json
```

The test suite covers 33 scenarios across the following categories:

| Test Category | Count |
|---|---:|
| Authentication Flows | 7 |
| Dashboard Summaries | 5 |
| Expense CRUD Operations | 8 |
| Search and Category Filters | 5 |
| Input Validation and Boundary Checks | 5 |
| Profile Settings and CSV Export | 2 |
| Full E2E Transaction Lifecycle | 1 |
| Total | 33 |

## 10. Test Execution

To run the test suite:

```bash
cd e2e-tests
npx.cmd playwright test
```

The suite validates login, dashboard metrics, CRUD operations, search, filters, validations, profile update, CSV export, and a full transaction lifecycle flow.

## 11. Allure Report

Allure reporting is integrated with the Playwright framework. After test execution, results are generated inside:

```text
e2e-tests/allure-results
```

To generate the HTML report:

```bash
cd e2e-tests
npm run allure:generate
```

The generated report is available at:

```text
e2e-tests/allure-report
```

The Allure report includes:

- Test execution status.
- Passed and failed test details.
- Screenshots on failure.
- Test videos.
- Playwright traces.
- Test behavior and suite breakdown.

Generated Allure folders are ignored by Git and should not be uploaded to GitHub.

## 12. GitHub Upload Notes

The project is prepared for upload to GitHub. The `.gitignore` file excludes unnecessary generated files such as:

- `node_modules/`
- `e2e-tests/node_modules/`
- `e2e-tests/allure-report/`
- `e2e-tests/allure-results/`
- `e2e-tests/test-results/`
- `e2e-tests/debug.log`
- `.env`
- `backend/.env`

This ensures that only source code, configuration files, test scripts, and documentation are uploaded.

## 13. Repository Link

Target GitHub repository:

```text
https://github.com/Farihakk67/smart-expense-management-system
```

Push command:

```bash
git push -u origin main
```

## 14. Conclusion

The Smart Expense Management System successfully demonstrates a complete full-stack software development workflow. It includes a functional React frontend, a secure Express backend, MongoDB persistence, Docker-based deployment, automated Playwright test coverage, and Allure reporting.

The project is suitable for demonstrating practical SDLC implementation, automated quality assurance, test reporting, and deployment readiness.
