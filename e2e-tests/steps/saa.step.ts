import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test, type Pages } from '../fixture/fixtures';
import { ConstantsLib as c } from '../utility-helper/constants-lib';
import * as saaAssertions from '../utility-helper/saa-assertions';
// import { DataTable } from '@cucumber/cucumber';

export const { Given, When, Then } = createBdd(test);

async function selectPersonalDetailsSections(pages: Pages, sections: string[]): Promise<void> {
  await pages.personalDetailsPage.completeSectionSelection(sections);
}

async function runNameChangeJourney(pages: Pages): Promise<void> {
  await pages.basePage.assertPageAccessibility();
  await pages.basePage.selectRadioOptionAndContinue(c.OPTION_YES);
  await pages.basePage.selectRadioOptionAndContinue(c.NAME_CHANGE_REASON_ERROR);
  await pages.personalDetailsPage.completeNameChange(c.NEW_GIVEN_NAME, c.NEW_FAMILY_NAME);
  await pages.basePage.uploadEvidenceAndContinue(c.EVIDENCE_UPLOAD_FILE);

  await pages.basePage.assertPageAccessibility();
  await pages.basePage.clickContinueButton();
  await pages.basePage.selectRadioOptionAndContinue(c.OPTION_YES);
  await pages.basePage.selectRadioOptionAndContinue(c.OPTION_MY_CHILD);
  await pages.basePage.selectRadioOptionAndContinue(c.NAME_CHANGE_REASON_ERROR);
  await pages.personalDetailsPage.completeSomeoneElseNameChange(
    c.SOMEONE_ELSE_OLD_GIVEN_NAME,
    c.SOMEONE_ELSE_OLD_FAMILY_NAME,
    c.SOMEONE_ELSE_NEW_GIVEN_NAME,
    c.SOMEONE_ELSE_NEW_FAMILY_NAME
  );
  await pages.basePage.uploadEvidenceAndContinue(c.EVIDENCE_UPLOAD_FILE);
}

async function runPersonalDetailsSection(pages: Pages, section: string): Promise<void> {
  switch (section) {
    case 'Date of Birth':
      await pages.basePage.selectRadioOptionAndContinue(c.OPTION_YES);
      await pages.basePage.assertPageAccessibility();
      await pages.basePage.enterDateOrDob(c.DOB_1990);
      await pages.basePage.clickContinueButton();
      await pages.basePage.uploadEvidenceAndContinue(c.EVIDENCE_UPLOAD_FILE);
      break;
    case 'Nationality':
      await pages.basePage.selectRadioOptionAndContinue(c.OPTION_YES);
      await pages.personalDetailsPage.completeNationalitySelection(c.CHILD_NATIONALITY);
      await pages.personalDetailsPage.completeNationalityChangeReason(c.NATIONALITY_CHANGE_REASON);
      await pages.basePage.uploadEvidenceAndContinue(c.EVIDENCE_UPLOAD_FILE);
      break;
    case 'Address':
      await pages.basePage.selectRadioOptionAndContinue(c.OPTION_YES);
      await pages.personalDetailsPage.completeHomeAddressChange(
        c.NEW_HOME_ADDRESS,
        '',
        c.NEW_HOME_CITY,
        c.NEW_HOME_POSTCODE,
        c.CHILD_DOB,
        c.OPTION_YES
      );
      break;
    case 'Email address':
      await pages.personalDetailsPage.completeEmailAddressChange(c.SAS_HOF_EMAIL, c.UPDATED_EMAIL_ADDRESS);
      break;
    case 'Phone number':
      await pages.personalDetailsPage.answerPhoneNumberOptIn(c.OPTION_YES);
      await pages.personalDetailsPage.completePhoneNumberChange(c.OLD_PHONE_NUMBER, c.NEW_PHONE_NUMBER);
      break;
    default:
      throw new Error(`Unsupported personal details section: ${section}`);
  }
}

async function continueToNextPersonalDetailsSection(pages: Pages, section: string): Promise<void> {
  await pages.basePage.clickContinueButton();
  if (section === 'Date of Birth' || section === 'Nationality') {
    await pages.basePage.selectRadioOptionAndContinue(c.OPTION_NO);
  }
}

async function runCombinedPersonalDetailsJourney(pages: Pages, sections: string[]): Promise<void> {
  await selectPersonalDetailsSections(pages, sections);
  for (let index = 0; index < sections.length; index += 1) {
    const section = sections[index];
    if (section === 'Name') {
      await runNameChangeJourney(pages);
    } else {
      await runPersonalDetailsSection(pages, section);
    }
    if (index < sections.length - 1) {
      await continueToNextPersonalDetailsSection(pages, section);
    }
  }
}

async function runNameNoChangesJourney(pages: Pages, sections: string[]): Promise<void> {
  await selectPersonalDetailsSections(pages, sections);
  await pages.basePage.selectRadioOptionAndContinue(c.OPTION_NO);
  await pages.basePage.selectRadioOptionAndContinue(c.OPTION_NO);
  await pages.basePage.selectRadioOptionAndContinue(c.OPTION_YES_CONTINUE);
  await runPersonalDetailsSection(pages, 'Nationality');
}

async function runNationalityNoChangesJourney(pages: Pages, continueToEmail: boolean): Promise<void> {
  await selectPersonalDetailsSections(pages, ['Nationality', 'Email address']);
  await pages.basePage.selectRadioOptionAndContinue(c.OPTION_NO);
  await pages.basePage.selectRadioOptionAndContinue(c.OPTION_NO);
  await pages.basePage.selectRadioOptionAndContinue(
    continueToEmail ? c.OPTION_YES_CONTINUE : c.OPTION_NO_CANCEL_AND_RETURN
  );
  if (continueToEmail) {
    await runPersonalDetailsSection(pages, 'Email address');
  }
}

async function runAddressNoHomeChangeJourney(pages: Pages, changeContactAddress: boolean): Promise<void> {
  await selectPersonalDetailsSections(pages, ['Address']);
  await pages.basePage.selectRadioOptionAndContinue(c.OPTION_NO);
  await pages.basePage.selectRadioOptionAndContinue(changeContactAddress ? c.OPTION_YES : c.OPTION_NO);
  if (!changeContactAddress) return;

  await pages.personalDetailsPage.completeContactAddressReason(c.CONTACT_ADDRESS_CHANGE_REASON);
  await pages.personalDetailsPage.completeContactAddress(
    c.FULL_NAME,
    c.ADDRESS_LINE_1,
    c.TOWN_OR_CITY,
    c.POSTCODE
  );
}

async function completeClaimIdentification(pages: Pages): Promise<string> {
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

async function completeSubmissionFlow1(pages: Pages): Promise<void> {
  const page = pages.basePage.page;
  const applicationNumber = await completeClaimIdentification(pages);
  await pages.areYouCompletingTheFormForYouOrSomeoneElsePage
    .completeAreYouCompletingTheFormForYouOrSomeoneElsePage(c.OPTION_FOR_ME);
  await pages.whoAreYouPage.completeWhoAreYouPage(c.OPTION_I_AM_THE_PERSON);
  await pages.doYouNeedToUpdatePersonalDetailsPage.completeDoYouNeedToUpdatePersonalDetailsPage(c.OPTION_YES);
  await runCombinedPersonalDetailsJourney(pages, ['Name', 'Date of Birth', 'Email address']);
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

async function completeThirdPartyIdentification(pages: Pages, isHelping: boolean): Promise<string> {
  const page = pages.basePage.page;
  const applicationNumber = await completeClaimIdentification(pages);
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

async function completeThirdPartySubmission(pages: Pages, isHelping: boolean): Promise<void> {
  const applicationNumber = await completeThirdPartyIdentification(pages, isHelping);
  const sections = isHelping
    ? c.COMBINED_PERSONAL_DETAILS_JOURNEYS[c.SCENARIOS.UPDATE_ALL_PERSONAL_DETAILS]
    : ['Nationality'];
  await pages.doYouNeedToUpdatePersonalDetailsPage.completeDoYouNeedToUpdatePersonalDetailsPage(c.OPTION_YES);
  await runCombinedPersonalDetailsJourney(pages, sections);
  await continueToNextPersonalDetailsSection(pages, sections[sections.length - 1]);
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

async function submitPersonalDetailsJourney(pages: Pages, scenario: string, sections: string[]): Promise<void> {
  const finalPage = pages.checkYourAnswersFinalPage;
  await expect(pages.basePage.headerText).toHaveText('Check your answers');
  await pages.basePage.assertPageAccessibility();
  await pages.basePage.assertPageTitle(await finalPage.expectedPageTitle());
  await continueToNextPersonalDetailsSection(pages, sections[sections.length - 1]);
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

async function submitClaimInformationJourney(
  pages: Pages,
  section: 'Evidence' | 'Add dependant' | 'Remove dependant' | 'Death'
): Promise<void> {
  const finalPage = pages.checkYourAnswersFinalPage;
  const isDependant = section === 'Add dependant' || section === 'Remove dependant';
  const isEvidence = section === 'Evidence';
  const isDeath = section === 'Death';
  await expect(pages.basePage.headerText).toHaveText('Check your answers');
  await pages.basePage.assertPageAccessibility();
  await pages.basePage.assertPageTitle(await finalPage.expectedPageTitle());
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

async function runScenario(pages: Pages, scenario: string): Promise<void> {
  const scenarioName = scenario.toLowerCase();
  if (scenarioName === c.SCENARIOS.SUBMISSION_FLOW_1) {
    await completeSubmissionFlow1(pages);
    return;
  }
  if (scenarioName === c.SCENARIOS.SUBMISSION_FLOW_2 || scenarioName === c.SCENARIOS.SUBMISSION_FLOW_3) {
    await completeThirdPartySubmission(pages, scenarioName === c.SCENARIOS.SUBMISSION_FLOW_3);
    return;
  }

  switch (scenarioName) {
    case c.SCENARIOS.EVIDENCE_SUBMITTED:
    case c.SCENARIOS.ADD_DEPENDANT:
    case c.SCENARIOS.REMOVE_DEPENDANT:
    case c.SCENARIOS.UPDATE_NAME:
    case c.SCENARIOS.UPDATE_DATE_OF_BIRTH:
    case c.SCENARIOS.UPDATE_NATIONALITY:
    case c.SCENARIOS.UPDATE_ADDRESS:
    case c.SCENARIOS.UPDATE_EMAIL:
    case c.SCENARIOS.UPDATE_PHONE:
    case c.SCENARIOS.UPDATE_ALL_PERSONAL_DETAILS:
    case c.SCENARIOS.UPDATE_NAME_AND_PHONE:
    case c.SCENARIOS.UPDATE_NATIONALITY_AND_ADDRESS:
    case c.SCENARIOS.SKIP_NAME_UPDATE_NATIONALITY:
    case c.SCENARIOS.SKIP_NATIONALITY_UPDATE_EMAIL:
    case c.SCENARIOS.CANCEL_WITHOUT_NATIONALITY_CHANGES:
    case c.SCENARIOS.CONTACT_ADDRESS_WITHOUT_MOVING:
    case c.SCENARIOS.NO_ADDRESS_CHANGES: {
      const isAddChild = scenarioName === c.SCENARIOS.ADD_DEPENDANT;
      const isRemoveChild = scenarioName === c.SCENARIOS.REMOVE_DEPENDANT;
      const section = c.PERSONAL_DETAILS_JOURNEYS[scenarioName];
      const combinedSections = c.COMBINED_PERSONAL_DETAILS_JOURNEYS[scenarioName];
      const noNameChangeSections = c.NAME_NO_CHANGES_JOURNEYS[scenarioName];
      const nationalityNoChanges = c.NATIONALITY_NO_CHANGES_JOURNEYS[scenarioName];
      const addressNoHomeChange = c.ADDRESS_NO_HOME_CHANGE_JOURNEYS[scenarioName];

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
      await pages.areYouCompletingTheFormForYouOrSomeoneElsePage
        .completeAreYouCompletingTheFormForYouOrSomeoneElsePage(c.OPTION_FOR_ME);
      await pages.whoAreYouPage.completeWhoAreYouPage(c.OPTION_I_AM_THE_PERSON);
      const updatesPersonalDetails = Boolean(
        section || combinedSections || noNameChangeSections || nationalityNoChanges !== undefined ||
        addressNoHomeChange !== undefined
      );
      await pages.doYouNeedToUpdatePersonalDetailsPage
        .completeDoYouNeedToUpdatePersonalDetailsPage(updatesPersonalDetails ? c.OPTION_YES : c.OPTION_NO);

      if (section) {
        await selectPersonalDetailsSections(pages, [section]);
        if (section === 'Name') {
          await runNameChangeJourney(pages);
        } else {
          await runPersonalDetailsSection(pages, section);
        }
        break;
      }
      if (combinedSections) {
        await runCombinedPersonalDetailsJourney(pages, combinedSections);
        break;
      }
      if (noNameChangeSections) {
        await runNameNoChangesJourney(pages, noNameChangeSections);
        break;
      }
      if (nationalityNoChanges !== undefined) {
        await runNationalityNoChangesJourney(pages, nationalityNoChanges);
        break;
      }
      if (addressNoHomeChange !== undefined) {
        await runAddressNoHomeChangeJourney(pages, addressNoHomeChange);
        break;
      }

      await pages.doYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage
        .completeDoYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage(
          isAddChild || isRemoveChild ? c.OPTION_YES : c.OPTION_NO
        );
      if (isAddChild || isRemoveChild) {
        await pages.addRemoveChildPartnerPage.completeAddRemoveChildPartnerPage(
          isRemoveChild ? c.OPTION_REMOVE_CHILD_OR_PARTNER : c.OPTION_ADD_CHILD_OR_PARTNER
        );
        if (isRemoveChild) {
          await pages.reasonForRemovingChildPartnerPage
            .completeReasonForRemovingChildPartnerPage(c.REASON_FOR_REMOVING_CHILD);
        }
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
        if (isRemoveChild) {
          await saaAssertions.assertChildPartnerRemoval(
            pages.checkYourAnswersAddChildPartnerPage,
            c.REASON_FOR_REMOVING_CHILD
          );
        }
        break;
      }
      await pages.doYouNeedToSendEvidenceToHelpYourClaimPage
        .completeDoYouNeedToSendEvidenceToHelpYourClaimPage(c.OPTION_YES);
      await pages.prepareYourEvidencePage.completePrepareYourEvidencePage();
      await pages.uploadEvidenceToHelpYourClaimPage
        .completeUploadEvidenceToHelpYourClaimPage(c.EVIDENCE_UPLOAD_FILE);
      await pages.violentOrUpsettingImagesPage.completeViolentOrUpsettingImagesPage(c.OPTION_NO);
      break;
    }
    case c.SCENARIOS.IMMIGRATION_ADVISER:
    case c.SCENARIOS.SOMEONE_ELSE_HELPING:
      await completeThirdPartyIdentification(pages, scenarioName === c.SCENARIOS.SOMEONE_ELSE_HELPING);
      break;
    case c.SCENARIOS.NO_EVIDENCE_REQUIRED:
    case c.SCENARIOS.NO_EVIDENCE_OR_OTHER_REQUEST:
    case c.SCENARIOS.NO_OTHER_REQUEST:
    case c.SCENARIOS.REPORT_DEATH: {
      const isReportDeath = scenarioName === c.SCENARIOS.REPORT_DEATH;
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
      await pages.areYouCompletingTheFormForYouOrSomeoneElsePage
        .completeAreYouCompletingTheFormForYouOrSomeoneElsePage(c.OPTION_FOR_ME);
      await pages.whoAreYouPage.completeWhoAreYouPage(c.OPTION_I_AM_THE_PERSON);
      await pages.doYouNeedToUpdatePersonalDetailsPage
        .completeDoYouNeedToUpdatePersonalDetailsPage(c.OPTION_NO);
      await pages.doYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage
        .completeDoYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage(c.OPTION_NO);
      await pages.doYouNeedToSendEvidenceToHelpYourClaimPage
        .completeDoYouNeedToSendEvidenceToHelpYourClaimPage(c.OPTION_NO);
      if (isReportDeath) {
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
        break;
      }
      await pages.doYouNeedToTellUsSomeoneOnYourClaimHasDiedPage
        .completeDoYouNeedToTellUsSomeoneOnYourClaimHasDiedPage(c.OPTION_NO);
      await pages.doYouNeedToDoSomethingElsePage.completeDoYouNeedToDoSomethingElsePage(
        scenarioName === c.SCENARIOS.NO_EVIDENCE_OR_OTHER_REQUEST ? c.OPTION_YES : c.OPTION_NO
      );
      break;
    }
    default:
      throw new Error(`Invalid scenario: ${scenario}`);
  }

  const submissionSections = c.PERSONAL_DETAILS_SUBMISSION_JOURNEYS[scenarioName];
  if (submissionSections) {
    await submitPersonalDetailsJourney(pages, scenarioName, submissionSections);
  }
  const claimSubmissionSection: Record<string, 'Evidence' | 'Add dependant' | 'Remove dependant' | 'Death'> = {
    [c.SCENARIOS.EVIDENCE_SUBMITTED]: 'Evidence',
    [c.SCENARIOS.ADD_DEPENDANT]: 'Add dependant',
    [c.SCENARIOS.REMOVE_DEPENDANT]: 'Remove dependant',
    [c.SCENARIOS.REPORT_DEATH]: 'Death'
  };
  const claimSection = claimSubmissionSection[scenarioName];
  if (claimSection) {
    await submitClaimInformationJourney(pages, claimSection);
  }
}

Given('I visit the streamlined asylum admin page', async ({ pages }) => {
  await pages.sendInformationForYourAsylumClaimPage.navigateToUrl();
});


When('I complete the SAA journey pertaining to {string}', async ({ pages }, scenario: string) => {
  await pages.sendInformationForYourAsylumClaimPage.completeSendInformationForYourAsylumClaimPage();
  await runScenario(pages, scenario);
});

Then('I should be on {string} page', async ({ pages }, expectedPageHeaderText: string) => {
  const actualPageHeaderTextLocator = pages.basePage.headerText;
  await expect(actualPageHeaderTextLocator).toHaveText(expectedPageHeaderText);
});

Then('the contact us by email page should pass accessibility and title checks', async ({ pages }) => {
  await saaAssertions.assertContactUsByEmailPage(pages.contactUsByEmailPage);
});

When('I answer {string} to the decision on the asylum claim', async ({ pages }, answer: string) => {
  await pages.hasThereBeenADecisionOnTheAsylumClaimPage.completeHasThereBeenADecisionOnTheAsylumClaimPage(answer);
});

Then('the cannot use form page should pass accessibility and title checks', async ({ pages }) => {
  await expect(pages.basePage.page).toHaveURL(/\/cannot-use-form\/?(?:\?.*)?$/);
  await pages.basePage.assertPageAccessibility();
  await pages.basePage.assertPageTitle('You cannot use this form – Send information for your asylum claim – GOV.UK');
});

Then('I should see the text {string}', async ({ pages }, text: string) => {
  await expect(pages.basePage.getTextLocator(text)).toBeVisible();
});




// ****************************************** Validations ******************************************


When('I choose to navigate to {string} page', async ({ pages }, pageName: string) => {
  await pages.sendInformationForYourAsylumClaimPage.completeSendInformationForYourAsylumClaimPage();

  switch (pageName.toLowerCase()) {
    case "about the person who made the claim": {
      await pages.whatYouNeedBeforeYouStartPage.completeWhatYouNeedBeforeYouStartPage();
      await pages.basePage.assertPageTitle(await pages.aboutThePersonWhoMadeTheClaimPage.expectedPageTitle());
      break;
    }
    default:
      throw new Error(`Invalid scenario: ${pageName}`);
  }
});

When('I select continue', async ({ pages }) => {
  await pages.basePage.clickContinueButton();
});

When('I navigate to the person completing the form page', async ({ pages }) => {
  await pages.sendInformationForYourAsylumClaimPage.completeSendInformationForYourAsylumClaimPage();
  await completeClaimIdentification(pages);
});

When('I choose {string} for the person completing the form', async ({ pages }, answer: string) => {
  await pages.areYouCompletingTheFormForYouOrSomeoneElsePage.completeAreYouCompletingTheFormForYouOrSomeoneElsePage(answer);
});

When('I choose {string} as my relationship to the claimant', async ({ pages }, answer: string) => {
  await pages.basePage.selectRadioOptionAndContinue(answer);
});

When('I choose {string} as how I am helping', async ({ pages }, answer: string) => {
  await pages.basePage.selectRadioOptionAndContinue(answer);
});

When('I submit helper details with {string} values', async ({ pages }, values: string) => {
  await pages.helperDetailsPage.fillDetails(c.helperDetailsForValidationCase(values));
  await pages.basePage.clickContinueButton();
});

When('I complete the {string} page', async ({pages}, pageName: string) => {
  switch (pageName.toLowerCase()) {
    case "about the person who made the claim": {
      const applicationNumber = pages.aboutThePersonWhoMadeTheClaimPage.getGeneratedUniqueApplicationNumber();
      await pages.aboutThePersonWhoMadeTheClaimPage.completeAboutThePersonWhoMadeTheClaimPage(applicationNumber, c.DOB_1990);
      break;
    }
    case "has there been a decision on the asylum claim?": 
      await pages.hasThereBeenADecisionOnTheAsylumClaimPage.completeHasThereBeenADecisionOnTheAsylumClaimPage(c.OPTION_NO);
      break;
    case "what is your email address?":
      await pages.whatIsYourEmailAddressPage.completeWhatIsYourEmailAddressPage(c.SAS_HOF_EMAIL);
      break;
    case "continue to your form":
      await pages.continueToYourFormPage.completeContinueToYourFormPage();
      break;
    case "which form do you need to continue?": {
      const applicationNumber = pages.aboutThePersonWhoMadeTheClaimPage.getGeneratedUniqueApplicationNumber();
      await pages.whichFormDoYouNeedToContinuePage.completeWhichFormDoYouNeedToContinuePage(applicationNumber);
      break;
    }
    case "information you have given us":
      await pages.informationYouHaveGivenUsPage.completeInformationYouHaveGivenUsPage();
      break;
    case "claimant's main language":
      await pages.claimantsMainLanguagePage.completeClaimantsMainLanguagePage(c.OPTION_ENGLISH);
      break;
    case "are you completing the form for you or someone else?":
      await pages.areYouCompletingTheFormForYouOrSomeoneElsePage.completeAreYouCompletingTheFormForYouOrSomeoneElsePage(c.OPTION_FOR_ME);
      break;
    case "who are you?":
      await pages.whoAreYouPage.completeWhoAreYouPage(c.OPTION_I_AM_THE_PERSON);
      break;
    case "do you need to update personal details?":
      await pages.doYouNeedToUpdatePersonalDetailsPage.completeDoYouNeedToUpdatePersonalDetailsPage(c.OPTION_NO);
      break;
    case "do you need to add or remove a child or partner as a dependant?":
      await pages.doYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage.completeDoYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage(c.OPTION_YES);
      break;
    case "do you need to add a dependant or remove a dependant?":
      await pages.addRemoveChildPartnerPage.completeAddRemoveChildPartnerPage(c.OPTION_ADD_CHILD_OR_PARTNER);
      break;
    case "how are they related to you?":
      await pages.relationshipToChildPartnerPage.completeRelationshipToChildPartnerPage(c.OPTION_MY_CHILD);
      break;
    case "their date of birth":
      await pages.theirDateOfBirthPage.completeChildPartnerDateOfBirthPage(c.CHILD_DOB);
      break;
    case "do you need to send evidence to help your claim?":
      await pages.doYouNeedToSendEvidenceToHelpYourClaimPage.completeDoYouNeedToSendEvidenceToHelpYourClaimPage(c.OPTION_NO);
      break;
    case "do you need to tell us someone on your claim has died?":
      await pages.doYouNeedToTellUsSomeoneOnYourClaimHasDiedPage.completeDoYouNeedToTellUsSomeoneOnYourClaimHasDiedPage(c.OPTION_YES);
      break;
    case "tell us about the person who has died":
      await pages.tellUsAboutThePersonWhoHasDiedPage.completeTellUsAboutThePersonWhoHasDiedPage();
      break;
    case "did they make the claim?":
      await pages.didTheyMakeTheClaimPage.completeDidTheyMakeTheClaimPage(c.OPTION_YES);
      break;
    case "person who died's date of birth":
      await pages.theirDateOfBirthPage.completePersonWhoDiedDateOfBirthPage(c.DOB_1990);
      break;
    default:
      throw new Error(`Invalid scenario: ${pageName}`);
  }
});

When('I choose not to add or remove a dependant', async ({ pages }) => {
  await pages.doYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage.completeDoYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage(c.OPTION_NO);
});

When('I choose to update personal details', async ({ pages }) => {
  await pages.basePage.selectRadioOptionAndContinue(c.OPTION_YES);
});

When('I select the {string} personal details section', async ({ pages }, section: string) => {
  await pages.personalDetailsPage.completeSectionSelection([section]);
});

When('I complete the {string} page with {string} and {string}', async ({ pages }, pageName: string, givenName: string, familyName: string) => {
  const resolvedGivenName = c.validationInput(givenName);
  const resolvedFamilyName = c.validationInput(familyName);
  switch (pageName.toLowerCase()) {
    case "claimant's name":
      await pages.claimantsNamePage.completeClaimantsNamePage(resolvedGivenName, resolvedFamilyName);
      break;
    case "their name":
      await pages.theirNamePage.completeChildPartnerNamePage(resolvedGivenName, resolvedFamilyName);
      break;
    case "person who died's name":
      await pages.theirNamePage.completePersonWhoDiedNamePage(resolvedGivenName, resolvedFamilyName);
      break;
    default:
      throw new Error(`Invalid scenario: ${pageName}`);
  }
});

When('I submit claimant names exceeding 255 characters', async ({ pages }) => {
  await pages.claimantsNamePage.completeClaimantsNamePage(
    c.validationInput('overlong-given-name'),
    c.validationInput('overlong-family-name')
  );
});

When('I submit claimant application number {string} and date of birth {string}', async ({ pages }, applicationNumber: string, dateOfBirth: string) => {
  await pages.aboutThePersonWhoMadeTheClaimPage.completeAboutThePersonWhoMadeTheClaimPage(
    c.validationInput(applicationNumber),
    c.validationInput(dateOfBirth)
  );
});

When('I submit {string} as my email address', async ({ pages }, emailAddress: string) => {
  await pages.whatIsYourEmailAddressPage.completeWhatIsYourEmailAddressPage(c.validationInput(emailAddress));
});

When('I submit my email address without entering it', async ({ pages }) => {
  await pages.whatIsYourEmailAddressPage.completeWhatIsYourEmailAddressPage('');
});

When('I submit day {string} as their date of birth', async ({ pages }, day: string) => {
  await pages.theirDateOfBirthPage.submitDayOnlyForChildPartnerDateOfBirthPage(c.validationInput(day));
});

Then('I should see {string} error message displayed', async ({ pages }, expectedErrorMessage: string) => {
  const actualErrorMessageLocator = await pages.basePage.getThereIsAProblemTextErrorText();
  expect(expectedErrorMessage).toEqual(actualErrorMessageLocator!);
});

Then('I should see {string} error summary', async ({ pages }, expectedErrorMessage: string) => {
  const expectedErrorArray = expectedErrorMessage.trim().split('¬');

  const actualText = await pages.basePage.getErrorSummaryListText();
  const actualErrorArray = actualText!
    .replaceAll('\t', '') // remove ALL tabs
    .trim()             // remove leading/trailing whitespace
    .split(/\r?\n/);    // handle all newline types

  expect(actualErrorArray).toEqual(expectedErrorArray);
});

Then('I should see {string} link to {string}', async ({ pages }, linkText: string, expectedUrl: string) => {
  await saaAssertions.assertLinkDisplayed(pages.basePage, linkText, expectedUrl);
});