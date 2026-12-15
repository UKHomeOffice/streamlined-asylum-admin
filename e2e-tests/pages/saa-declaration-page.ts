import { type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class DeclarationPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async expectedPageTitle(): Promise<string> {
    return 'Declaration – Send information for your asylum claim – GOV.UK';
  }

  async completeDeclarationPage(): Promise<void> {
    await this.assertPageTitle(await this.expectedPageTitle());
    await this.page.getByRole('checkbox', {
      name: 'I understand and agree with the above statements'
    }).check();
    await this.page.locator("input[value='Submit']").click();
  }
}
