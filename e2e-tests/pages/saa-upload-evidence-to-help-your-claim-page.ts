import { type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class UploadEvidenceToHelpYourClaimPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async expectedPageTitle(): Promise<string> {
    const title = await this.page.title();

    return title.startsWith('Error')
      ? "Error: Upload evidence to help your claim – Send information for your asylum claim – GOV.UK"
      : "Upload evidence to help your claim – Send information for your asylum claim – GOV.UK";
  }

  async completeUploadEvidenceToHelpYourClaimPage(uploadFile: string): Promise<void> {
    await this.assertPageTitle(await this.expectedPageTitle());
    await this.uploadFileAndContinue(uploadFile);
  }
}
