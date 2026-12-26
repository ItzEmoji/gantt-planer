import { expect, test, type Page } from '@playwright/test';

async function download(page: Page, button: string) {
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: button }).click(),
  ]);
  return { name: file.suggestedFilename(), path: await file.path() };
}

const chooseFile = (page: Page) => page.getByLabel('File to open');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test.describe('with the demo project', () => {
  test.beforeEach(async ({ page }) => {
    await page.getByRole('button', { name: 'Load the demo project' }).click();
  });

  test('a saved project file brings everything back', async ({ page }) => {
    const file = await download(page, 'Save project file');
    expect(file.name).toBe('Demo a small web server for the school.iperka.json');
    await page.getByRole('button', { name: 'New', exact: true }).click();
    await page.getByRole('button', { name: 'Start new project' }).click();
    await expect(page.getByRole('heading', { name: 'Team' })).toBeVisible();

    await chooseFile(page).setInputFiles(file.path);
    await page.getByRole('dialog').getByRole('button', { name: 'Open' }).click();
    await expect(page.locator('.totals-bar').getByText('57.75 h')).toBeVisible();
  });

  test('an Excel import shows a preview, can be cancelled and undone', async ({ page }) => {
    const file = await download(page, 'Export Excel');
    expect(file.name).toBe('Demo a small web server for the school.xlsx');
    await page.getByRole('button', { name: 'Delete: Read the assignment' }).click();

    await chooseFile(page).setInputFiles(file.path);
    const dialog = page.getByRole('dialog', { name: 'Import this schedule?' });
    await expect(dialog.getByRole('row', { name: 'People' })).toContainText('4');
    await expect(dialog.getByRole('row', { name: 'Activities' })).toContainText('17');
    await expect(dialog).toContainText('Nothing was skipped or unclear.');
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    const first = page.getByRole('button', { name: 'Read the assignment', exact: true });
    await expect(first).toHaveCount(0);

    await chooseFile(page).setInputFiles(file.path);
    await dialog.getByRole('button', { name: 'Import' }).click();
    await expect(first).toBeVisible();
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(first).toHaveCount(0);
  });

  test('a rejected file leaves the project untouched', async ({ page }) => {
    const buffer = Buffer.from('Just a text');
    await chooseFile(page).setInputFiles({ name: 'notes.json', mimeType: 'text/plain', buffer });
    await expect(page.getByRole('alert')).toContainText('neither a project file nor an Excel file');
    await expect(page.locator('.totals-bar').getByText('57.75 h')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
  });
});

test('a damaged file on the start screen explains the problem', async ({ page }) => {
  const buffer = Buffer.from('PK broken');
  await chooseFile(page).setInputFiles({ name: 'broken.xlsx', mimeType: '', buffer });
  await expect(page.getByRole('alert')).toContainText('not a readable Excel file');
  await expect(page.getByRole('button', { name: 'Open a file' })).toBeVisible();
});
