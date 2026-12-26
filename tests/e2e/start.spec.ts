import { expect, test } from '@playwright/test';

test('an empty project opens the settings, because people and days come first', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'IPERKA Schedule Planner' })).toBeVisible();
  await page.getByRole('button', { name: 'Create an empty project' }).click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
});

test('the demo project is still there after a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Load the demo project' }).click();
  await expect(page.getByRole('heading', { name: /^Demo:/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: /^Demo:/ })).toBeVisible();
});
