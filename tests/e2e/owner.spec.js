const { test, expect } = require('@playwright/test');

const ownerEmail = process.env.E2E_OWNER_EMAIL;
const ownerPassword = process.env.E2E_OWNER_PASSWORD;

async function loginAsOwner(page) {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'SIGN IN' })).toBeVisible();

  await page.locator('input[type="email"]').fill(ownerEmail);
  await page.locator('input[type="password"]').fill(ownerPassword);
  await page.getByRole('button', { name: /sign in/i }).click();

  await page.waitForURL('**/dashboard', { timeout: 30_000 });
  await expect(page.getByText('OPERATIONS OVERVIEW')).toBeVisible();
}

test.describe('Owner Panel E2E', () => {
  test.skip(!ownerEmail || !ownerPassword, 'Set E2E_OWNER_EMAIL and E2E_OWNER_PASSWORD in env to run owner e2e tests.');

  test('owner can navigate all dashboard routes', async ({ page }) => {
    await loginAsOwner(page);

    const routes = [
      { href: '/dashboard', heading: 'OPERATIONS OVERVIEW' },
      { href: '/tables', heading: 'FLOOR MANAGEMENT' },
      { href: '/kitchen', heading: 'KITCHEN DISPLAY' },
      { href: '/billing', heading: 'BILLING COUNTER' },
      { href: '/menu', heading: 'MENU MANAGEMENT' },
      { href: '/analytics', heading: 'ANALYTICS' },
      { href: '/inventory', heading: 'INVENTORY' },
      { href: '/customers', heading: 'CUSTOMERS / CRM' },
      { href: '/settings', heading: 'SETTINGS' },
    ];

    for (const route of routes) {
      await page.goto(route.href);
      await expect(page.getByText(route.heading)).toBeVisible();
    }
  });

  test('menu CRUD smoke: add and delete item', async ({ page }) => {
    await loginAsOwner(page);
    await page.goto('/menu');
    await expect(page.getByText('MENU MANAGEMENT')).toBeVisible();

    const itemName = `E2E Item ${Date.now()}`;

    await page.getByRole('button', { name: /add item/i }).click();
    await expect(page.getByText('ADD MENU ITEM')).toBeVisible();

    await page.getByPlaceholder('e.g. Butter Naan').fill(itemName);
    await page.getByPlaceholder('Optional').fill('e2e smoke item');
    await page.getByPlaceholder('0.00').fill('129');

    const taxInputs = page.locator('input[placeholder="5"]');
    if (await taxInputs.count()) {
      await taxInputs.first().fill('5');
    }

    await page.getByRole('button', { name: /add to menu/i }).click();
    await expect(page.getByText(itemName)).toBeVisible();

    page.once('dialog', (dialog) => dialog.accept());
    const card = page.locator('.nb-card', { hasText: itemName }).first();
    await card.locator('.nb-btn-red').click();
    await expect(page.getByText(itemName)).toHaveCount(0);
  });

  test('inventory CRUD smoke: add and delete item', async ({ page }) => {
    await loginAsOwner(page);
    await page.goto('/inventory');
    await expect(page.getByText('INVENTORY')).toBeVisible();

    const inventoryName = `E2E Stock ${Date.now()}`;

    await page.getByRole('button', { name: /add item/i }).click();
    await expect(page.getByText('ADD INVENTORY ITEM')).toBeVisible();

    await page.getByPlaceholder('e.g. Tomatoes').fill(inventoryName);
    const zeroInputs = page.locator('input[placeholder="0"]');
    await zeroInputs.first().fill('10');
    if ((await zeroInputs.count()) > 1) {
      await zeroInputs.nth(1).fill('2');
    }

    await page.getByRole('button', { name: /^add item$/i }).click();
    await expect(page.getByText(inventoryName)).toBeVisible();

    page.once('dialog', (dialog) => dialog.accept());
    const card = page.locator('.nb-card', { hasText: inventoryName }).first();
    await card.locator('.nb-btn-red').click();
    await expect(page.getByText(inventoryName)).toHaveCount(0);
  });
});
