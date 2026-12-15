import { type Page } from '@playwright/test';
import { BasePage } from './base-page';

export type HelperDetails = {
  givenName: string;
  familyName: string;
  organisation: string;
  email: string;
};

export class HelperDetailsPage extends BasePage {
  private readonly givenNameInput;
  private readonly familyNameInput;
  private readonly organisationInput;
  private readonly emailInput;

  constructor(page: Page) {
    super(page);
    this.givenNameInput = page.locator('#helper-given-name');
    this.familyNameInput = page.locator('#helper-family-name');
    this.organisationInput = page.locator('#helper-organisation');
    this.emailInput = page.locator('#helper-email-address');
  }

  async fillDetails(details: HelperDetails): Promise<void> {
    await this.givenNameInput.fill(details.givenName);
    await this.familyNameInput.fill(details.familyName);
    await this.organisationInput.fill(details.organisation);
    await this.emailInput.fill(details.email);
  }
}