import { expect, Page, Locator } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import path from 'path';
import { randomInt } from 'node:crypto';

export class BasePage {
    readonly page: Page;

    // Common locators
    readonly headerText: Locator;
    readonly continueButton: Locator;
    readonly thereIsAProblemText: Locator;
    readonly errorSummaryList: Locator;
    readonly uploadFileInput: Locator;
    readonly uploadedDocumentLink: Locator;
    readonly fileUploadContinueButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.headerText = page.locator('h1');
        this.continueButton = page.locator("input[value='Continue']");
        this.thereIsAProblemText = page.locator('#error-summary-title');
        this.errorSummaryList = page.locator("[class='govuk-list govuk-error-summary__list']");
        this.uploadFileInput = page.locator('input[type="file"]').first();
        this.uploadedDocumentLink = page.locator('#uploaded-documents a').first();
        this.fileUploadContinueButton = page.locator("form[name='file-upload-form']")
            .getByRole('button', { name: 'Continue', exact: true });
    }

    // Generic click
    async click(locator: Locator) {
        await locator.click();
    }

    // Generic type
    async type(locator: Locator, text: string) {
        await locator.fill(text);
        await this.page.keyboard.press('Tab');
    }

    async clickContinueButton() {
        await this.click(this.continueButton);
    }

    async assertPageTitle(title: string): Promise<void> {
        await expect(this.page).toHaveTitle(title);
    }

    async assertPageAccessibility(): Promise<void> {
        await expect(this.page.getByRole('heading', { level: 1 })).toBeVisible();
        const results = await new AxeBuilder({ page: this.page })
            .setLegacyMode()
            .withTags(['wcag2a', 'wcag2aa'])
            .analyze();

        expect.soft(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
    }

    async selectRadioOptionAndContinue(optionText: string): Promise<void> {
        await this.assertPageAccessibility();
        await this.selectRadioOptionWithText(optionText);
        await this.clickContinueButton();
    }

    async uploadFileAndContinue(fileName: string): Promise<void> {
        await this.uploadFileInput.setInputFiles(this.getUploadFilePath(fileName));
        await this.uploadedDocumentLink.waitFor({ state: 'visible' });
        await this.fileUploadContinueButton.click();
    }

    async uploadEvidenceAndContinue(fileName: string): Promise<void> {
        await this.assertPageAccessibility();
        await this.uploadFileAndContinue(fileName);
    }

    async selectCheckboxOptionWithText(optionText: string) {
        if (!optionText || optionText.trim() === '') {
            throw new Error('Checkbox option text value cannot be null or blank.');
        }
        await this.page.getByRole('checkbox', { name: optionText }).check();
    }

    async selectRadioOptionWithText(optionText: string) {
        if (!optionText || optionText.trim() === '') {
            throw new Error('Radio option text value cannot be null or blank.');
        }
        await this.page.getByRole('radio', { name: optionText }).check();
    }

    randomUniqueApplicationNumber(): string {
        return Array.from({ length: 4 }, () => String(randomInt(10000)).padStart(4, '0')).join('-');
    }

    randomDateOfBirth(): string {
        const millisecondsPerDay = 24 * 60 * 60 * 1000;
        const today = new Date();
        const firstDay = Date.UTC(1900, 0, 2) / millisecondsPerDay;
        const todayDay = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / millisecondsPerDay;
        const date = new Date(randomInt(firstDay, todayDay) * millisecondsPerDay);
        const day = String(date.getUTCDate()).padStart(2, '0');
        const month = String(date.getUTCMonth() + 1).padStart(2, '0');

        return `${day}/${month}/${date.getUTCFullYear()}`;
    }

    convertTextToDate(dateValue: string | null): string | null {
        if (dateValue == null) return null;

        const date = dateValue.trim().toLowerCase();
        if (!date) return dateValue;

        const now = new Date();

        const formatDate = (d: Date): string => {
            const day = String(d.getDate()).padStart(2, '0');
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const year = d.getFullYear();
            return `${day}/${month}/${year}`;
        };

        const addDays = (d: Date, days: number) => {
            const newDate = new Date(d);
            newDate.setDate(newDate.getDate() + days);
            return newDate;
        };

        const addYears = (d: Date, years: number) => {
            const newDate = new Date(d);
            newDate.setFullYear(newDate.getFullYear() + years);
            return newDate;
        };

        const dateMappings: Record<string, () => Date> = {
            "yesterday's date": () => addDays(now, -1),
            "today's date": () => now,
            "tomorrow's date": () => addDays(now, 1),
            "less than 3 years ago": () => addDays(addYears(now, -3), 1),
            "less than 16 years ago": () => addDays(addYears(now, -16), 1),
            "less than 18 years ago": () => addDays(addYears(now, -18), 1),
            "19 years ago": () => addYears(now, -19),
            "more than 1 year in the future": () => addDays(addYears(now, 1), 1),
            "more than 100 years in the future": () => addDays(addYears(now, 100), 1),
            "more than 1 year ago": () => addDays(addYears(now, -1), -1),
            "more than 3 years ago": () => addDays(addYears(now, -3), -1),
            "more than 50 years ago": () => addDays(addYears(now, -50), -1),
            "more than 100 years ago": () => addDays(addYears(now, -100), -1),
            "more than 120 years ago": () => addDays(addYears(now, -120), -1),
            "more than 126 years ago": () => addDays(addYears(now, -126), -1),
        };

        const dateFn = dateMappings[date];

        return dateFn ? formatDate(dateFn()) : dateValue;
    }

    async enterDateOrDob(inputDate: string | null) {
        if (!inputDate?.trim()) return;

        const dayLocator: Locator = this.page.getByLabel('Day');
        const monthLocator: Locator = this.page.getByLabel('Month');
        const yearLocator: Locator = this.page.getByLabel('Year');

        const formattedDate = this.convertTextToDate(inputDate);

        if (!formattedDate) return;

        const dateParts = formattedDate.split('/');

        if (dateParts.length !== 3) {
            throw new Error('Invalid date format. Expected format: dd/mm/yyyy');
        }

        const [dayVal, monthVal, yearVal] = dateParts;

        await this.type(dayLocator, dayVal);
        await this.type(monthLocator, monthVal);
        await this.type(yearLocator, yearVal);
    }

    getUploadFilePath(fileName: string): string {
        return path.resolve(process.cwd(), 'e2e-tests', 'test-data', fileName);
    }

    async linkTextIsDisplayed(page: Page, linkText: string): Promise<boolean> {
        return await page.getByRole('link', { name: linkText }).isVisible();
    }

    getLinkLocator(text: string): Locator {
        return this.page.getByRole('link', { name: text, exact: true });
    }

    async getUrlForLinkText(page: Page, linkText: string): Promise<string | null> {
        return await page.getByRole('link', { name: linkText }).getAttribute('href');
    }

    async getThereIsAProblemTextErrorText(): Promise<string | null> {
        return await this.thereIsAProblemText.textContent();
    }

    async getErrorSummaryListText(): Promise<string | null> {
        return await this.errorSummaryList.textContent();
    }

    getTextLocator(text: string): Locator {
        return this.page.getByText(text, { exact: true });
    }

}
