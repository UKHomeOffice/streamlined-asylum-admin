import { type Page } from '@playwright/test';
import { BasePage } from './base-page';

export class ProvidePhotoIdentityPage extends BasePage {
  readonly expectedPageUrl = /\/provide-photo-identity\/?(?:\?.*)?$/;

  constructor(page: Page) {
    super(page);
  }

  async expectedPageTitle(): Promise<string> {
    return 'Provide a photo identity document to update your contact details – Send information for your asylum claim – GOV.UK';
  }

  async completeProvidePhotoIdentityPage(uploadFile: string): Promise<void> {
    await this.assertPageTitle(await this.expectedPageTitle());
    await this.uploadFileAndContinue(uploadFile);
  }
}
