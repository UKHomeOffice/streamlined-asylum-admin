import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class SubmittedPage extends BasePage {
  readonly referenceNumber: Locator;

  constructor(page: Page) {
    super(page);
    this.referenceNumber = page.locator('.govuk-panel__body strong');
  }
}
