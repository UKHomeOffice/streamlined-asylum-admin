import { expect, Page, Locator } from '@playwright/test';
import { BasePage } from './base-page';
import type { Pages } from '../fixture/fixtures';
import { ConstantsLib as c } from '../utility-helper/constants-lib';
import * as saaAssertions from '../utility-helper/saa-assertions';
import { assertPageAccessibility } from '../utility-helper/page-assertions';

export class SendInformationForYourAsylumClaimPage extends BasePage {
  readonly startNowButton: Locator;
  readonly acceptCookieButton: Locator;
  readonly hideThisMessageButton: Locator;

  constructor(page: Page) {
    super(page);
    this.startNowButton = page.getByRole('button', { name: 'Start now', exact: true });
    this.acceptCookieButton = page.locator('#accept-cookies-button');
    this.hideThisMessageButton = page.locator('#hide-accept-cookie-banner');
  }

  async expectedPageTitle(): Promise<string> {
    const title = await this.page.title();

    return title.startsWith('Error')
      ? "Error: Send information for your asylum claim – Send information for your asylum claim – GOV.UK"
      : "Send information for your asylum claim – Send information for your asylum claim – GOV.UK";
  }

  async navigateToUrl() {
    await this.page.goto('/');
  }

  async completeSendInformationForYourAsylumClaimPage() {

    if (await this.acceptCookieButton.isVisible()) {
      await this.click(this.acceptCookieButton);
    }

    if (await this.hideThisMessageButton.isVisible()) {
      await this.click(this.hideThisMessageButton);
    }

    await this.click(this.startNowButton);
  }

  async runClaimIdentification(pages: Pages): Promise<string> {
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
    return applicationNumber;
  }

  async runSubmissionFlow1(pages: Pages): Promise<void> {
    const page = pages.basePage.page;
    const applicationNumber = await pages.sendInformationForYourAsylumClaimPage.runClaimIdentification(pages);
    await pages.areYouCompletingTheFormForYouOrSomeoneElsePage
      .completeAreYouCompletingTheFormForYouOrSomeoneElsePage(c.OPTION_FOR_ME);
    await pages.whoAreYouPage.completeWhoAreYouPage(c.OPTION_I_AM_THE_PERSON);
    await pages.doYouNeedToUpdatePersonalDetailsPage.completeDoYouNeedToUpdatePersonalDetailsPage(c.OPTION_YES);
    await pages.personalDetailsPage.runCombinedJourney(pages, ['Name', 'Date of Birth', 'Email address']);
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

  async runThirdPartyIdentification(pages: Pages, isHelping: boolean): Promise<string> {
    const page = pages.basePage.page;
    const applicationNumber = await pages.sendInformationForYourAsylumClaimPage.runClaimIdentification(pages);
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
    await assertPageAccessibility(pages.basePage.page);
    await pages.helperDetailsPage.fillDetails({
      givenName: c.GIVEN_NAME,
      familyName: c.FAMILY_NAME,
      organisation: isHelping ? c.FAMILY_ORGANISATION : c.HELPER_ORGANISATION,
      email: c.SAS_HOF_EMAIL
    });
    await pages.basePage.clickContinueButton();
    await expect(page).toHaveURL(/\/completing-for-someone-else\/?(?:\?.*)?$/);
    await assertPageAccessibility(pages.basePage.page);
    await pages.basePage.clickContinueButton();
    await expect(page).toHaveURL(/\/personal-details\/?(?:\?.*)?$/);
    await assertPageAccessibility(pages.basePage.page);
    return applicationNumber;
  }

  async runThirdPartySubmission(pages: Pages, isHelping: boolean): Promise<void> {
    const applicationNumber = await pages.sendInformationForYourAsylumClaimPage
      .runThirdPartyIdentification(pages, isHelping);
    const sections = isHelping
      ? c.COMBINED_PERSONAL_DETAILS_JOURNEYS[c.SCENARIOS.UPDATE_ALL_PERSONAL_DETAILS]
      : ['Nationality'];
    await pages.doYouNeedToUpdatePersonalDetailsPage.completeDoYouNeedToUpdatePersonalDetailsPage(c.OPTION_YES);
    await pages.personalDetailsPage.runCombinedJourney(pages, sections);
    await pages.personalDetailsPage.continueToNextSection(pages, sections[sections.length - 1]);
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

  async runScenario(pages: Pages, scenario: string): Promise<void> {
    const scenarioName = scenario.toLowerCase();
    if (scenarioName === c.SCENARIOS.SUBMISSION_FLOW_1) {
      await pages.sendInformationForYourAsylumClaimPage.runSubmissionFlow1(pages);
      return;
    }
    if (scenarioName === c.SCENARIOS.SUBMISSION_FLOW_2 || scenarioName === c.SCENARIOS.SUBMISSION_FLOW_3) {
      await pages.sendInformationForYourAsylumClaimPage.runThirdPartySubmission(
        pages,
        scenarioName === c.SCENARIOS.SUBMISSION_FLOW_3
      );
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
          await pages.personalDetailsPage.completeSectionSelection([section]);
          if (section === 'Name') {
            await pages.personalDetailsPage.runNameChangeJourney(pages);
          } else {
            await pages.personalDetailsPage.runSectionJourney(pages, section);
          }
          break;
        }
        if (combinedSections) {
          await pages.personalDetailsPage.runCombinedJourney(pages, combinedSections);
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
        await pages.sendInformationForYourAsylumClaimPage.runThirdPartyIdentification(
          pages,
          scenarioName === c.SCENARIOS.SOMEONE_ELSE_HELPING
        );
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
      await pages.checkYourAnswersFinalPage.runPersonalDetailsSubmission(pages, scenarioName, submissionSections);
    }
    const claimSubmissionSection: Record<string, 'Evidence' | 'Add dependant' | 'Remove dependant' | 'Death'> = {
      [c.SCENARIOS.EVIDENCE_SUBMITTED]: 'Evidence',
      [c.SCENARIOS.ADD_DEPENDANT]: 'Add dependant',
      [c.SCENARIOS.REMOVE_DEPENDANT]: 'Remove dependant',
      [c.SCENARIOS.REPORT_DEATH]: 'Death'
    };
    const claimSection = claimSubmissionSection[scenarioName];
    if (claimSection) {
      await pages.checkYourAnswersFinalPage.runClaimInformationSubmission(pages, claimSection);
    }
  }

}
