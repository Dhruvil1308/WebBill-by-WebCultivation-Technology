const { test, expect } = require('@playwright/test');

test.describe('Public Routes', () => {
  test('login page loads', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'SIGN IN' })).toBeVisible();
  });

  test('register page loads', async ({ page }) => {
    await page.goto('/register');
    await expect(page.getByText('SETUP YOUR RESTAURANT').first()).toBeVisible();
  });

  test('main icons and manifest are reachable', async ({ request }) => {
    const assets = [
      '/icons/android-chrome-192x192.png',
      '/icons/android-chrome-512x512.png',
      '/icons/apple-touch-icon.png',
      '/icons/favicon-16x16.png',
      '/icons/favicon-32x32.png',
      '/icons/site.webmanifest',
    ];

    for (const asset of assets) {
      const response = await request.get(asset);
      expect(response.ok(), `${asset} should return 200`).toBeTruthy();
    }
  });
});
