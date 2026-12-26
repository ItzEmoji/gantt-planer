import { expect, test } from '@playwright/test';

test.describe('a new project', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Create an empty project' }).click();
  });

  test('title and lesson length can be changed', async ({ page }) => {
    await page.getByLabel('Title').fill('Unser Projekt für Zürich');
    await page.getByLabel(/Hours per lesson/).fill('0');
    await page.getByLabel(/Hours per lesson/).press('Enter');
    await expect(page.getByRole('alert')).toContainText('a number above 0');
    await page.getByLabel(/Hours per lesson/).fill('0,5');
    await page.getByLabel(/Hours per lesson/).press('Enter');
    await expect(page.getByLabel('Hours per lesson (30 minutes)')).toHaveValue('0.5');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Unser Projekt für Zürich');
  });

  test('a duplicate name is refused', async ({ page }) => {
    const name = page.getByLabel('New person');
    await name.fill('Sam Example');
    await name.press('Enter');
    await expect(page.getByLabel('Name of Sam Example')).toBeVisible();
    await name.fill(' sam example ');
    await name.press('Enter');
    await expect(page.getByRole('alert')).toContainText('already in the team');
  });

  test('weekly days can be added without the holidays', async ({ page }) => {
    await page.getByLabel('First day').fill('2026-11-05');
    await page.getByLabel(/Repeat every week/).fill('2027-01-21');
    await page.getByLabel('Thu 24 Dec 2026').uncheck();
    await page.getByLabel('Thu 31 Dec 2026').uncheck();
    await page.getByRole('button', { name: 'Add 10 days' }).click();
    await expect(page.getByLabel(/^Date of/)).toHaveCount(10);
    await expect(
      page.getByLabel('Lesson at 13:55 on Thu 21 Jan 2027', { exact: true }),
    ).toBeVisible();
  });

  test('lessons and milestones can be changed', async ({ page }) => {
    await page.getByLabel('First day').fill('2028-02-29');
    await page.getByLabel('Lesson start times').fill('10:00, 8:15');
    await page.getByRole('button', { name: 'Add day' }).click();
    await page.getByRole('button', { name: 'Add a lesson on Tue 29 Feb 2028' }).click();
    await expect(
      page.getByLabel('Lesson at 10:50 on Tue 29 Feb 2028', { exact: true }),
    ).toBeVisible();
    const lesson = page.getByLabel('Lesson at 10:50 on Tue 29 Feb 2028', { exact: true });
    await lesson.fill('9:05');
    await lesson.press('Enter');
    await expect(page.getByLabel(/^Lesson at/).nth(1)).toHaveValue('09:05');
    await page.getByLabel('New milestone').fill('Plan approved');
    await page.getByRole('button', { name: 'Add milestone' }).click();
    await expect(page.getByLabel('Day of the milestone Plan approved')).toContainText(
      'Tue 29 Feb 2028',
    );
  });
});

test('deleting something in use explains the effect first', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Load the demo project' }).click();
  await page.getByRole('button', { name: 'Settings' }).click();

  await page.getByRole('button', { name: 'Delete Mia Sample' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('is assigned to 6 activities');
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByLabel('Name of Mia Sample')).toBeVisible();

  await page.getByRole('button', { name: 'Delete Thu 12 Nov 2026' }).click();
  await expect(dialog).toContainText('lesson marks will be deleted');
  await expect(dialog).toContainText('Assignment understood');
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByLabel(/^Date of/)).toHaveCount(9);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByLabel(/^Date of/)).toHaveCount(10);
});

for (const width of [1280, 900]) {
  test(`the settings need no sideways scrolling at a width of ${width} pixels`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Load the demo project' }).click();
    await page.getByRole('button', { name: 'Settings' }).click();
    const hidden = await page
      .locator('.settings')
      .evaluate((element) => element.scrollWidth - element.clientWidth);
    expect(hidden).toBe(0);
  });
}
