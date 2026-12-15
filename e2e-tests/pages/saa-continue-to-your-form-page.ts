import { type Page, Locator } from '@playwright/test';
import { BasePage } from './base-page';

export class ContinueToYourFormPage extends BasePage {
  readonly enterFormButton: Locator;

  constructor(page: Page) {
    super(page);
    this.enterFormButton = this.page.locator('input[type="submit"]');
  }

  async expectedPageTitle(): Promise<string> {
    const title = await this.page.title();

    return title.startsWith('Error')
      ? "Error: Continue to your form – Send information for your asylum claim – GOV.UK"
      : "Continue to your form – Send information for your asylum claim – GOV.UK";
  }

  async completeContinueToYourFormPage() {
    await this.assertPageTitle(await this.expectedPageTitle());

    await this.click(this.enterFormButton);
  }
}
