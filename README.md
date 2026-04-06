# BookCart E2E Test Suite

A production-grade end-to-end test suite for the [BookCart](https://bookcart.azurewebsites.net/) online bookstore, built with **Playwright** and **TypeScript**.

---

## ✅ What's Covered

| Area | Tests |
|------|-------|
| **Authentication** | Login (valid / invalid), registration, duplicate-username rejection, logout |
| **Product Search** | Keyword search, empty-state, category filtering, book detail navigation |
| **Shopping Cart** | Add one / many books, increase qty, decrease qty, remove item, empty-cart state |
| **Checkout** | Unauthenticated redirect, full happy-path, required-field validation |
| **API Layer** | Login, register, book catalogue, category filter, cart endpoints |
| **Visual Regression** | Home, login, register, search results, book-card component |

---

## 🏗 Architecture

```
bookcart-e2e/
├── pages/                  # Page Object Model — one class per screen
│   ├── BasePage.ts         # Shared helpers (nav, wait, cart badge, logout)
│   ├── LoginPage.ts
│   ├── RegisterPage.ts
│   ├── HomePage.ts
│   ├── SearchPage.ts
│   ├── CartPage.ts
│   └── CheckoutPage.ts
│
├── fixtures/
│   ├── index.ts            # Custom `test` object wiring up all page objects
│   └── auth.json           # Saved browser auth state (git-ignored, auto-created)
│
├── utils/
│   └── test-data.ts        # All test constants in one place (URLs, credentials, shipping)
│
├── tests/
│   ├── auth.setup.ts       # Runs once; saves a logged-in session to auth.json
│   ├── auth.spec.ts        # Login / registration / logout tests
│   ├── search.spec.ts      # Search & category navigation tests
│   ├── cart.spec.ts        # Shopping cart management tests
│   ├── checkout.spec.ts    # Full purchase journey tests
│   ├── api.spec.ts         # API-layer tests (no browser, pure HTTP)
│   └── visual.spec.ts      # Screenshot regression tests
│
├── .github/workflows/
│   └── e2e.yml             # GitHub Actions CI — runs on every push & PR
│
├── playwright.config.ts    # Playwright configuration (browsers, retries, reporters)
└── tsconfig.json
```

### Key Design Decisions

| Decision | Why |
|---|---|
| **Page Object Model** | Encapsulates selectors & actions; tests read like plain English |
| **Custom `test` fixture** | All page objects injected via Playwright's DI — no manual `new` in tests |
| **`auth.setup.ts` + setup project** | Login runs once, auth state is reused — avoids repeated login overhead |
| **User-facing selectors** | `getByPlaceholder`, `getByRole`, `getByText` — resilient to DOM refactors |
| **No `sleep()` / `wait(N)`** | Only `waitForLoadState`, `waitForSelector`, `toBeVisible` — zero flakiness from arbitrary delays |
| **Independent tests** | Every test navigates fresh and logs in itself — no inter-test state leakage |

---

## 🚀 Quick Start

### 1 — Prerequisites

- Node.js 18+
- npm 9+

### 2 — Install

```bash
npm install
npx playwright install --with-deps
```

### 3 — Run all tests (Chromium)

```bash
npm test -- --project=chromium
```

### 4 — Open the HTML report

```bash
npm run report
```

---

## 🧪 Running Specific Test Groups

```bash
# Auth tests only
npm run test:auth

# Cart tests only
npm run test:cart

# Search tests only
npm run test:search

# Checkout tests only
npm run test:checkout

# API-layer tests only
npm run test:api

# Run with a visible browser window
npm run test:headed

# Interactive UI mode
npm run test:ui
```

---

## 🌐 Cross-browser Testing

```bash
# Chromium (Chrome / Edge)
npm run test:chromium

# Firefox
npm run test:firefox

# WebKit (Safari)
npm run test:webkit

# Mobile Chrome (Pixel 5 viewport)
npm run test:mobile

# All browsers in parallel
npm test
```

---

## 📸 Visual Regression

```bash
# First run — generate golden baselines
npx playwright test tests/visual --update-snapshots --project=chromium

# Subsequent runs — compare against baselines
npx playwright test tests/visual --project=chromium
```

Snapshots are stored in `tests/visual.spec.ts-snapshots/` and should be committed to source control.

---

## 📊 Reporting

The suite ships with three reporters configured in `playwright.config.ts`:

| Reporter | Output | Command |
|---|---|---|
| **HTML** (native) | `playwright-report/index.html` | `npm run report` |
| **List** | Terminal stdout | automatic |
| **JUnit XML** | `results/junit.xml` | automatic — plug into any CI dashboard |

---

## ⚙️ CI/CD (GitHub Actions)

The workflow at `.github/workflows/e2e.yml` runs automatically on every push and pull-request to `main` / `master` / `develop`.

```
Push → GitHub Actions
         ├── e2e (Chromium)   ─┐
         ├── e2e (Firefox)    ─┼─ parallel, fail-fast: false
         ├── e2e (WebKit)     ─┘
         ├── API tests
         └── Visual regression (main branch only)
```

After each run, the HTML report and any failure screenshots/videos are uploaded as downloadable artifacts (kept for 14 days).

---

## 🔧 Configuration

All test constants live in `utils/test-data.ts`:

```ts
export const EXISTING_USER = { username: 'admin', password: 'admin' };
export const NEW_USER = { firstName: 'Test', ... };
export const SHIPPING = { firstName: 'Test', address: '123 Playwright Lane', ... };
```

Playwright settings (timeouts, retries, base URL) are in `playwright.config.ts`.

---

## 🛡 Flakiness Prevention Checklist

- ✅ No `sleep()` or fixed waits anywhere
- ✅ `waitForLoadState('networkidle')` after every navigation
- ✅ `waitForSelector` / `toBeVisible` before interacting with elements
- ✅ `actionTimeout: 15s`, `navigationTimeout: 30s` configured globally
- ✅ `retries: 2` in CI to handle transient network blips
- ✅ Tests are fully independent — each logs in and navigates fresh
- ✅ `auth.setup.ts` runs as a dedicated project dependency (not inside tests)
