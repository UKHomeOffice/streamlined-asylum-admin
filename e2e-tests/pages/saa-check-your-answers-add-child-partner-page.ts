import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class CheckYourAnswersAddChildPartnerPage extends BasePage {
  readonly summary: Locator;
  readonly removalSectionTitle: Locator;
  readonly removalReasonValue: Locator;
  readonly addAnotherChildPartnerLink: Locator;

  constructor(page: Page) {
    super(page);
    this.summary = page.locator('.govuk-summary-list');
    this.removalSectionTitle = page.getByRole('heading', {
      name: /^Remove a child or partner as a dependant/
    });
    this.removalReasonValue = page.locator('.govuk-summary-list__row')
      .filter({ hasText: 'Why are you removing them?' })
      .locator('.govuk-summary-list__value');
    this.addAnotherChildPartnerLink = page.getByRole('link', {
      name: /add or remove another child or partner/i
    });
  }

  async addOrRemoveAnotherChildPartner(): Promise<void> {
    await this.addAnotherChildPartnerLink.click();
  }

}