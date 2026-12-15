import { expect, type Page } from '@playwright/test';
import { BasePage } from './base-page';
import type { Pages } from '../fixture/fixtures';
import { ConstantsLib as c } from '../utility-helper/constants-lib';

export class WhatYouNeedBeforeYouStartPage extends BasePage {
	constructor(page: Page) {
		super(page);
	}


	async expectedPageTitle(): Promise<string> {
		const title = await this.page.title();

		return title.startsWith('Error')
			? "Error: What you need before you start – Send information for your asylum claim – GOV.UK"
			: "What you need before you start – Send information for your asylum claim – GOV.UK";
	}


	async completeWhatYouNeedBeforeYouStartPage() {
    await this.assertPageTitle(await this.expectedPageTitle());
		await this.click(this.continueButton);
	}

  async completeClaimIdentification(pages: Pages): Promise<string> {
    await pages.whatYouNeedBeforeYouStartPage.completeWhatYouNeedBeforeYouStartPage();
    const applicationNumber = pages.aboutThePersonWhoMadeTheClaimPage.getGeneratedUniqueApplicationNumber();
    await pages.aboutThePersonWhoMadeTheClaimPage
      .completeAboutThePersonWhoMadeTheClaimPage(applicationNumber, c.DOB_1990);
    await pages.hasThereBeenADecisionOnTheAsylumClaimPage
      .completeHasThereBeenADecisionOnTheAsylumClaimPage(c.OPTION_NO);
    await pages.whatIsYourEmailAddressPage.completeWhatIsYourEmailAddressPage(c.SAS_HOF_EMAIL);
    await pages.continueToYourFormPage.completeContinueToYourFormPage();
    await pages.whichFormDoYouNeedToContinuePage.completeWhichFormDoYouNeedToContinuePage(applicationNumber);
    await pages.informationYouHaveGivenUsPage.completeInformationYouHaveGivenUsPage();
    await pages.claimantsNamePage.completeClaimantsNamePage(c.GIVEN_NAME, c.FAMILY_NAME);
    await pages.claimantsMainLanguagePage.completeClaimantsMainLanguagePage(c.OPTION_ENGLISH);
    return applicationNumber;
  }
}