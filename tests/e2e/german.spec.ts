import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { GERMAN } from '../../src/language/german';

// A first visit, without a saved language. The browser of the tests is English.
test.use({ storageState: { cookies: [], origins: [] } });

test('starts in German, and remembers a change to English', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'IPERKA-Zeitplaner' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await page.getByRole('button', { name: 'Demoprojekt laden' }).click();
  await expect(page.getByText('Do 5.11.2026', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByText('Thu 5 Nov 2026', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('Thu 5 Nov 2026', { exact: true })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('button', { name: 'Deutsch' }).click();
  await expect(page.getByText('Do 5.11.2026', { exact: true })).toBeVisible();
});

test.describe('in German', () => {
  test('every view is in German and accessible', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Demoprojekt laden' }).click();
    // Short words such as "Plan" or "Team" are too common to search for.
    const english = Object.entries(GERMAN)
      .filter(([text, german]) => text !== german && text.length > 8 && !text.includes('{'))
      .map(([text]) => text);
    for (const view of ['Zeitplan', 'Übersicht', 'Einstellungen']) {
      await page.getByRole('button', { name: view, exact: true }).click();
      const text = await page.locator('body').innerText();
      expect(english.filter((item) => text.includes(item))).toEqual([]);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((violation) => violation.id)).toEqual([]);
    }
  });

  test('an export can be imported, and a problem is explained in German', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Demoprojekt laden' }).click();
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Excel exportieren' }).click(),
    ]);
    const open = page.getByLabel('Datei zum Öffnen');
    await open.setInputFiles(await file.path());
    const dialog = page.getByRole('dialog', { name: 'Diesen Zeitplan importieren?' });
    await expect(dialog).toContainText('Nichts wurde übersprungen');
    await dialog.getByRole('button', { name: 'Importieren' }).click();
    await expect(page.locator('.totals-bar').getByText('57.75 h')).toBeVisible();

    const buffer = Buffer.from('{"formatVersion": 1, "hoursPerLesson": 1, "people": [{}]}');
    await open.setInputFiles({ name: 'x.json', mimeType: '', buffer });
    await expect(page.getByRole('alert')).toContainText(
      'Stelle: Name von Person 1. Problem: kein Text.',
    );
  });
});
