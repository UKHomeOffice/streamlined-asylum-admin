import { type Page } from '@playwright/test';
import { BasePage } from './base-page';
import type { Pages } from '../fixture/fixtures';
import { ConstantsLib as c } from '../utility-helper/constants-lib';

export class PersonalDetailsPage extends BasePage {
  private readonly givenNameInput;
  private readonly familyNameInput;
  private readonly someoneElseOldGivenNameInput;
  private readonly someoneElseOldFamilyNameInput;
  private readonly someoneElseNewGivenNameInput;
  private readonly someoneElseNewFamilyNameInput;
  private readonly nationalityInput;
  private readonly nationalityChangeReasonInput;
  private readonly homeAddressLine1Input;
  private readonly homeAddressLine2Input;
  private readonly homeAddressTownInput;
  private readonly homeAddressPostcodeInput;
  private readonly oldEmailAddressInput;
  private readonly newEmailAddressInput;
  private readonly confirmEmailAddressInput;
  private readonly oldPhoneNumberInput;
  private readonly newPhoneNumberInput;
  private readonly confirmPhoneNumberInput;
  private readonly contactAddressReasonInput;
  private readonly contactAddressFullNameInput;
  private readonly contactAddressLine1Input;
  private readonly contactAddressTownInput;
  private readonly contactAddressPostcodeInput;

  constructor(page: Page) {
    super(page);
    this.givenNameInput = page.locator('#given-name');
    this.familyNameInput = page.locator('#family-name');
    this.someoneElseOldGivenNameInput = page.locator('#someone-else-old-given-name');
    this.someoneElseOldFamilyNameInput = page.locator('#someone-else-old-family-name');
    this.someoneElseNewGivenNameInput = page.locator('#someone-else-new-given-name');
    this.someoneElseNewFamilyNameInput = page.locator('#someone-else-new-family-name');
    this.nationalityInput = page.getByRole('combobox', { name: 'Select a country' });
    this.nationalityChangeReasonInput = page.locator('#reason-nationality-change');
    this.homeAddressLine1Input = page.locator('#home-address-line-1');
    this.homeAddressLine2Input = page.locator('#home-address-line-2');
    this.homeAddressTownInput = page.locator('#home-address-town-or-city');
    this.homeAddressPostcodeInput = page.locator('#home-address-postcode');
    this.oldEmailAddressInput = page.locator('#old-email-address');
    this.newEmailAddressInput = page.locator('#new-email-address');
    this.confirmEmailAddressInput = page.locator('#confirm-new-email-address');
    this.oldPhoneNumberInput = page.locator('#old-phone-number');
    this.newPhoneNumberInput = page.locator('#new-phone-number');
    this.confirmPhoneNumberInput = page.locator('#confirm-new-phone-number');
    this.contactAddressReasonInput = page.locator('#reason-contact-address-change');
    this.contactAddressFullNameInput = page.locator('#contact-address-full-name');
    this.contactAddressLine1Input = page.locator('#contact-address-line-1');
    this.contactAddressTownInput = page.locator('#contact-address-town-or-city');
    this.contactAddressPostcodeInput = page.locator('#contact-address-postcode');
  }

  async completeSectionSelection(sections: string[]): Promise<void> {
    for (const section of sections) {
      await this.page.getByRole('checkbox', { name: section, exact: true }).check();
    }
    await this.clickContinueButton();
  }

  async completeNameChange(givenName: string, familyName: string): Promise<void> {
    await this.givenNameInput.fill(givenName);
    await this.familyNameInput.fill(familyName);
    await this.clickContinueButton();
  }

  async completeSomeoneElseNameChange(
    oldGivenName: string,
    oldFamilyName: string,
    newGivenName: string,
    newFamilyName: string
  ): Promise<void> {
    await this.someoneElseOldGivenNameInput.fill(oldGivenName);
    await this.someoneElseOldFamilyNameInput.fill(oldFamilyName);
    await this.someoneElseNewGivenNameInput.fill(newGivenName);
    await this.someoneElseNewFamilyNameInput.fill(newFamilyName);
    await this.clickContinueButton();
  }

  async completeNationalitySelection(nationality: string): Promise<void> {
    await this.nationalityInput.fill(nationality);
    await this.page.getByRole('option', { name: nationality, exact: true }).click();
    await this.clickContinueButton();
  }

  async completeNationalityChangeReason(reason: string): Promise<void> {
    await this.nationalityChangeReasonInput.fill(reason);
    await this.clickContinueButton();
  }

  async completeHomeAddressChange(
    line1: string,
    line2: string,
    town: string,
    postcode: string,
    moveDate: string,
    sendToAddress: string
  ): Promise<void> {
    await this.homeAddressLine1Input.fill(line1);
    await this.homeAddressLine2Input.fill(line2);
    await this.homeAddressTownInput.fill(town);
    await this.homeAddressPostcodeInput.fill(postcode);
    await this.enterDateOrDob(moveDate);
    await this.selectRadioOptionWithText(sendToAddress);
    await this.clickContinueButton();
  }

  async completeEmailAddressChange(oldEmail: string, newEmail: string): Promise<void> {
    await this.oldEmailAddressInput.fill(oldEmail);
    await this.newEmailAddressInput.fill(newEmail);
    await this.confirmEmailAddressInput.fill(newEmail);
    await this.clickContinueButton();
  }

  async answerPhoneNumberOptIn(answer: string): Promise<void> {
    await this.selectRadioOptionWithText(answer);
    await this.clickContinueButton();
  }

  async completePhoneNumberChange(oldPhoneNumber: string, newPhoneNumber: string): Promise<void> {
    await this.oldPhoneNumberInput.fill(oldPhoneNumber);
    await this.newPhoneNumberInput.fill(newPhoneNumber);
    await this.confirmPhoneNumberInput.fill(newPhoneNumber);
    await this.clickContinueButton();
  }

  async completeContactAddressReason(reason: string): Promise<void> {
    await this.contactAddressReasonInput.fill(reason);
    await this.clickContinueButton();
  }

  async completeContactAddress(fullName: string, line1: string, town: string, postcode: string): Promise<void> {
    await this.contactAddressFullNameInput.fill(fullName);
    await this.contactAddressLine1Input.fill(line1);
    await this.contactAddressTownInput.fill(town);
    await this.contactAddressPostcodeInput.fill(postcode);
    await this.clickContinueButton();
  }


  async selectPersonalDetailsSections(pages: Pages, sections: string[]): Promise<void> {
    await pages.personalDetailsPage.completeSectionSelection(sections);
  }

  async runNameChangeJourney(pages: Pages): Promise<void> {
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

  async runPersonalDetailsSection(pages: Pages, section: string): Promise<void> {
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

  async continueToNextPersonalDetailsSection(pages: Pages, section: string): Promise<void> {
    await pages.basePage.clickContinueButton();
    if (section === 'Date of Birth' || section === 'Nationality') {
      await pages.basePage.selectRadioOptionAndContinue(c.OPTION_NO);
    }
  }

  async runCombinedPersonalDetailsJourney(pages: Pages, sections: string[]): Promise<void> {
    await this.selectPersonalDetailsSections(pages, sections);
    for (let index = 0; index < sections.length; index += 1) {
      const section = sections[index];
      if (section === 'Name') {
        await this.runNameChangeJourney(pages);
      } else {
        await this.runPersonalDetailsSection(pages, section);
      }
      if (index < sections.length - 1) {
        await this.continueToNextPersonalDetailsSection(pages, section);
      }
    }
  }

  async runNameNoChangesJourney(pages: Pages, sections: string[]): Promise<void> {
    await this.selectPersonalDetailsSections(pages, sections);
    await pages.basePage.selectRadioOptionAndContinue(c.OPTION_NO);
    await pages.basePage.selectRadioOptionAndContinue(c.OPTION_NO);
    await pages.basePage.selectRadioOptionAndContinue(c.OPTION_YES_CONTINUE);
    await this.runPersonalDetailsSection(pages, 'Nationality');
  }

  async runNationalityNoChangesJourney(pages: Pages, continueToEmail: boolean): Promise<void> {
    await this.selectPersonalDetailsSections(pages, ['Nationality', 'Email address']);
    await pages.basePage.selectRadioOptionAndContinue(c.OPTION_NO);
    await pages.basePage.selectRadioOptionAndContinue(c.OPTION_NO);
    await pages.basePage.selectRadioOptionAndContinue(
      continueToEmail ? c.OPTION_YES_CONTINUE : c.OPTION_NO_CANCEL_AND_RETURN
    );
    if (continueToEmail) {
      await this.runPersonalDetailsSection(pages, 'Email address');
    }
  }

  async runAddressNoHomeChangeJourney(pages: Pages, changeContactAddress: boolean): Promise<void> {
    await this.selectPersonalDetailsSections(pages, ['Address']);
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
}