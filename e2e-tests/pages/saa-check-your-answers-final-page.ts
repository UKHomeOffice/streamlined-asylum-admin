import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base-page';
import { expect } from '@playwright/test';
import type { Pages } from '../fixture/fixtures';
import { ConstantsLib as c } from '../utility-helper/constants-lib';
import * as saaAssertions from '../utility-helper/saa-assertions';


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

  async runSubmissionFlow1(pages: Pages): Promise<void> {
    const page = pages.basePage.page;
    const applicationNumber = await pages.whatYouNeedBeforeYouStartPage.completeClaimIdentification(pages);
    await pages.areYouCompletingTheFormForYouOrSomeoneElsePage
      .completeAreYouCompletingTheFormForYouOrSomeoneElsePage(c.OPTION_FOR_ME);
    await pages.whoAreYouPage.completeWhoAreYouPage(c.OPTION_I_AM_THE_PERSON);
    await pages.doYouNeedToUpdatePersonalDetailsPage.completeDoYouNeedToUpdatePersonalDetailsPage(c.OPTION_YES);
    await pages.personalDetailsPage.runCombinedPersonalDetailsJourney(pages, ['Name', 'Date of Birth', 'Email address']);
    await pages.basePage.clickContinueButton();
    await expect(page).toHaveURL(/\/provide-photo-identity\/?(?:\?.*)?$/);
    await pages.providePhotoIdentityPage.completeProvidePhotoIdentityPage(c.EVIDENCE_UPLOAD_FILE);

    await pages.doYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage
      .completeDoYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage(c.OPTION_YES);
    await pages.addRemoveChildPartnerPage.completeAddRemoveChildPartnerPage(c.OPTION_ADD_CHILD_OR_PARTNER);
    await pages.relationshipToChildPartnerPage.completeRelationshipToChildPartnerPage(c.OPTION_MY_CHILD);
    await pages.theirNamePage.completeChildPartnerNamePage(c.GIVEN_NAME, c.FAMILY_NAME);
    await pages.theirDateOfBirthPage.completeChildPartnerDateOfBirthPage(c.CHILD_DOB);
    await pages.theirCountryOfNationalityPage.completeChildPartnerNationalityPage(c.CHILD_NATIONALITY);
    await pages.evidenceChildPartnerPage.completeEvidenceChildPartnerPage(c.EVIDENCE_UPLOAD_FILE);
    await saaAssertions.assertChildPartnerAnswers(pages.checkYourAnswersAddChildPartnerPage,
      c.OPTION_MY_CHILD,
      c.GIVEN_NAME,
      c.FAMILY_NAME,
      c.CHILD_DOB_DISPLAY,
      c.CHILD_NATIONALITY,
      c.EVIDENCE_UPLOAD_FILE
    );

    await pages.checkYourAnswersAddChildPartnerPage.addOrRemoveAnotherChildPartner();
    await pages.addRemoveChildPartnerPage.completeAddRemoveChildPartnerPage(c.OPTION_REMOVE_CHILD_OR_PARTNER);
    await pages.reasonForRemovingChildPartnerPage.completeReasonForRemovingChildPartnerPage(c.REASON_FOR_REMOVING_CHILD);
    await pages.relationshipToChildPartnerPage.completeRelationshipToChildPartnerPage(c.OPTION_MY_CHILD);
    await pages.theirNamePage.completeChildPartnerNamePage(
      c.T24_REMOVED_CHILD_GIVEN_NAME,
      c.T24_REMOVED_CHILD_FAMILY_NAME
    );
    await pages.theirDateOfBirthPage.completeChildPartnerDateOfBirthPage(c.T24_REMOVED_CHILD_DOB);
    await pages.theirCountryOfNationalityPage.completeChildPartnerNationalityPage(c.CHILD_NATIONALITY);
    await pages.evidenceChildPartnerPage.completeEvidenceChildPartnerPage(c.EVIDENCE_UPLOAD_FILE);
    await saaAssertions.assertChildPartnerRemoval(
      pages.checkYourAnswersAddChildPartnerPage,
      c.REASON_FOR_REMOVING_CHILD
    );
    await pages.basePage.clickContinueButton();

    await pages.doYouNeedToSendEvidenceToHelpYourClaimPage
      .completeDoYouNeedToSendEvidenceToHelpYourClaimPage(c.OPTION_YES);
    await pages.prepareYourEvidencePage.completePrepareYourEvidencePage();
    await pages.uploadEvidenceToHelpYourClaimPage.completeUploadEvidenceToHelpYourClaimPage(c.EVIDENCE_UPLOAD_FILE);
    await pages.violentOrUpsettingImagesPage.completeViolentOrUpsettingImagesPage(c.OPTION_NO);
    await expect(page).toHaveURL(/\/check-your-answers-evidence\/?(?:\?.*)?$/);
    await pages.checkYourAnswersEvidencePage.assertPageTitle(await pages.checkYourAnswersEvidencePage.expectedPageTitle());
    await pages.basePage.clickContinueButton();

    await pages.doYouNeedToTellUsSomeoneOnYourClaimHasDiedPage
      .completeDoYouNeedToTellUsSomeoneOnYourClaimHasDiedPage(c.OPTION_YES);
    await pages.tellUsAboutThePersonWhoHasDiedPage.completeTellUsAboutThePersonWhoHasDiedPage();
    await pages.didTheyMakeTheClaimPage.completeDidTheyMakeTheClaimPage(c.OPTION_YES);
    await pages.theirNamePage.completePersonWhoDiedNamePage(c.GIVEN_NAME, c.FAMILY_NAME);
    await pages.theirDateOfBirthPage.completePersonWhoDiedDateOfBirthPage(c.DOB_1990);
    await pages.theirCountryOfNationalityPage.completePersonWhoDiedNationalityPage(c.CHILD_NATIONALITY);
    await pages.uploadTheDeathCertificatePage.completeUploadTheDeathCertificatePage(c.EVIDENCE_UPLOAD_FILE);
    await saaAssertions.assertDeathAnswers(pages.checkYourAnswersDeathPage,
      c.OPTION_YES,
      c.GIVEN_NAME,
      c.FAMILY_NAME,
      c.DOB_1990_DISPLAY,
      c.CHILD_NATIONALITY,
      c.EVIDENCE_UPLOAD_FILE
    );
    await pages.basePage.clickContinueButton();

    await pages.doYouNeedToDoSomethingElsePage.completeDoYouNeedToDoSomethingElsePage(c.OPTION_NO);
    await saaAssertions.assertClaimIdentifiers(pages.checkYourAnswersFinalPage, applicationNumber, c.CLAIMANT_DOB_DISPLAY);
    await saaAssertions.assertFinalAnswers(pages.checkYourAnswersFinalPage, [
      c.GIVEN_NAME,
      c.FAMILY_NAME,
      c.NEW_GIVEN_NAME,
      c.NEW_FAMILY_NAME,
      c.SOMEONE_ELSE_NEW_GIVEN_NAME,
      c.SOMEONE_ELSE_NEW_FAMILY_NAME,
      c.DOB_1990_DISPLAY,
      c.UPDATED_EMAIL_ADDRESS,
      c.T24_REMOVED_CHILD_GIVEN_NAME,
      c.T24_REMOVED_CHILD_DOB_DISPLAY,
      c.REASON_FOR_REMOVING_CHILD,
      c.CHILD_DOB_DISPLAY,
      c.EVIDENCE_UPLOAD_FILE,
      c.CHILD_NATIONALITY
    ]);
    await saaAssertions.assertFinalSectionAnswers(pages.checkYourAnswersFinalPage, 'Send evidence for your claim', {
      'Do you need to send evidence to help your claim?': c.OPTION_YES,
      'Files uploaded': c.EVIDENCE_UPLOAD_FILE,
      'Violent or upsetting images': c.OPTION_NO
    });
    await saaAssertions.assertFinalSectionAnswers(pages.checkYourAnswersFinalPage, 'Tell us someone on your claim has died', {
      'Someone on the claim has died': c.OPTION_YES,
      'Did they make the claim?': c.OPTION_YES,
      'Their name': `${c.GIVEN_NAME} ${c.FAMILY_NAME}`,
      'Their date of birth': c.CLAIMANT_DOB_DISPLAY,
      'Their country of nationality': c.CHILD_NATIONALITY,
      'Files uploaded': c.EVIDENCE_UPLOAD_FILE
    });
    await pages.checkYourAnswersFinalPage.confirmSubmission();
    await pages.declarationPage.completeDeclarationPage();
    await saaAssertions.assertSubmissionConfirmation(pages.submittedPage);
  }

  async runThirdPartySubmission(pages: Pages, isHelping: boolean): Promise<void> {
    const applicationNumber = await pages.areYouCompletingTheFormForYouOrSomeoneElsePage.runThirdPartyIdentification(pages, isHelping);
    const sections = isHelping
      ? c.COMBINED_PERSONAL_DETAILS_JOURNEYS[c.SCENARIOS.UPDATE_ALL_PERSONAL_DETAILS]
      : ['Nationality'];
    await pages.doYouNeedToUpdatePersonalDetailsPage.completeDoYouNeedToUpdatePersonalDetailsPage(c.OPTION_YES);
    await pages.personalDetailsPage.runCombinedPersonalDetailsJourney(pages, sections);
    await pages.personalDetailsPage.continueToNextPersonalDetailsSection(pages, sections[sections.length - 1]);
    if (isHelping) {
      await pages.providePhotoIdentityPage.completeProvidePhotoIdentityPage(c.EVIDENCE_UPLOAD_FILE);
    }
    await pages.doYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage
      .completeDoYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage(c.OPTION_NO);
    await pages.doYouNeedToSendEvidenceToHelpYourClaimPage
      .completeDoYouNeedToSendEvidenceToHelpYourClaimPage(c.OPTION_NO);
    await pages.doYouNeedToTellUsSomeoneOnYourClaimHasDiedPage
      .completeDoYouNeedToTellUsSomeoneOnYourClaimHasDiedPage(c.OPTION_NO);
    await pages.doYouNeedToDoSomethingElsePage.completeDoYouNeedToDoSomethingElsePage(c.OPTION_NO);
    const finalPage = pages.checkYourAnswersFinalPage;
    await saaAssertions.assertClaimIdentifiers(finalPage, applicationNumber, c.CLAIMANT_DOB_DISPLAY);
    await saaAssertions.assertFieldAnswers(finalPage, {
      'person-completing-form': c.OPTION_SOMEONE_ELSE,
      'relationship-to-claimant': isHelping ? c.OPTION_SOMEONE_HELPING : c.OPTION_IMMIGRATION_ADVISER,
      'helper-given-name': c.GIVEN_NAME,
      'helper-family-name': c.FAMILY_NAME,
      'helper-organisation': isHelping ? c.FAMILY_ORGANISATION : c.HELPER_ORGANISATION,
      'helper-email-address': c.SAS_HOF_EMAIL,
      'correct-nationality': c.CHILD_NATIONALITY,
      'reason-nationality-change': c.NATIONALITY_CHANGE_REASON,
      'add-remove-dependant': c.OPTION_NO,
      'send-evidence-for-your-claim': c.OPTION_NO,
      'someone-on-claim-died': c.OPTION_NO,
      'something-else': c.OPTION_NO
    });
    await saaAssertions.assertFinalAnswers(finalPage, [
      `${c.GIVEN_NAME} ${c.FAMILY_NAME}`,
      c.OPTION_ENGLISH,
      c.OPTION_SOMEONE_ELSE,
      isHelping ? c.OPTION_SOMEONE_HELPING : c.OPTION_IMMIGRATION_ADVISER,
      isHelping ? c.FAMILY_ORGANISATION : c.HELPER_ORGANISATION,
      c.SAS_HOF_EMAIL,
      c.CHILD_NATIONALITY,
      c.NATIONALITY_CHANGE_REASON,
      c.EVIDENCE_UPLOAD_FILE
    ]);
    if (isHelping) {
      await saaAssertions.assertFieldAnswers(finalPage, {
        'how-you-are-helping': c.OPTION_FAMILY_OR_FRIEND,
        'given-name': `${c.NEW_GIVEN_NAME} ${c.NEW_FAMILY_NAME}`,
        'old-email-address': c.SAS_HOF_EMAIL,
        'new-email-address': c.UPDATED_EMAIL_ADDRESS,
        'old-phone-number': c.OLD_PHONE_NUMBER,
        'new-phone-number': c.NEW_PHONE_NUMBER
      });
      await saaAssertions.assertFinalAnswers(finalPage, [
        c.OPTION_FAMILY_OR_FRIEND,
        `${c.NEW_GIVEN_NAME} ${c.NEW_FAMILY_NAME}`,
        `${c.SOMEONE_ELSE_OLD_GIVEN_NAME} ${c.SOMEONE_ELSE_OLD_FAMILY_NAME}`,
        `${c.SOMEONE_ELSE_NEW_GIVEN_NAME} ${c.SOMEONE_ELSE_NEW_FAMILY_NAME}`,
        c.DOB_1990_DISPLAY,
        c.NEW_HOME_ADDRESS,
        c.NEW_HOME_CITY,
        c.NEW_HOME_POSTCODE,
        c.CHILD_DOB_DISPLAY,
        c.UPDATED_EMAIL_ADDRESS,
        c.OLD_PHONE_NUMBER,
        c.NEW_PHONE_NUMBER
      ]);
    }
    await pages.checkYourAnswersFinalPage.confirmSubmission();
    await pages.declarationPage.completeDeclarationPage();
    await saaAssertions.assertSubmissionConfirmation(pages.submittedPage);
  }

  async finishPersonalDetailsJourney(pages: Pages, scenario: string, sections: string[]): Promise<void> {
    const finalPage = pages.checkYourAnswersFinalPage;
    await expect(pages.basePage.headerText).toHaveText('Check your answers');
    await pages.basePage.assertPageAccessibility();
    await pages.basePage.assertPageTitle(await finalPage.expectedPageTitle());
    await pages.personalDetailsPage.continueToNextPersonalDetailsSection(pages, sections[sections.length - 1]);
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
    await finalPage.assertPageAccessibility();
    await finalPage.confirmSubmission();
    await pages.declarationPage.completeDeclarationPage();
    await saaAssertions.assertSubmissionConfirmation(pages.submittedPage);
  }

  async finishClaimInformationJourney(
    pages: Pages,
    section: 'Evidence' | 'Add dependant' | 'Remove dependant' | 'Death'
  ): Promise<void> {
    const finalPage = pages.checkYourAnswersFinalPage;
    const isDependant = section === 'Add dependant' || section === 'Remove dependant';
    const isEvidence = section === 'Evidence';
    const isDeath = section === 'Death';
    await expect(pages.basePage.headerText).toHaveText('Check your answers');
    await pages.basePage.assertPageAccessibility();
    const reviewPage = isEvidence ? pages.checkYourAnswersEvidencePage : isDeath ? pages.checkYourAnswersDeathPage : finalPage;
    await reviewPage.assertPageTitle(await reviewPage.expectedPageTitle());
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
    await finalPage.assertPageAccessibility();
    await finalPage.confirmSubmission();
    await pages.declarationPage.completeDeclarationPage();
    await saaAssertions.assertSubmissionConfirmation(pages.submittedPage);
  }
}
