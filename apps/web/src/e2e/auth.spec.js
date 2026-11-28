import { test, expect } from '@playwright/test'

/**
 * E2E Auth Flow Tests
 *
 * Prerequisites:
 *   - Firebase Auth Emulator running on port 9099
 *   - Firestore Emulator running on port 8080
 *   - API running against emulators (FIRESTORE_EMULATOR_HOST set)
 *   - Next.js dev server running on http://localhost:3000
 *
 * Google SSO cannot be automated in Playwright (it opens a real Google popup).
 * These tests use the Firebase Auth Emulator's email/password sign-in
 * to simulate a fully authenticated session end-to-end.
 *
 * Run: pnpm --filter @gekko/web exec playwright test src/e2e/auth.spec.js
 */

const BASE_URL       = process.env.E2E_BASE_URL ?? 'http://localhost:3000'
const TEST_EMAIL     = 'e2e-user@gekko-test.com'
const TEST_PASSWORD  = 'Test1234!'
const TEST_UID       = 'e2e-test-uid-001'

/**
 * Signs in a test user via the Firebase Auth Emulator REST API.
 * Returns the Firebase ID token.
 * @returns {Promise<string>} Firebase ID token
 */
async function signInViaEmulator() {
  const res = await fetch(
    `http://localhost:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key`,
    {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email: TEST_EMAIL, password: TEST_PASSWORD, returnSecureToken: true }),
    },
  )
  const json = await res.json()
  return json.idToken
}

test.describe('Authentication', () => {
  test.beforeAll(async ({ request }) => {
    // Create a test user in the Auth Emulator
    await request.post(
      `http://localhost:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-api-key`,
      {
        data: { email: TEST_EMAIL, password: TEST_PASSWORD, returnSecureToken: true },
        headers: { 'Content-Type': 'application/json' },
      },
    )
  })

  test('unauthenticated visit to /dashboard redirects to /login', async ({ page }) => {
    // Clear all cookies first
    await page.context().clearCookies()
    await page.goto(`${BASE_URL}/dashboard`)
    await expect(page).toHaveURL(`${BASE_URL}/login`)
  })

  test('unauthenticated visit to /projects redirects to /login', async ({ page }) => {
    await page.context().clearCookies()
    await page.goto(`${BASE_URL}/projects`)
    await expect(page).toHaveURL(`${BASE_URL}/login`)
  })

  test('login page renders correctly', async ({ page }) => {
    await page.context().clearCookies()
    await page.goto(`${BASE_URL}/login`)
    await expect(page.getByText('Gekko Internal')).toBeVisible()
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()
  })

  test('authenticated user is redirected away from /login to /dashboard', async ({ page }) => {
    // Set a valid auth-token cookie using the emulator token
    const token = await signInViaEmulator()
    await page.context().addCookies([
      { name: 'auth-token', value: token, domain: 'localhost', path: '/' },
    ])
    await page.goto(`${BASE_URL}/login`)
    await expect(page).toHaveURL(`${BASE_URL}/dashboard`)
  })

  test('portal layout shows sidebar and topnav after auth', async ({ page }) => {
    const token = await signInViaEmulator()
    await page.context().addCookies([
      { name: 'auth-token', value: token, domain: 'localhost', path: '/' },
    ])
    await page.goto(`${BASE_URL}/dashboard`)

    // AppSidebar
    await expect(page.getByTestId('app-sidebar')).toBeVisible()
    // TopNav bell
    await expect(page.getByRole('button', { name: /notifications/i })).toBeVisible()
  })

  test('sidebar collapse toggles the sidebar width', async ({ page }) => {
    const token = await signInViaEmulator()
    await page.context().addCookies([
      { name: 'auth-token', value: token, domain: 'localhost', path: '/' },
    ])
    await page.goto(`${BASE_URL}/dashboard`)

    const sidebar = page.getByTestId('app-sidebar')
    // Initial state: full width (w-64)
    await expect(sidebar).toHaveClass(/w-64/)

    // Click collapse
    await page.getByRole('button', { name: /collapse sidebar/i }).click()
    await expect(sidebar).toHaveClass(/w-14/)

    // Click expand
    await page.getByRole('button', { name: /expand sidebar/i }).click()
    await expect(sidebar).toHaveClass(/w-64/)
  })
})
