// ─── Test Data ────────────────────────────────────────────────────────────────
// Centralised constants keep tests DRY and easy to maintain.

export const BASE_URL = 'https://bookcart.azurewebsites.net';

// Existing demo account (always present in the app's seed data)
export const EXISTING_USER = {
  username: 'Pritika123',
  password: 'Pritika@123',
};

// A fresh account created during the auth setup step
export const NEW_USER = {
  firstName: 'Test',
  lastName: 'Automation',
  username: `testuser_${Date.now()}`,
  password: 'Test@1234',
  gender: 'Male',
};

// Books we know exist in the catalogue
export const KNOWN_BOOK = {
  title: 'Harry Potter',
  category: 'Mystery',
};

export const SEARCH_TERMS = {
  valid: 'Harry',
  noResults: 'xyzzy_no_such_book_12345',
  category: 'Fiction',
};

// Checkout / shipping form data
export const SHIPPING = {
  firstName: 'Test',
  lastName: 'Buyer',
  email: 'testbuyer@example.com',
  phone: '5551234567',
  address: '123 Playwright Lane',
  city: 'Test City',
  state: 'Test State',
  zip: '12345',
  country: 'United States',
};

// Paths
export const PATHS = {
  home: '/',
  login: '/login',
  register: '/register',
  cart: '/shopping-cart',
  checkout: '/checkout',
  myOrders: '/myorders',
};

// Storage path for saved auth state (used by setup project)
export const AUTH_FILE = 'fixtures/auth.json';
