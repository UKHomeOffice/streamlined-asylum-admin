import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base-page';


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
}
