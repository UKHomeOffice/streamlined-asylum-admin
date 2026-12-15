import { expect } from '@playwright/test';
import type { BasePage } from '../pages/base-page';
import type { CheckYourAnswersAddChildPartnerPage } from '../pages/saa-check-your-answers-add-child-partner-page';
import type { CheckYourAnswersDeathPage } from '../pages/saa-check-your-answers-death-page';
import type { CheckYourAnswersFinalPage } from '../pages/saa-check-your-answers-final-page';
import type { ContactUsByEmailPage } from '../pages/saa-contact-us-by-email-page';
import type { SubmittedPage } from '../pages/saa-submitted-page';

export async function assertChildPartnerAnswers(
  pageObject: CheckYourAnswersAddChildPartnerPage,
  relationship: string,
  givenName: string,
  familyName: string,
  dateOfBirth: string,
  nationality: string,
  uploadFile: string
): Promise<void> {
  await expect(pageObject.page).toHaveURL(/\/check-your-answers-add-child-partner(?:[/?#]|$)/);
  for (const answer of [relationship, givenName, familyName, dateOfBirth, nationality, uploadFile]) {
    await expect(pageObject.summary).toContainText(answer);
  }
}

export async function assertChildPartnerRemoval(
  pageObject: CheckYourAnswersAddChildPartnerPage,
  reason: string
): Promise<void> {
  await expect(pageObject.removalSectionTitle).toHaveText(/^Remove a child or partner as a dependant/);
  await expect(pageObject.removalReasonValue).toHaveText(reason);
}

export async function assertDeathAnswers(
  pageObject: CheckYourAnswersDeathPage,
  claimantAnswer: string,
  givenName: string,
  familyName: string,
  dateOfBirth: string,
  nationality: string,
  certificate: string
): Promise<void> {
  await expect(pageObject.page).toHaveURL(/\/check-your-answers-death(?:[/?#]|$)/);
  await pageObject.assertPageTitle(await pageObject.expectedPageTitle());
  await expect(pageObject.claimantAnswerValue).toHaveText(claimantAnswer);
  for (const answer of [givenName, familyName, dateOfBirth, nationality, certificate]) {
    await expect(pageObject.summary).toContainText(answer);
  }
}

export async function assertFinalAnswers(pageObject: CheckYourAnswersFinalPage, answers: string[]): Promise<void> {
  await expect(pageObject.page).toHaveURL(/\/confirm\/?(?:\?.*)?$/);
  await pageObject.assertPageTitle(await pageObject.expectedPageTitle());
  await expect(pageObject.headerText).toHaveText('Check your answers');
  for (const answer of answers) {
    await expect(pageObject.summary).toContainText(answer);
  }
}

export async function assertFinalSectionAnswers(
  pageObject: CheckYourAnswersFinalPage,
  sectionHeading: string,
  answers: Record<string, string>
): Promise<void> {
  const section = pageObject.getSummarySectionLocator(sectionHeading);
  await expect(section).toBeVisible();
  for (const [label, answer] of Object.entries(answers)) {
    await expect(pageObject.getSummarySectionAnswerLocator(sectionHeading, label)).toHaveText(answer);
  }
}

export async function assertClaimIdentifiers(
  pageObject: CheckYourAnswersFinalPage,
  applicationNumber: string,
  dateOfBirth: string
): Promise<void> {
  await expect(pageObject.applicationNumberValue).toHaveText(applicationNumber);
  await expect(pageObject.dateOfBirthValue).toHaveText(dateOfBirth);
}

export async function assertFieldAnswers(
  pageObject: CheckYourAnswersFinalPage,
  answers: Record<string, string>
): Promise<void> {
  await expect(pageObject.page).toHaveURL(/\/confirm\/?(?:\?.*)?$/);
  for (const [field, answer] of Object.entries(answers)) {
    await expect(pageObject.getFieldAnswerLocator(field)).toHaveText(answer);
  }
}

export async function assertLabelAnswer(
  pageObject: CheckYourAnswersFinalPage,
  label: string,
  answer: string
): Promise<void> {
  await expect(pageObject.getLabelAnswerLocator(label)).toHaveText(answer);
}

export async function assertFieldsAbsent(pageObject: CheckYourAnswersFinalPage, fields: string[]): Promise<void> {
  for (const field of fields) {
    await expect(pageObject.getFieldChangeLinkLocator(field)).toHaveCount(0);
  }
}

export async function assertSubmissionConfirmation(pageObject: SubmittedPage): Promise<void> {
  await expect(pageObject.page).toHaveURL(/\/submitted\/?(?:\?.*)?$/);
  await expect(pageObject.headerText).toHaveText('Your information has been submitted');
  await expect(pageObject.referenceNumber).toBeVisible();
  await expect(pageObject.referenceNumber).not.toBeEmpty();
}

export async function assertContactUsByEmailPage(pageObject: ContactUsByEmailPage): Promise<void> {
  await pageObject.assertPageAccessibility();
  await pageObject.assertPageTitle(await pageObject.expectedPageTitle());
}

export async function assertLinkDisplayed(pageObject: BasePage, text: string, url: string): Promise<void> {
  const link = pageObject.getLinkLocator(text);
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href', url);
}