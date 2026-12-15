import { type Page } from '@playwright/test';
import { BasePage } from './base-page';
import { expect } from '@playwright/test';
import type { Pages } from '../fixture/fixtures';
import { ConstantsLib as c } from '../utility-helper/constants-lib';

export class AreYouCompletingTheFormForYouOrSomeoneElsePage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async expectedPageTitle(): Promise<string> {
    const title = await this.page.title();

    return title.startsWith('Error')
      ? "Error: Are you completing the form for you or someone else? – Send information for your asylum claim – GOV.UK"
      : "Are you completing the form for you or someone else? – Send information for your asylum claim – GOV.UK";
  }

  async completeAreYouCompletingTheFormForYouOrSomeoneElsePage(answer: string): Promise<void> {
    await this.assertPageTitle(await this.expectedPageTitle());
    await this.selectRadioOptionWithText(answer);
    await this.clickContinueButton();
  }

  async runThirdPartyIdentification(pages: Pages, isHelping: boolean): Promise<string> {
    const page = pages.basePage.page;
    const applicationNumber = await pages.whatYouNeedBeforeYouStartPage.completeClaimIdentification(pages);
    await pages.areYouCompletingTheFormForYouOrSomeoneElsePage
      .completeAreYouCompletingTheFormForYouOrSomeoneElsePage(c.OPTION_SOMEONE_ELSE);
    await expect(page).toHaveURL(/\/relationship-to-claimant\/?(?:\?.*)?$/);
    await pages.basePage.selectRadioOptionAndContinue(
      isHelping ? c.OPTION_SOMEONE_HELPING : c.OPTION_IMMIGRATION_ADVISER
    );
    if (isHelping) {
      await expect(page).toHaveURL(/\/how-you-are-helping\/?(?:\?.*)?$/);
      await pages.basePage.selectRadioOptionAndContinue(c.OPTION_FAMILY_OR_FRIEND);
    }
    await expect(page).toHaveURL(/\/helper-details\/?(?:\?.*)?$/);
    await pages.basePage.assertPageAccessibility();
    await pages.helperDetailsPage.fillDetails({
      givenName: c.GIVEN_NAME,
      familyName: c.FAMILY_NAME,
      organisation: isHelping ? c.FAMILY_ORGANISATION : c.HELPER_ORGANISATION,
      email: c.SAS_HOF_EMAIL
    });
    await pages.basePage.clickContinueButton();
    await expect(page).toHaveURL(/\/completing-for-someone-else\/?(?:\?.*)?$/);
    await pages.basePage.assertPageAccessibility();
    await pages.basePage.clickContinueButton();
    await expect(page).toHaveURL(/\/personal-details\/?(?:\?.*)?$/);
    await pages.basePage.assertPageAccessibility();
    return applicationNumber;
  }
}
