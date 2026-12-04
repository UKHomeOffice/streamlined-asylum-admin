import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test, type Pages } from '../fixture/fixtures';
import { ConstantsLib as c } from '../utility-helper/constants-lib';
// import { DataTable } from '@cucumber/cucumber';

export const { Given, When, Then } = createBdd(test);

const personalDetailsJourneys: Record<string, string> = {
  't8: update personal details change your name and someone else name': 'Name',
  't9: update personal details change your date of birth': 'Date of Birth',
  't10: update personal details change your nationality': 'Nationality',
  't11: update personal details change your address': 'Address',
  't12: update personal details change your email address': 'Email address',
  't13: update personal details change your phone number': 'Phone number'
};

const combinedPersonalDetailsJourneys: Record<string, string[]> = {
  't14: update all personal details': ['Name', 'Date of Birth', 'Nationality', 'Address', 'Email address', 'Phone number'],
  't15: update name and phone number personal details': ['Name', 'Phone number'],
  't16: update nationality and address personal details': ['Nationality', 'Address']
};

const nameNoChangesJourneys: Record<string, string[]> = {
  't17: update personal details-skip name changes and update nationality': ['Name', 'Nationality']
};

const nationalityNoChangesJourneys: Record<string, boolean> = {
  't18: update personal details-skip nationality changes and update email': true,
  't19: update personal details-cancel no nationality changes': false
};

const addressNoHomeChangeJourneys: Record<string, boolean> = {
  't20: update personal details-change contact address without moving': true,
  't21: update personal details-no address changes': false
};

async function selectRadioOptionAndContinue(pages: Pages, answer: string): Promise<void> {
  await pages.basePage.assertAccessibility();
  await pages.basePage.selectRadioOptionWithText(answer);
  await pages.basePage.clickContinueButton();
}

async function uploadEvidenceAndContinue(pages: Pages): Promise<void> {
  const page = pages.basePage.page;
  await pages.basePage.assertAccessibility();
  await page.locator('input[type=file]').first().setInputFiles(
    pages.basePage.getUploadFilePath(c.EVIDENCE_UPLOAD_FILE)
  );
  await page.locator('#uploaded-documents a').first().waitFor({ state: 'visible' });
  await page.locator("form[name='file-upload-form'] button[class='govuk-button']").click();
}

async function selectPersonalDetailsSections(pages: Pages, sections: string[]): Promise<void> {
  const page = pages.basePage.page;
  await pages.basePage.assertAccessibility();
  for (const section of sections) {
    await page.getByRole('checkbox', { name: section, exact: true }).check();
  }
  await pages.basePage.clickContinueButton();
}

async function completePersonalDetailsNameChangeJourney(pages: Pages): Promise<void> {
  const page = pages.basePage.page;

  await pages.basePage.assertAccessibility();
  await selectRadioOptionAndContinue(pages, c.OPTION_YES);
  await selectRadioOptionAndContinue(pages, 'An error');

  await pages.basePage.assertAccessibility();
  await page.locator('#given-name').fill('New Given');
  await page.locator('#family-name').fill('New Family');
  await pages.basePage.clickContinueButton();
  await uploadEvidenceAndContinue(pages);

  await pages.basePage.assertAccessibility();
  await pages.basePage.clickContinueButton();
  await selectRadioOptionAndContinue(pages, c.OPTION_YES);
  await selectRadioOptionAndContinue(pages, c.OPTION_MY_CHILD);
  await selectRadioOptionAndContinue(pages, 'An error');

  await pages.basePage.assertAccessibility();
  await page.locator('#someone-else-old-given-name').fill('Old Given');
  await page.locator('#someone-else-old-family-name').fill('Old Family');
  await page.locator('#someone-else-new-given-name').fill('Changed Given');
  await page.locator('#someone-else-new-family-name').fill('Changed Family');
  await pages.basePage.clickContinueButton();
  await uploadEvidenceAndContinue(pages);
}

async function completePersonalDetailsJourney(pages: Pages, section: string): Promise<void> {
  const page = pages.basePage.page;

  switch (section) {
    case 'Date of Birth':
      await selectRadioOptionAndContinue(pages, c.OPTION_YES);
      await pages.basePage.assertAccessibility();
      await pages.basePage.enterDateOrDob(c.DOB_1990);
      await pages.basePage.clickContinueButton();
      await uploadEvidenceAndContinue(pages);
      break;
    case 'Nationality': {
      await selectRadioOptionAndContinue(pages, c.OPTION_YES);
      await pages.basePage.assertAccessibility();
      const nationality = page.getByRole('combobox', { name: 'Select a country' });
      await nationality.fill(c.CHILD_NATIONALITY);
      await page.getByRole('option', { name: c.CHILD_NATIONALITY, exact: true }).click();
      await pages.basePage.clickContinueButton();
      await pages.basePage.assertAccessibility();
      await page.locator('#reason-nationality-change').fill('Correcting a previous error');
      await pages.basePage.clickContinueButton();
      await uploadEvidenceAndContinue(pages);
      break;
    }
    case 'Address':
      await selectRadioOptionAndContinue(pages, c.OPTION_YES);
      await pages.basePage.assertAccessibility();
      await page.locator('#home-address-line-1').fill('10 Test Street');
      await page.locator('#home-address-line-2').fill('');
      await page.locator('#home-address-town-or-city').fill('London');
      await page.locator('#home-address-postcode').fill('SW1A 1AA');
      await pages.basePage.enterDateOrDob(c.CHILD_DOB);
      await pages.basePage.selectRadioOptionWithText(c.OPTION_YES);
      await pages.basePage.clickContinueButton();
      break;
    case 'Email address':
      await pages.basePage.assertAccessibility();
      await page.locator('#old-email-address').fill(c.SAS_HOF_EMAIL);
      await page.locator('#new-email-address').fill('updated-saa@example.com');
      await page.locator('#confirm-new-email-address').fill('updated-saa@example.com');
      await pages.basePage.clickContinueButton();
      break;
    case 'Phone number':
      await pages.basePage.selectRadioOptionWithText(c.OPTION_YES);
      await pages.basePage.clickContinueButton();
      await pages.basePage.assertAccessibility();
      await page.locator('#old-phone-number').fill('07123456789');
      await page.locator('#new-phone-number').fill('07123456780');
      await page.locator('#confirm-new-phone-number').fill('07123456780');
      await pages.basePage.clickContinueButton();
      break;
    default:
      throw new Error(`Unsupported personal details section: ${section}`);
  }
}

async function continueToNextPersonalDetailsSection(pages: Pages, section: string): Promise<void> {
  await pages.basePage.clickContinueButton();
  if (section === 'Date of Birth' || section === 'Nationality') {
    await selectRadioOptionAndContinue(pages, c.OPTION_NO);
  }
}

async function completeCombinedPersonalDetailsJourney(pages: Pages, sections: string[]): Promise<void> {
  await selectPersonalDetailsSections(pages, sections);

  for (let index = 0; index < sections.length; index += 1) {
    const section = sections[index];
    if (section === 'Name') {
      await completePersonalDetailsNameChangeJourney(pages);
    } else {
      await completePersonalDetailsJourney(pages, section);
    }

    if (index < sections.length - 1) {
      await continueToNextPersonalDetailsSection(pages, section);
    }
  }
}

async function completeNameNoChangesJourney(pages: Pages, sections: string[]): Promise<void> {
  await selectPersonalDetailsSections(pages, sections);
  await selectRadioOptionAndContinue(pages, c.OPTION_NO);
  await selectRadioOptionAndContinue(pages, c.OPTION_NO);
  await selectRadioOptionAndContinue(pages, 'Yes, continue');
  await completePersonalDetailsJourney(pages, 'Nationality');
}

async function completeNationalityNoChangesJourney(pages: Pages, continueToEmail: boolean): Promise<void> {
  await selectPersonalDetailsSections(pages, ['Nationality', 'Email address']);
  await selectRadioOptionAndContinue(pages, c.OPTION_NO);
  await selectRadioOptionAndContinue(pages, c.OPTION_NO);
  await selectRadioOptionAndContinue(
    pages,
    continueToEmail ? 'Yes, continue' : 'No, cancel and return to make a change'
  );

  if (continueToEmail) {
    await completePersonalDetailsJourney(pages, 'Email address');
  }
}

async function completeAddressNoHomeChangeJourney(pages: Pages, changeContactAddress: boolean): Promise<void> {
  const page = pages.basePage.page;
  await selectPersonalDetailsSections(pages, ['Address']);
  await selectRadioOptionAndContinue(pages, c.OPTION_NO);
  await selectRadioOptionAndContinue(pages, changeContactAddress ? c.OPTION_YES : c.OPTION_NO);

  if (!changeContactAddress) {
    return;
  }

  await pages.basePage.assertAccessibility();
  await page.locator('#reason-contact-address-change').fill('Updating where my letters are sent');
  await pages.basePage.clickContinueButton();

  await pages.basePage.assertAccessibility();
  await page.locator('#contact-address-full-name').fill(c.FULL_NAME);
  await page.locator('#contact-address-line-1').fill(c.ADDRESS_LINE_1);
  await page.locator('#contact-address-town-or-city').fill(c.TOWN_OR_CITY);
  await page.locator('#contact-address-postcode').fill(c.POSTCODE);
  await pages.basePage.clickContinueButton();
}

async function completeClaimIdentification(pages: Pages): Promise<void> {
  await pages.whatYouNeedBeforeYouStartPage.completeWhatYouNeedBeforeYouStartPage();
  const applicationNumber = pages.aboutThePersonWhoMadeTheClaimPage.getGeneratedUniqueApplicationNumber();
  await pages.aboutThePersonWhoMadeTheClaimPage.completeAboutThePersonWhoMadeTheClaimPage(applicationNumber, c.DOB_1990);
  await pages.hasThereBeenADecisionOnTheAsylumClaimPage.completeHasThereBeenADecisionOnTheAsylumClaimPage(c.OPTION_NO);
  await pages.whatIsYourEmailAddressPage.completeWhatIsYourEmailAddressPage(c.SAS_HOF_EMAIL);
  await pages.continueToYourFormPage.completeContinueToYourFormPage();
  await pages.whichFormDoYouNeedToContinuePage.completeWhichFormDoYouNeedToContinuePage(applicationNumber);
  await pages.informationYouHaveGivenUsPage.completeInformationYouHaveGivenUsPage();
  await pages.claimantsNamePage.completeClaimantsNamePage(c.GIVEN_NAME, c.FAMILY_NAME);
  await pages.claimantsMainLanguagePage.completeClaimantsMainLanguagePage(c.OPTION_ENGLISH);
}

Given('I visit the streamlined asylum admin page', async ({ pages }) => {
  await pages.sendInformationForYourAsylumClaimPage.navigateToUrl();
});


When('I complete the SAA journey pertaining to {string}', async ({ pages }, scenario: string) => {
  await pages.sendInformationForYourAsylumClaimPage.completecompleteSendInformationForYourAsylumClaimPage();

  switch (scenario.toLowerCase()) {
    case "t1: evidence submitted":
    case "t5: add a child as a dependant":
    case "t6: remove a child as a dependant":
    case "t8: update personal details change your name and someone else name":
    case "t9: update personal details change your date of birth":
    case "t10: update personal details change your nationality":
    case "t11: update personal details change your address":
    case "t12: update personal details change your email address":
    case "t13: update personal details change your phone number":
    case "t14: update all personal details":
    case "t15: update name and phone number personal details":
    case "t16: update nationality and address personal details":
    case "t17: update personal details-skip name changes and update nationality":
    case "t18: update personal details-skip nationality changes and update email":
    case "t19: update personal details-cancel no nationality changes":
    case "t20: update personal details-change contact address without moving":
    case "t21: update personal details-no address changes": {
      const isAddChild = scenario.toLowerCase() === "t5: add a child as a dependant";
      const isRemoveChild = scenario.toLowerCase() === "t6: remove a child as a dependant";
      const personalDetailsSection = personalDetailsJourneys[scenario.toLowerCase()];
      const combinedPersonalDetailsSections = combinedPersonalDetailsJourneys[scenario.toLowerCase()];
      const nameNoChangesSections = nameNoChangesJourneys[scenario.toLowerCase()];
      const nationalityNoChangesJourney = nationalityNoChangesJourneys[scenario.toLowerCase()];
      const addressNoHomeChangeJourney = addressNoHomeChangeJourneys[scenario.toLowerCase()];
      await pages.whatYouNeedBeforeYouStartPage.completeWhatYouNeedBeforeYouStartPage();
      const applicationNumber = pages.aboutThePersonWhoMadeTheClaimPage.getGeneratedUniqueApplicationNumber();
      await pages.aboutThePersonWhoMadeTheClaimPage.completeAboutThePersonWhoMadeTheClaimPage(applicationNumber, c.DOB_1990);
      await pages.hasThereBeenADecisionOnTheAsylumClaimPage.completeHasThereBeenADecisionOnTheAsylumClaimPage(c.OPTION_NO);
      await pages.whatIsYourEmailAddressPage.completeWhatIsYourEmailAddressPage(c.SAS_HOF_EMAIL);
      await pages.continueToYourFormPage.completeContinueToYourFormPage();
      await pages.whichFormDoYouNeedToContinuePage.completeWhichFormDoYouNeedToContinuePage(applicationNumber);
      await pages.informationYouHaveGivenUsPage.completeInformationYouHaveGivenUsPage();
      await pages.claimantsNamePage.completeClaimantsNamePage(c.GIVEN_NAME, c.FAMILY_NAME);
      await pages.claimantsMainLanguagePage.completeClaimantsMainLanguagePage(c.OPTION_ENGLISH);
      await pages.areYouCompletingTheFormForYouOrSomeoneElsePage.completeAreYouCompletingTheFormForYouOrSomeoneElsePage(c.OPTION_FOR_ME);
      await pages.whoAreYouPage.completeWhoAreYouPage(c.OPTION_I_AM_THE_PERSON);
      await pages.doYouNeedToUpdatePersonalDetailsPage.completeDoYouNeedToUpdatePersonalDetailsPage(
        personalDetailsSection || combinedPersonalDetailsSections || nameNoChangesSections ||
          nationalityNoChangesJourney !== undefined || addressNoHomeChangeJourney !== undefined
          ? c.OPTION_YES
          : c.OPTION_NO
      );
      if (personalDetailsSection) {
        await selectPersonalDetailsSections(pages, [personalDetailsSection]);
        if (personalDetailsSection === 'Name') {
          await completePersonalDetailsNameChangeJourney(pages);
        } else {
          await completePersonalDetailsJourney(pages, personalDetailsSection);
        }
        break;
      }
      if (combinedPersonalDetailsSections) {
        await completeCombinedPersonalDetailsJourney(pages, combinedPersonalDetailsSections);
        break;
      }
      if (nameNoChangesSections) {
        await completeNameNoChangesJourney(pages, nameNoChangesSections);
        break;
      }
      if (nationalityNoChangesJourney !== undefined) {
        await completeNationalityNoChangesJourney(pages, nationalityNoChangesJourney);
        break;
      }
      if (addressNoHomeChangeJourney !== undefined) {
        await completeAddressNoHomeChangeJourney(pages, addressNoHomeChangeJourney);
        break;
      }
      await pages.doYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage.completeDoYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage(
        isAddChild || isRemoveChild ? c.OPTION_YES : c.OPTION_NO
      );
      if (isAddChild || isRemoveChild) {
        await pages.addRemoveChildPartnerPage.completeAddRemoveChildPartnerPage(
          isRemoveChild ? c.OPTION_REMOVE_CHILD_OR_PARTNER : c.OPTION_ADD_CHILD_OR_PARTNER
        );
        if (isRemoveChild) {
          await pages.reasonForRemovingChildPartnerPage.completeReasonForRemovingChildPartnerPage(c.REASON_FOR_REMOVING_CHILD);
        }
        await pages.relationshipToChildPartnerPage.completeRelationshipToChildPartnerPage(c.OPTION_MY_CHILD);
        await pages.theirNamePage.completeChildPartnerNamePage(c.GIVEN_NAME, c.FAMILY_NAME);
        await pages.theirDateOfBirthPage.completeChildPartnerDateOfBirthPage(c.CHILD_DOB);
        await pages.theirCountryOfNationalityPage.completeChildPartnerNationalityPage(c.CHILD_NATIONALITY);
        await pages.evidenceChildPartnerPage.completeEvidenceChildPartnerPage(c.EVIDENCE_UPLOAD_FILE);
        await pages.checkYourAnswersAddChildPartnerPage.assertChildPartnerAnswers(
          c.OPTION_MY_CHILD, c.GIVEN_NAME, c.FAMILY_NAME, c.CHILD_DOB_DISPLAY, c.CHILD_NATIONALITY, c.EVIDENCE_UPLOAD_FILE
        );
        if (isRemoveChild) {
          await pages.checkYourAnswersAddChildPartnerPage.assertChildPartnerRemoval(c.REASON_FOR_REMOVING_CHILD);
        }
        break;
      }
      await pages.doYouNeedToSendEvidenceToHelpYourClaimPage.completeDoYouNeedToSendEvidenceToHelpYourClaimPage(c.OPTION_YES);
      await pages.prepareYourEvidencePage.completePrepareYourEvidencePage();
      await pages.uploadEvidenceToHelpYourClaimPage.completeUploadEvidenceToHelpYourClaimPage(c.EVIDENCE_UPLOAD_FILE);
      await pages.violentOrUpsettingImagesPage.completeViolentOrUpsettingImagesPage(c.OPTION_NO);
      break;
    }
    case "t22: authentication and identification - immigration adviser":
    case "t23: authentication and identification - someone else": {
      const isHelping = scenario.toLowerCase() === "t23: authentication and identification - someone else";
      const page = pages.basePage.page;
      await completeClaimIdentification(pages);
      await pages.areYouCompletingTheFormForYouOrSomeoneElsePage.completeAreYouCompletingTheFormForYouOrSomeoneElsePage('Someone else');
      await expect(page).toHaveURL(/\/relationship-to-claimant\/?(?:\?.*)?$/);
      await selectRadioOptionAndContinue(pages, isHelping ? 'Someone helping them' : 'Immigration adviser');
      if (isHelping) {
        await expect(page).toHaveURL(/\/how-you-are-helping\/?(?:\?.*)?$/);
        await selectRadioOptionAndContinue(pages, 'Family member or friend');
      }
      await expect(page).toHaveURL(/\/helper-details\/?(?:\?.*)?$/);
      await pages.basePage.assertAccessibility();
      await page.locator('#helper-given-name').fill(c.GIVEN_NAME);
      await page.locator('#helper-family-name').fill(c.FAMILY_NAME);
      await page.locator('#helper-organisation').fill(isHelping ? 'Family' : 'Test organisation');
      await page.locator('#helper-email-address').fill(c.SAS_HOF_EMAIL);
      await pages.basePage.clickContinueButton();
      await expect(page).toHaveURL(/\/completing-for-someone-else\/?(?:\?.*)?$/);
      await pages.basePage.assertAccessibility();
      await pages.basePage.clickContinueButton();
      await expect(page).toHaveURL(/\/personal-details\/?(?:\?.*)?$/);
      await pages.basePage.assertAccessibility();
      break;
    }
    case "t2: no evidence required":
    case c.SCENARIO_T3_NO_EVIDENCE_OR_OTHER_REQUEST:
    case "t4: no other request":
    case "t7: report a death": {
      const isReportDeath = scenario.toLowerCase() === "t7: report a death";
      await pages.whatYouNeedBeforeYouStartPage.completeWhatYouNeedBeforeYouStartPage();
      const applicationNumber = pages.aboutThePersonWhoMadeTheClaimPage.getGeneratedUniqueApplicationNumber();
      await pages.aboutThePersonWhoMadeTheClaimPage.completeAboutThePersonWhoMadeTheClaimPage(applicationNumber, c.DOB_1990);
      await pages.hasThereBeenADecisionOnTheAsylumClaimPage.completeHasThereBeenADecisionOnTheAsylumClaimPage(c.OPTION_NO);
      await pages.whatIsYourEmailAddressPage.completeWhatIsYourEmailAddressPage(c.SAS_HOF_EMAIL);
      await pages.continueToYourFormPage.completeContinueToYourFormPage();
      await pages.whichFormDoYouNeedToContinuePage.completeWhichFormDoYouNeedToContinuePage(applicationNumber);
      await pages.informationYouHaveGivenUsPage.completeInformationYouHaveGivenUsPage();
      await pages.claimantsNamePage.completeClaimantsNamePage(c.GIVEN_NAME, c.FAMILY_NAME);
      await pages.claimantsMainLanguagePage.completeClaimantsMainLanguagePage(c.OPTION_ENGLISH);
      await pages.areYouCompletingTheFormForYouOrSomeoneElsePage.completeAreYouCompletingTheFormForYouOrSomeoneElsePage(c.OPTION_FOR_ME);
      await pages.whoAreYouPage.completeWhoAreYouPage(c.OPTION_I_AM_THE_PERSON);
      await pages.doYouNeedToUpdatePersonalDetailsPage.completeDoYouNeedToUpdatePersonalDetailsPage(c.OPTION_NO);
      await pages.doYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage.completeDoYouNeedToAddOrRemoveAChildOrPartnerAsADependantPage(c.OPTION_NO);
      await pages.doYouNeedToSendEvidenceToHelpYourClaimPage.completeDoYouNeedToSendEvidenceToHelpYourClaimPage(c.OPTION_NO); // different scenario
      if (isReportDeath) {
        await pages.doYouNeedToTellUsSomeoneOnYourClaimHasDiedPage.completeDoYouNeedToTellUsSomeoneOnYourClaimHasDiedPage(c.OPTION_YES);
        await pages.tellUsAboutThePersonWhoHasDiedPage.completeTellUsAboutThePersonWhoHasDiedPage();
        await pages.didTheyMakeTheClaimPage.completeDidTheyMakeTheClaimPage(c.OPTION_YES);
        await pages.theirNamePage.completePersonWhoDiedNamePage(c.GIVEN_NAME, c.FAMILY_NAME);
        await pages.theirDateOfBirthPage.completePersonWhoDiedDateOfBirthPage(c.DOB_1990);
        await pages.theirCountryOfNationalityPage.completePersonWhoDiedNationalityPage(c.CHILD_NATIONALITY);
        await pages.uploadTheDeathCertificatePage.completeUploadTheDeathCertificatePage(c.EVIDENCE_UPLOAD_FILE);
        await pages.checkYourAnswersDeathPage.assertDeathAnswers(
          c.OPTION_YES, c.GIVEN_NAME, c.FAMILY_NAME, c.DOB_1990_DISPLAY, c.CHILD_NATIONALITY, c.EVIDENCE_UPLOAD_FILE
        );
        break;
      }
      await pages.doYouNeedToTellUsSomeoneOnYourClaimHasDiedPage.completeDoYouNeedToTellUsSomeoneOnYourClaimHasDiedPage(c.OPTION_NO);
      await pages.doYouNeedToDoSomethingElsePage.completeDoYouNeedToDoSomethingElsePage(
        scenario.toLowerCase() === c.SCENARIO_T3_NO_EVIDENCE_OR_OTHER_REQUEST ? c.OPTION_YES : c.OPTION_NO
      );
      break;
    }
    default:
      throw new Error(`Invalid scenario: ${scenario}`);
  }
});

Then('I should be on {string} page', async ({ pages }, expectedPageHeaderText: string) => {
  const actualPageHeaderTextLocator = pages.basePage.headerText;
  await expect(actualPageHeaderTextLocator).toHaveText(expectedPageHeaderText);
});

Then('the contact us by email page should pass accessibility and title checks', async ({ pages }) => {
  await pages.contactUsByEmailPage.assertAccessibilityAndPageTitleForContactUsByEmailPage();
});

When('I answer {string} to the decision on the asylum claim', async ({ pages }, answer: string) => {
  await pages.hasThereBeenADecisionOnTheAsylumClaimPage.completeHasThereBeenADecisionOnTheAsylumClaimPage(answer);
});

Then('the cannot use form page should pass accessibility and title checks', async ({ pages }) => {
  await expect(pages.basePage.page).toHaveURL(/\/cannot-use-form\/?(?:\?.*)?$/);
  await pages.basePage.assertAccessibility();
  await pages.basePage.assertPageTitle(pages.basePage.page, 'You cannot use this form – Send information for your asylum claim – GOV.UK');
});

Then('I should see the text {string}', async ({ pages }, text: string) => {
  await expect(pages.basePage.page.getByText(text, { exact: true })).toBeVisible();
});




// ****************************************** Validations ******************************************


When('I choose to navigate to {string} page', async ({ pages }, pageName: string) => {
  await pages.sendInformationForYourAsylumClaimPage.completecompleteSendInformationForYourAsylumClaimPage();

  switch (pageName.toLowerCase()) {
    case "about the person who made the claim": {
      await pages.whatYouNeedBeforeYouStartPage.completeWhatYouNeedBeforeYouStartPage();
      await pages.aboutThePersonWhoMadeTheClaimPage.assertPageTitle(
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
  await pages.sendInformationForYourAsylumClaimPage.completecompleteSendInformationForYourAsylumClaimPage();
  await completeClaimIdentification(pages);
});

When('I choose {string} for the person completing the form', async ({ pages }, answer: string) => {
  await pages.areYouCompletingTheFormForYouOrSomeoneElsePage.completeAreYouCompletingTheFormForYouOrSomeoneElsePage(answer);
});

When('I choose {string} as my relationship to the claimant', async ({ pages }, answer: string) => {
  await selectRadioOptionAndContinue(pages, answer);
});

When('I choose {string} as how I am helping', async ({ pages }, answer: string) => {
  await selectRadioOptionAndContinue(pages, answer);
});

When('I submit helper details with {string} values', async ({ pages }, values: string) => {
  const page = pages.basePage.page;
  let givenName = c.GIVEN_NAME;
  let familyName = c.FAMILY_NAME;
  let organisation = 'Family';
  let email = c.SAS_HOF_EMAIL;

  switch (values) {
    case 'numbers':
      givenName = '123';
      familyName = '456';
      break;
    case 'URLs':
      givenName = 'https://example.com';
      familyName = 'https://example.com';
      organisation = 'https://example.com';
      break;
    case 'too long':
      givenName = 'a'.repeat(256);
      familyName = 'b'.repeat(256);
      organisation = 'c'.repeat(256);
      break;
    case 'invalid email':
      email = 'invalid email';
      break;
    case 'valid':
      break;
    default:
      throw new Error(`Invalid helper details values: ${values}`);
  }

  await page.locator('#helper-given-name').fill(givenName);
  await page.locator('#helper-family-name').fill(familyName);
  await page.locator('#helper-organisation').fill(organisation);
  await page.locator('#helper-email-address').fill(email);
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
  await selectRadioOptionAndContinue(pages, c.OPTION_YES);
});

When('I select the {string} personal details section', async ({ pages }, section: string) => {
  await selectPersonalDetailsSections(pages, [section]);
});

When('I complete the {string} page with {string} and {string}', async ({ pages }, pageName: string, givenName: string, familyName: string) => {
  switch (pageName.toLowerCase()) {
    case "claimant's name":
      await pages.claimantsNamePage.completeClaimantsNamePage(givenName, familyName);
      break;
    case "their name":
      await pages.theirNamePage.completeChildPartnerNamePage(givenName, familyName);
      break;
    case "person who died's name":
      await pages.theirNamePage.completePersonWhoDiedNamePage(givenName, familyName);
      break;
    default:
      throw new Error(`Invalid scenario: ${pageName}`);
  }
});

When('I submit claimant names exceeding 255 characters', async ({ pages }) => {
  await pages.claimantsNamePage.completeClaimantsNamePage('a'.repeat(256), 'b'.repeat(256));
});

When('I submit claimant application number {string} and date of birth {string}', async ({ pages }, applicationNumber: string, dateOfBirth: string) => {
  await pages.aboutThePersonWhoMadeTheClaimPage.completeAboutThePersonWhoMadeTheClaimPage(applicationNumber, dateOfBirth);
});

When('I submit {string} as my email address', async ({ pages }, emailAddress: string) => {
  await pages.whatIsYourEmailAddressPage.completeWhatIsYourEmailAddressPage(emailAddress);
});

When('I submit my email address without entering it', async ({ pages }) => {
  await pages.whatIsYourEmailAddressPage.completeWhatIsYourEmailAddressPage('');
});

When('I submit day {string} as their date of birth', async ({ pages }, day: string) => {
  await pages.theirDateOfBirthPage.submitDayOnlyForChildPartnerDateOfBirthPage(day);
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
  await pages.basePage.assertLinkDisplayed(linkText, expectedUrl);
});