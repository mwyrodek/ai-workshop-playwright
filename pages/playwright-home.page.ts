import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class PlaywrightHomePage extends BasePage {
  readonly getStartedLink: Locator;
  readonly heroHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.getStartedLink = page.getByRole('link', { name: 'Get started' });
    this.heroHeading = page.getByRole('heading', { name: /reliable end-to-end testing/i });
  }

  async goto() {
    await this.page.goto('https://playwright.dev');
  }

  async clickGetStarted() {
    await this.getStartedLink.first().click();
    await expect(this.page).toHaveURL(/.*intro/);
  }
}
