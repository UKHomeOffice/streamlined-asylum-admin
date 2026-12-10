import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base-page';
import type { Pages } from '../fixture/fixtures';
import { ConstantsLib as c } from '../utility-helper/constants-lib';
import * as saaAssertions from '../utility-helper/saa-assertions';
import { assertPageAccessibility, assertPageTitle } from '../utility-helper/page-assertions';
import { expect } from '@playwright/test';


export class CheckYourAnswersFinalPage extends BasePage {
  readonly summaryLabel: Locator;
  readonly summary: Locator;
  readonly applicationNumberValue: Locator;
  readonly dateOfBirthValue: Locator;
  readonly confirmSubmissionButton: Locator;

  constructor(page: Page) {
    super(page);
    this.summaryLabel = page.locator('dt.confirm-label');
    this.summary = page.locator('main');
    this.applicationNumberValue = page.locator('.confirm-row').filter({
      has: page.locator('dt.confirm-label', { hasText: /^Unique application number \(UAN\)$/ })
    }).locator('dd.confirm-value');
    this.dateOfBirthValue = page.locator('.confirm-row').filter({
      has: page.locator('dt.confirm-label', { hasText: /^Date of birth$/ })
    }).locator('dd.confirm-value');
    this.confirmSubmissionButton = page.getByRole('button', { name: 'Confirm submission' });
  }

  async expectedPageTitle(): Promise<string> {
    const title = await this.page.title();

    return title.startsWith('Error')
      ? "Error: Check your answers – Send information for your asylum claim – GOV.UK"
      : "Check your answers – Send information for your asylum claim – GOV.UK";
  }

  async confirmSubmission(): Promise<void> {
    await this.confirmSubmissionButton.click();
  }

  async runPersonalDetailsSubmission(pages: Pages, scenario: string, sections: string[]): Promise<void> {
    const finalPage = pages.checkYourAnswersFinalPage;
    await expect(pages.basePage.headerText).toHaveText('Check your answers');
    await assertPageAccessibility(pages.basePage.page);
    await assertPageTitle(pages.basePage.page, await finalPage.expectedPageTitle());
    await pages.personalDetailsPage.continueToNextSection(pages, sections[sections.length - 1]);
    const changesContactDetails = sections.some(section =>
      ['Address', 'Email address', 'Phone number'].includes(section)
    );
    if (changesContactDetails) {
      await pages.providePhotoIdentityPage.completeProvidePhotoIdentityPage(c.EVIDENCE_UPLOAD_FILE);
    }
    await pages.doYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage
      .completeDoYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage(c.OPTION_NO);
    await pages.doYouNeedToSendEvidenceToHelpYourClaimPage
      .completeDoYouNeedToSendEvidenceToHelpYourClaimPage(c.OPTION_NO);
    await pages.doYouNeedToTellUsSomeoneOnYourClaimHasDiedPage
      .completeDoYouNeedToTellUsSomeoneOnYourClaimHasDiedPage(c.OPTION_NO);
    await pages.doYouNeedToDoSomethingElsePage.completeDoYouNeedToDoSomethingElsePage(c.OPTION_NO);
    await saaAssertions.assertClaimIdentifiers(finalPage,
      pages.aboutThePersonWhoMadeTheClaimPage.getGeneratedUniqueApplicationNumber(),
      c.CLAIMANT_DOB_DISPLAY
    );
    await saaAssertions.assertFieldAnswers(finalPage, {
      'claimants-given-name': `${c.GIVEN_NAME} ${c.FAMILY_NAME}`,
      'claimant-main-language': c.OPTION_ENGLISH,
      'person-completing-form': c.OPTION_FOR_ME,
      'who-are-you': c.OPTION_I_AM_THE_PERSON,
      'change-personal-details': c.OPTION_YES,
      'add-remove-dependant': c.OPTION_NO,
      'send-evidence-for-your-claim': c.OPTION_NO,
      'someone-on-claim-died': c.OPTION_NO,
      'something-else': c.OPTION_NO
    });
    for (const section of sections) {
      if (section === 'Address') {
        const contactAddressOnly = scenario === c.SCENARIOS.CONTACT_ADDRESS_WITHOUT_MOVING;
        await saaAssertions.assertFieldAnswers(finalPage, {
          'change-uk-address': contactAddressOnly ? c.OPTION_NO : c.OPTION_YES
        });
        if (contactAddressOnly) {
          await saaAssertions.assertLabelAnswer(finalPage, 'Where should we send the letters?',
            [c.ADDRESS_LINE_1, c.TOWN_OR_CITY, c.POSTCODE].join('\n'));
          await saaAssertions.assertLabelAnswer(finalPage, 'Full name', c.FULL_NAME);
          await saaAssertions.assertLabelAnswer(finalPage, 'Why do you need us to send letters to a different address?',
            c.CONTACT_ADDRESS_CHANGE_REASON);
        } else {
          await saaAssertions.assertLabelAnswer(finalPage, 'UK address where you live now',
            [c.NEW_HOME_ADDRESS, c.NEW_HOME_CITY, c.NEW_HOME_POSTCODE].join('\n'));
          await saaAssertions.assertLabelAnswer(finalPage, 'When did you move to this address?', c.CHILD_DOB_DISPLAY);
          await saaAssertions.assertLabelAnswer(finalPage, 'Can we send letters to this address?', c.OPTION_YES);
        }
      } else {
        await saaAssertions.assertFieldAnswers(finalPage, c.PERSONAL_DETAILS_SECTION_ANSWERS[section]);
      }
    }
    if (sections.includes('Name')) {
      await saaAssertions.assertFinalAnswers(finalPage, [
        `${c.SOMEONE_ELSE_OLD_GIVEN_NAME} ${c.SOMEONE_ELSE_OLD_FAMILY_NAME}`,
        `${c.SOMEONE_ELSE_NEW_GIVEN_NAME} ${c.SOMEONE_ELSE_NEW_FAMILY_NAME}`,
        c.OPTION_MY_CHILD
      ]);
    }
    if (changesContactDetails) {
      await saaAssertions.assertFieldAnswers(finalPage, { 'documents-update-contact': c.EVIDENCE_UPLOAD_FILE });
    }
    if (scenario === c.SCENARIOS.SKIP_NAME_UPDATE_NATIONALITY) {
      await saaAssertions.assertFieldsAbsent(finalPage, ['given-name', 'documents-new-name', 'someoneelsenewname']);
    }
    if (scenario === c.SCENARIOS.SKIP_NATIONALITY_UPDATE_EMAIL) {
      await saaAssertions.assertFieldsAbsent(finalPage, [
        'correct-nationality', 'documents-nationality', 'someoneelsenewnationality'
      ]);
    }
    await assertPageAccessibility(finalPage.page);
    await finalPage.confirmSubmission();
    await pages.declarationPage.completeDeclarationPage();
    await saaAssertions.assertSubmissionConfirmation(pages.submittedPage);
  }

  async runClaimInformationSubmission(
    pages: Pages,
    section: 'Evidence' | 'Add dependant' | 'Remove dependant' | 'Death'
  ): Promise<void> {
    const finalPage = pages.checkYourAnswersFinalPage;
    const isDependant = section === 'Add dependant' || section === 'Remove dependant';
    const isEvidence = section === 'Evidence';
    const isDeath = section === 'Death';
    await expect(pages.basePage.headerText).toHaveText('Check your answers');
    await assertPageAccessibility(pages.basePage.page);
    await assertPageTitle(pages.basePage.page, await finalPage.expectedPageTitle());
    await pages.basePage.clickContinueButton();
    if (isDependant) {
      await pages.doYouNeedToSendEvidenceToHelpYourClaimPage
        .completeDoYouNeedToSendEvidenceToHelpYourClaimPage(c.OPTION_NO);
    }
    if (!isDeath) {
      await pages.doYouNeedToTellUsSomeoneOnYourClaimHasDiedPage
        .completeDoYouNeedToTellUsSomeoneOnYourClaimHasDiedPage(c.OPTION_NO);
    }
    await pages.doYouNeedToDoSomethingElsePage.completeDoYouNeedToDoSomethingElsePage(c.OPTION_NO);
    await saaAssertions.assertClaimIdentifiers(finalPage,
      pages.aboutThePersonWhoMadeTheClaimPage.getGeneratedUniqueApplicationNumber(),
      c.CLAIMANT_DOB_DISPLAY
    );
    await saaAssertions.assertFieldAnswers(finalPage, {
      'claimants-given-name': `${c.GIVEN_NAME} ${c.FAMILY_NAME}`,
      'claimant-main-language': c.OPTION_ENGLISH,
      'person-completing-form': c.OPTION_FOR_ME,
      'who-are-you': c.OPTION_I_AM_THE_PERSON,
      'change-personal-details': c.OPTION_NO,
      'add-remove-dependant': isDependant ? c.OPTION_YES : c.OPTION_NO,
      'send-evidence-for-your-claim': isEvidence ? c.OPTION_YES : c.OPTION_NO,
      'someone-on-claim-died': isDeath ? c.OPTION_YES : c.OPTION_NO,
      'something-else': c.OPTION_NO
    });
    if (isEvidence) {
      await saaAssertions.assertFieldAnswers(finalPage, {
        'documents-help-your-claim': c.EVIDENCE_UPLOAD_FILE,
        'evidence-violent-or-upsetting': c.OPTION_NO
      });
    } else {
      await saaAssertions.assertLabelAnswer(finalPage, 'Their name', `${c.GIVEN_NAME} ${c.FAMILY_NAME}`);
      await saaAssertions.assertLabelAnswer(finalPage, 'Their date of birth',
        isDeath ? c.CLAIMANT_DOB_DISPLAY : c.CHILD_DOB_DISPLAY);
      await saaAssertions.assertLabelAnswer(finalPage, 'Their country of nationality', c.CHILD_NATIONALITY);
      await saaAssertions.assertLabelAnswer(finalPage, 'Files uploaded', c.EVIDENCE_UPLOAD_FILE);
      if (isDeath) {
        await saaAssertions.assertLabelAnswer(finalPage, 'Did they make the claim?', c.OPTION_YES);
      } else {
        await saaAssertions.assertLabelAnswer(finalPage, 'How are they related to you?', c.OPTION_MY_CHILD);
        await expect(finalPage.getSummaryLabelLocator(
          section === 'Remove dependant'
            ? /^Remove a child or partner as a dependant$/
            : /^Add a child or partner as a dependant$/
        )).toBeVisible();
        if (section === 'Remove dependant') {
          await saaAssertions.assertLabelAnswer(finalPage, 'Why are you removing them?', c.REASON_FOR_REMOVING_CHILD);
        }
      }
    }
    await assertPageAccessibility(finalPage.page);
    await finalPage.confirmSubmission();
    await pages.declarationPage.completeDeclarationPage();
    await saaAssertions.assertSubmissionConfirmation(pages.submittedPage);
  }

  getSummaryLabelLocator(label: string | RegExp): Locator {
    return this.summaryLabel.filter({ hasText: label });
  }

  getSummarySectionLocator(sectionHeading: string): Locator {
    return this.page.getByRole('heading', { name: sectionHeading, exact: true })
      .locator('xpath=../following-sibling::dl[1]');
  }

  getSummarySectionAnswerLocator(sectionHeading: string, label: string): Locator {
    const section = this.getSummarySectionLocator(sectionHeading);
    const row = section.locator('.confirm-row').filter({ hasText: label });
    return row.locator('.confirm-value');
  }

  getFieldAnswerLocator(field: string): Locator {
    return this.page.locator('.confirm-row').filter({
      has: this.page.locator(`a[id^="${field}-change"]`)
    }).locator('dd.confirm-value');
  }

  getLabelAnswerLocator(label: string): Locator {
    return this.page.locator('.confirm-row').filter({
      has: this.page.getByText(label, { exact: true })
    }).locator('dd.confirm-value');
  }

  getFieldChangeLinkLocator(field: string): Locator {
    const aggregateRoutes: Record<string, string> = {
      someoneelsenewname: '/check-your-answers-someone-else-name',
      someoneelsenewnationality: '/check-your-answers-someone-else-nationality'
    };
    const aggregateRoute = aggregateRoutes[field];
    return aggregateRoute
      ? this.page.locator(`.confirm-row a[href$="${aggregateRoute}"]`)
      : this.page.locator(`a[id^="${field}-change"]`);
  }
}
