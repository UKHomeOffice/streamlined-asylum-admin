import { type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class ReasonForRemovingChildPartnerPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async expectedPageTitle(): Promise<string> {
    return 'Why are you removing a child, partner or dependant from your claim? – Send information for your asylum claim – GOV.UK';
  }

  async completeReasonForRemovingChildPartnerPage(reason: string): Promise<void> {
    await this.assertPageTitle(await this.expectedPageTitle());
    await this.type(this.page.locator('#reason-removing-child-partner'), reason);
    await this.clickContinueButton();
  }
}