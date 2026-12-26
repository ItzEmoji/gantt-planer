import { expect, test } from '@playwright/test';

test('the application opens', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'IPERKA Schedule Planner' })).toBeVisible();
});
