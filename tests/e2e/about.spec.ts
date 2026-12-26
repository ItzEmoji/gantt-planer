import { expect, test } from '@playwright/test';

test('the about dialog links to the licences and the source code', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'About' }).click();
  const dialog = page.getByRole('dialog', { name: /^About/ });
  await expect(dialog).toContainText(/Version \d+\.\d+\.\d+/);
  await expect(dialog.getByRole('link', { name: 'Source code on GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/ItzEmoji/gantt-planer',
  );
  // Both files belong to the application, so they must really exist.
  const licence = await page.request.get('/LICENSE.txt');
  expect(await licence.text()).toContain('GNU GENERAL PUBLIC LICENSE');
  const notices = await page.request.get('/THIRD-PARTY-LICENSES.txt');
  expect(await notices.text()).toContain('exceljs (MIT)');
});
