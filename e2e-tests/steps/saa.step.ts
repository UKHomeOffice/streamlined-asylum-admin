import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test, type Pages } from '../fixture/fixtures';
import { ConstantsLib as c } from '../utility-helper/constants-lib';
import * as saaAssertions from '../utility-helper/saa-assertions';
import { assertPageAccessibility, assertPageTitle } from '../utility-helper/page-assertions';
// import { DataTable } from '@cucumber/cucumber';

export const { Given, When, Then } = createBdd(test);

Given('I visit the streamlined asylum admin page', async ({ pages }) => {
  await pages.sendInformationForYourAsylumClaimPage.navigateToUrl();
});


When('I complete the SAA journey pertaining to {string}', async ({ pages }, scenario: string) => {
  await pages.sendInformationForYourAsylumClaimPage.completeSendInformationForYourAsylumClaimPage();
  await pages.sendInformationForYourAsylumClaimPage.runScenario(pages, scenario);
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
  await assertPageAccessibility(pages.basePage.page);
  await assertPageTitle(pages.basePage.page, 'You cannot use this form – Send information for your asylum claim – GOV.UK');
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
      await assertPageTitle(
        pages.basePage.page,
        await pages.aboutThePersonWhoMadeTheClaimPage.expectedPageTitle()
      );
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
  await pages.sendInformationForYourAsylumClaimPage.runClaimIdentification(pages);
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