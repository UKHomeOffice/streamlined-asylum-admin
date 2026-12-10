import { type Page } from '@playwright/test';
import { BasePage } from './base-page';
import { assertPageAccessibility as checkPageAccessibility } from '../utility-helper/page-assertions';

export class AddRemoveChildPartnerPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async expectedPageTitle(): Promise<string> {
    const title = await this.page.title();

    return title.startsWith('Error')
      ? "Error: Do you need to add a dependant or remove a dependant? – Send information for your asylum claim – GOV.UK"
      : "Do you need to add a dependant or remove a dependant? – Send information for your asylum claim – GOV.UK";
  }

  async assertAccessibility(): Promise<void> {
    await checkPageAccessibility(this.page);
  }

  async assertPageTitle(page: Page, title: string): Promise<void> {
    await super.assertPageTitle(page, title);
  }

  async completeAddRemoveChildPartnerPage(answer: string): Promise<void> {
    await this.assertPageTitle(this.page, await this.expectedPageTitle());
    await this.assertAccessibility();
    await this.selectRadioOptionWithText(answer);
    await this.clickContinueButton();
  }
}