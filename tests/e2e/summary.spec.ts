import { expect, test } from '@playwright/test';

test('totals and warnings follow every marked lesson', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Load the demo project' }).click();
  const planned = page.locator('.totals-bar').getByText('57.75 h');
  await expect(planned).toBeVisible();

  // Everyone already works on I1 in this lesson, so Mia is planned twice.
  await page
    .getByRole('gridcell', { name: 'R4 Write the manual, planned, Thu 5 Nov 2026, 13:55' })
    .click();
  await expect(page.locator('.totals-bar').getByText('58.5 h')).toBeVisible();

  await expect(page.getByRole('img', { name: /^Warning: Mia Sample is planned/ })).toHaveCount(2);

  await page.getByRole('button', { name: /warnings/ }).click();
  await expect(page.getByText(/^Mia Sample is planned for 2 activities/)).toBeVisible();
  await expect(page.getByText(/^Thu 5 Nov 2026: 9.75 h are planned/)).toBeVisible();
  const total = page.getByRole('row', { name: /^Total / });
  await expect(total).toContainText('58.5');
});
