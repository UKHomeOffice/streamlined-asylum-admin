import { Page, Locator } from '@playwright/test';
import { BasePage } from './base-page';
import type { Pages } from '../fixture/fixtures';
import { ConstantsLib as c } from '../utility-helper/constants-lib';
import * as saaAssertions from '../utility-helper/saa-assertions';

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

  async runScenario(pages: Pages, scenario: string): Promise<void> {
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
  }
}
