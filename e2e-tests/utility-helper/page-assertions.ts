import { expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

export async function assertPageTitle(page: Page, title: string): Promise<void> {
  await expect(page).toHaveTitle(title);
}

export async function assertPageUrl(page: Page, url: RegExp): Promise<void> {
  await expect(page).toHaveURL(url);
}

export async function assertPageAccessibility(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const results = await new AxeBuilder({ page })
    .setLegacyMode()
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();

  expect.soft(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
}