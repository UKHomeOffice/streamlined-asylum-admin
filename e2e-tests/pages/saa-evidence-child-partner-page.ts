import { type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class EvidenceChildPartnerPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async expectedPageTitle(): Promise<string> {
    return 'Upload evidence to support this change – Send information for your asylum claim – GOV.UK';
  }

  async completeEvidenceChildPartnerPage(uploadFile: string): Promise<void> {
    await this.assertPageTitle(await this.expectedPageTitle());
    await this.uploadFileAndContinue(uploadFile);
  }
}