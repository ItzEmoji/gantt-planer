import { expect, test, type Page } from '@playwright/test';

/** Goes from an empty project to one marked activity, as a new user would. */
async function planFirstActivity(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Create an empty project' }).click();
  await page.getByLabel('Title').fill('Kleines Projekt');
  for (const name of ['Sam Example', 'Mia Sample']) {
    await page.getByLabel('New person').fill(name);
    await page.getByRole('button', { name: 'Add person' }).click();
  }
  await page.getByLabel('First day').fill('2026-11-05');
  await page.getByRole('button', { name: 'Add day' }).click();

  await page.getByRole('button', { name: 'Schedule' }).click();
  await page.getByRole('button', { name: 'Add an activity to Inform' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Name').fill('Anforderungen klären');
  await dialog.getByLabel('Responsible').selectOption('Sam Example');
  await dialog.getByRole('checkbox', { name: 'Mia Sample' }).check();
  await dialog.getByRole('button', { name: 'Add activity' }).click();

  for (const cell of ['planned, Thu 5 Nov 2026, 13:55', 'planned, Thu 5 Nov 2026, 14:45']) {
    await page.getByRole('gridcell', { name: `I1 Anforderungen klären, ${cell}` }).click();
  }
}

/** Two lessons of 0.75 hours for two people are 3 team hours. */
async function expectPlan(page: Page) {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kleines Projekt');
  await expect(page.locator('.totals-bar').getByText('3 h', { exact: true })).toBeVisible();
  await expect(page.getByText('Sam Example + Mia Sample')).toBeVisible();
}

async function exportAndImport(page: Page) {
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export Excel' }).click(),
  ]);
  const path = await file.path();
  await page.getByRole('button', { name: 'New', exact: true }).click();
  await page.getByRole('button', { name: 'Start new project' }).click();
  await page.getByLabel('File to open').setInputFiles(path);
  await page.getByRole('dialog').getByRole('button', { name: 'Import' }).click();
}

test('from an empty project to an Excel file and back', async ({ page }) => {
  await planFirstActivity(page);
  await expectPlan(page);
  await page.reload();
  await expectPlan(page);
  await exportAndImport(page);
  await expectPlan(page);
});

test('everything works offline and nothing is sent anywhere', async ({ page, context }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(`${request.method()} ${request.url()}`));
  await page.goto('/');
  await context.setOffline(true);
  const loaded = requests.length;

  await page.getByRole('button', { name: 'Load the demo project' }).click();
  await exportAndImport(page);
  await expect(page.locator('.totals-bar').getByText('57.75 h')).toBeVisible();

  // Downloads use "blob:" addresses, which never leave the browser.
  const later = requests.slice(loaded).filter((request) => !request.includes('blob:'));
  expect(later).toEqual([]);
  const origin = new URL(page.url()).origin;
  for (const request of requests.slice(0, loaded)) expect(request).toContain(`GET ${origin}/`);
});
