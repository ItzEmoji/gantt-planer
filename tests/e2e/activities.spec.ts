import { expect, test, type Page } from '@playwright/test';

const row = (page: Page, name: string) => page.getByRole('row', { name: new RegExp(name) }).first();

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Load the demo project' }).click();
});

test('an activity can be added with a suggested ID', async ({ page }) => {
  await page.getByRole('button', { name: 'Add an activity to Check' }).click();
  const dialog = page.getByRole('dialog', { name: 'Add activity' });
  await expect(dialog.getByRole('textbox', { name: 'ID', exact: true })).toHaveValue('C3');
  await dialog.getByRole('button', { name: 'Add activity' }).click();
  await expect(dialog.getByRole('alert')).toHaveText('Enter a name for the activity.');

  await dialog.getByLabel('Name').fill('Prüfprotokoll schreiben');
  await dialog.getByLabel('Responsible').selectOption('Mia Sample');
  await dialog.getByRole('checkbox', { name: 'Noah Example' }).check();
  await dialog.getByRole('button', { name: 'Add activity' }).click();
  await expect(row(page, 'Prüfprotokoll schreiben')).toContainText('Mia Sample + Noah Example');
});

test('an activity can move to another phase', async ({ page }) => {
  await page.getByRole('button', { name: 'Run the tests', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Edit activity' });
  await dialog.getByLabel('Phase').selectOption('Inform');
  await dialog.getByRole('button', { name: 'Save changes' }).click();
  const names = await page.locator('.activity .name').allTextContents();
  expect(names.indexOf('Run the tests')).toBe(3);
});

test('escape closes the form without a change', async ({ page }) => {
  await page.getByRole('button', { name: 'Run the tests', exact: true }).click();
  await page.getByLabel('Name').fill('Something else');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
});

test('activities can be moved, duplicated and deleted, and undo restores them', async ({
  page,
}) => {
  const names = page.locator('.activity .name');
  await page.getByRole('button', { name: 'Move down: Read the assignment' }).click();
  await expect(names.nth(1)).toHaveText('Read the assignment');
  await page.getByRole('button', { name: 'Duplicate: Read the assignment' }).click();
  await expect(names.nth(2)).toHaveText('Read the assignment (copy)');
  await page.getByRole('button', { name: 'Delete: Collect the requirements' }).click();
  await expect(names.nth(0)).toHaveText('Read the assignment');
  for (let step = 0; step < 3; step += 1) await page.getByRole('button', { name: 'Undo' }).click();
  await expect(names.nth(0)).toHaveText('Read the assignment');
  await expect(names.nth(1)).toHaveText('Collect the requirements');
});
