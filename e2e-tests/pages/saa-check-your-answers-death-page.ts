import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class CheckYourAnswersDeathPage extends BasePage {
  readonly summary: Locator;
  readonly claimantAnswerValue: Locator;

  constructor(page: Page) {
    super(page);
    this.summary = page.locator('.govuk-summary-list');
    this.claimantAnswerValue = this.summary
      .locator('.govuk-summary-list__row')
      .filter({ hasText: 'Did they make the claim?' })
      .locator('.govuk-summary-list__value');
  }

  async expectedPageTitle(): Promise<string> {
    const title = await this.page.title();

    return title.startsWith('Error')
      ? "Error: Check your answers – Send information for your asylum claim – GOV.UK"
      : "Check your answers – Send information for your asylum claim – GOV.UK";
  }

}
