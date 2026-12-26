import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Checks contrast, labels, roles and more against WCAG 2.1, level AA. */
async function expectNoProblems(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const problems = violations.map(
    ({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(' | ')}`,
  );
  expect(problems).toEqual([]);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('the start screen is accessible', async ({ page }) => {
  await expectNoProblems(page);
});

for (const view of ['Schedule', 'Summary', 'Settings']) {
  test(`the view "${view}" is accessible`, async ({ page }) => {
    await page.getByRole('button', { name: 'Load the demo project' }).click();
    await page.getByRole('button', { name: view, exact: true }).click();
    await expectNoProblems(page);
  });
}

test('the activity form is accessible, also with a problem', async ({ page }) => {
  await page.getByRole('button', { name: 'Load the demo project' }).click();
  await page.getByRole('button', { name: 'Add an activity to Plan' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Add activity' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expectNoProblems(page);
});

test('the form returns the focus to where the user was', async ({ page }) => {
  await page.getByRole('button', { name: 'Load the demo project' }).click();
  const button = page.getByRole('button', { name: 'Add an activity to Plan' });
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog').getByLabel('Name')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
});
