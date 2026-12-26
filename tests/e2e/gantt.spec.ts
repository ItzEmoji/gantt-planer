import { expect, test, type Page } from '@playwright/test';

/** The hours in the planned row of an activity, found by the button with its name. */
const hours = (page: Page, name: string) =>
  page
    .getByRole('row')
    .filter({ has: page.getByRole('button', { name, exact: true }) })
    .getByRole('rowheader')
    .last();

/** The planned cell of the activity R4 in one lesson of 5 November. */
const cell = (page: Page, time: string) =>
  page.getByRole('gridcell', { name: `R4 Write the manual, planned, Thu 5 Nov 2026, ${time}` });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Load the demo project' }).click();
});

test('a click marks a lesson and changes the hours, undo takes it back', async ({ page }) => {
  await expect(hours(page, 'Write the manual')).toContainText('2.25 h');
  await cell(page, '13:55').click();
  await expect(cell(page, '13:55')).toHaveAttribute('aria-selected', 'true');
  await expect(hours(page, 'Write the manual')).toContainText('3 h');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(hours(page, 'Write the manual')).toContainText('2.25 h');
});

test('dragging marks several lessons in one step', async ({ page }) => {
  await cell(page, '13:55').hover();
  await page.mouse.down();
  await cell(page, '15:35').hover();
  await page.mouse.up();
  await expect(hours(page, 'Write the manual')).toContainText('4.5 h');
  await page.keyboard.press('Control+z');
  await expect(hours(page, 'Write the manual')).toContainText('2.25 h');
});

test('the keyboard moves between lessons and marks them', async ({ page }) => {
  await cell(page, '13:55').focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('Shift+ArrowRight');
  await expect(cell(page, '14:45')).toBeFocused();
  await expect(cell(page, '14:45')).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Space');
  await expect(cell(page, '13:55')).toHaveAttribute('aria-selected', 'false');
  await expect(hours(page, 'Write the manual')).toContainText('3 h');
});
