import { type Page } from '@playwright/test';
import { BasePage } from './base-page';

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

  async completePhoneNumberOptIn(answer: string): Promise<void> {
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
}