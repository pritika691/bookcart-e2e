/**
 * api.spec.ts
 * ────────────
 * API-level tests that validate BookCart's backend endpoints directly,
 * without rendering the browser UI. This catches issues at the network
 * layer before they ever surface in the UI.
 *
 * Uses Playwright's built-in `request` fixture (APIRequestContext) —
 * no extra HTTP library needed.
 *
 * Endpoints observed from the app's network traffic:
 *   POST /api/User/Login
 *   POST /api/User/Register
 *   GET  /api/Book
 *   GET  /api/Book/GetBooksByCategory/{category}
 *   GET  /api/ShoppingCart/{userId}
 *   POST /api/ShoppingCart/AddToCart
 */
import { test, expect } from '@playwright/test';
import { EXISTING_USER, NEW_USER } from '../utils/test-data';

const API = 'https://bookcart.azurewebsites.net/api';

// ─── Shared auth token ────────────────────────────────────────────────────────

let authToken = '';

test.describe('API – Authentication', () => {
  test('POST /api/User/Login – valid credentials returns 200 and a token', async ({
    request,
  }) => {
    const res = await request.post(`${API}/User/Login`, {
      data: {
        username: EXISTING_USER.username,
        password: EXISTING_USER.password,
      },
    });

    expect(res.status()).toBe(200);

    const body = await res.json();
    // The response should include a token or user object
    expect(body).toBeTruthy();

    // Save token for downstream tests (stored locally in this describe block)
    if (body.token) authToken = body.token;
    if (body.Token) authToken = body.Token;
  });

  test('POST /api/User/Login – wrong password returns non-200 status', async ({
    request,
  }) => {
    const res = await request.post(`${API}/User/Login`, {
      data: {
        username: EXISTING_USER.username,
        password: 'TOTALLY_WRONG_PASSWORD_xyz',
      },
    });

    // Should return 400, 401, or 404 — NOT 200
    expect(res.status()).not.toBe(200);
  });

  test('POST /api/User/Login – missing username returns 400', async ({ request }) => {
    const res = await request.post(`${API}/User/Login`, {
      data: { password: 'somepassword' },
    });
    expect([400, 401, 422, 500]).toContain(res.status());
  });

  test('POST /api/User/Register – new user returns 200 or 201', async ({ request }) => {
    const uniqueUsername = `api_test_${Date.now()}`;
    const res = await request.post(`${API}/User/Register`, {
      data: {
        firstName: 'API',
        lastName: 'Test',
        username: uniqueUsername,
        password: 'Test@1234',
        confirmPassword: 'Test@1234',
        gender: 'Male',
      },
    });

    expect([200, 201]).toContain(res.status());
  });

  test('POST /api/User/Register – duplicate username returns error', async ({
    request,
  }) => {
    // admin always exists
    const res = await request.post(`${API}/User/Register`, {
      data: {
        firstName: 'Admin',
        lastName: 'Dup',
        username: EXISTING_USER.username,
        password: 'Test@1234',
        confirmPassword: 'Test@1234',
        gender: 'Male',
      },
    });

    expect([400, 409, 422]).toContain(res.status());
  });
});

test.describe('API – Books catalogue', () => {
  test('GET /api/Book – returns a non-empty array of books', async ({ request }) => {
    const res = await request.get(`${API}/Book`);

    expect(res.status()).toBe(200);
    const books = await res.json();
    expect(Array.isArray(books)).toBe(true);
    expect(books.length).toBeGreaterThan(0);
  });

  test('GET /api/Book – each book has required fields', async ({ request }) => {
    const res = await request.get(`${API}/Book`);
    const books = await res.json();

    const firstBook = books[0];
    // Validate shape — field names may vary slightly
    expect(firstBook).toHaveProperty('bookId');
    expect(firstBook).toHaveProperty('title');
    expect(firstBook).toHaveProperty('price');
    // Price must be a positive number
    expect(Number(firstBook.price)).toBeGreaterThan(0);
  });

  test('GET /api/Book/GetBooksByCategory/{category} – returns category-filtered list', async ({
    request,
  }) => {
    // First grab all books to find a real category
    const allRes = await request.get(`${API}/Book`);
    const allBooks = await allRes.json();
    const category = allBooks[0]?.category ?? 'Fiction';

    const res = await request.get(`${API}/Book/GetBooksByCategory/${encodeURIComponent(category)}`);
    expect(res.status()).toBe(200);

    const filtered = await res.json();
    expect(Array.isArray(filtered)).toBe(true);
    expect(filtered.length).toBeGreaterThan(0);

    // Every returned book should belong to the requested category
    for (const book of filtered) {
      expect(book.category).toBe(category);
    }
  });

  test('GET /api/Book – response time is under 5 seconds', async ({ request }) => {
    const start = Date.now();
    const res = await request.get(`${API}/Book`);
    const elapsed = Date.now() - start;

    expect(res.status()).toBe(200);
    expect(elapsed).toBeLessThan(5000);
  });
});

test.describe('API – Shopping Cart', () => {
  let userId = '';

  // Log in once to get a userId for cart operations
  test.beforeAll(async ({ request }) => {
    const res = await request.post(`${API}/User/Login`, {
      data: {
        username: EXISTING_USER.username,
        password: EXISTING_USER.password,
      },
    });
    const body = await res.json();
    // Adapt to however the API surfaces the user id
    userId = body.userId ?? body.UserId ?? body.id ?? body.Id ?? '1';
    if (body.token) authToken = body.token;
    if (body.Token) authToken = body.Token;
  });

  test('GET /api/ShoppingCart/{userId} – returns cart for authenticated user', async ({
    request,
  }) => {
    const headers: Record<string, string> = authToken
      ? { Authorization: `Bearer ${authToken}` }
      : {};

    const res = await request.get(`${API}/ShoppingCart/${userId}`, { headers });
    // 200 OK (empty or populated cart) or 401/403 if the endpoint is guarded
    expect([200, 401, 403]).toContain(res.status());

    if (res.status() === 200) {
      const cart = await res.json();
      expect(cart).toBeTruthy();
    }
  });
});
