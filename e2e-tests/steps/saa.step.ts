import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../fixture/fixtures';
import { ConstantsLib as c } from '../utility-helper/constants-lib';
import * as saaAssertions from '../utility-helper/saa-assertions';
// import { DataTable } from '@cucumber/cucumber';

export const { Given, When, Then } = createBdd(test);

Given('I visit the streamlined asylum admin page', async ({ pages }) => {
  await pages.sendInformationForYourAsylumClaimPage.navigateToUrl();
});


When('I complete the SAA journey pertaining to {string}', async ({ pages }, scenario: string) => {
  await pages.sendInformationForYourAsylumClaimPage.completeSendInformationForYourAsylumClaimPage();
  const scenarioName = scenario.toLowerCase();
  if (scenarioName === c.SCENARIOS.SUBMISSION_FLOW_1) {
    await pages.checkYourAnswersFinalPage.runSubmissionFlow1(pages);
    return;
  }
  if (scenarioName === c.SCENARIOS.SUBMISSION_FLOW_2 || scenarioName === c.SCENARIOS.SUBMISSION_FLOW_3) {
    await pages.checkYourAnswersFinalPage.runThirdPartySubmission(pages, scenarioName === c.SCENARIOS.SUBMISSION_FLOW_3);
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
        await pages.personalDetailsPage.selectPersonalDetailsSections(pages, [section]);
        if (section === 'Name') {
          await pages.personalDetailsPage.runNameChangeJourney(pages);
        } else {
          await pages.personalDetailsPage.runPersonalDetailsSection(pages, section);
        }
        break;
      }
      if (combinedSections) {
        await pages.personalDetailsPage.runCombinedPersonalDetailsJourney(pages, combinedSections);
        break;
      }
      if (noNameChangeSections) {
        await pages.personalDetailsPage.runNameNoChangesJourney(pages, noNameChangeSections);
        break;
      }
      if (nationalityNoChanges !== undefined) {
        await pages.personalDetailsPage.runNationalityNoChangesJourney(pages, nationalityNoChanges);
        break;
      }
      if (addressNoHomeChange !== undefined) {
        await pages.personalDetailsPage.runAddressNoHomeChangeJourney(pages, addressNoHomeChange);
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
      await pages.areYouCompletingTheFormForYouOrSomeoneElsePage.runThirdPartyIdentification(pages, scenarioName === c.SCENARIOS.SOMEONE_ELSE_HELPING);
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
    await pages.checkYourAnswersFinalPage.finishPersonalDetailsJourney(pages, scenarioName, submissionSections);
  }
  const claimSubmissionSection: Record<string, 'Evidence' | 'Add dependant' | 'Remove dependant' | 'Death'> = {
    [c.SCENARIOS.EVIDENCE_SUBMITTED]: 'Evidence',
    [c.SCENARIOS.ADD_DEPENDANT]: 'Add dependant',
    [c.SCENARIOS.REMOVE_DEPENDANT]: 'Remove dependant',
    [c.SCENARIOS.REPORT_DEATH]: 'Death'
  };
  const claimSection = claimSubmissionSection[scenarioName];
  if (claimSection) {
    await pages.checkYourAnswersFinalPage.finishClaimInformationJourney(pages, claimSection);
  }
});

Then('I should be on {string} page', async ({ pages }, expectedPageHeaderText: string) => {
  const actualPageHeaderTextLocator = pages.basePage.headerText;
  await expect(actualPageHeaderTextLocator).toHaveText(expectedPageHeaderText);
  if (expectedPageHeaderText === 'You have not selected any options') {
    const pageObject = pages.youHaveNotSelectedAnyOptionsPage;
    await pageObject.assertPageTitle(await pageObject.expectedPageTitle());
  }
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
  await pages.whatYouNeedBeforeYouStartPage.completeClaimIdentification(pages);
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