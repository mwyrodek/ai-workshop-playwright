import { test as base, expect } from '@playwright/test';
import { PlaywrightHomePage } from '../pages/playwright-home.page';

type Fixtures = {
  playwrightHomePage: PlaywrightHomePage;
};

export const test = base.extend<Fixtures>({
  playwrightHomePage: async ({ page }, use) => {
    const homePage = new PlaywrightHomePage(page);
    await homePage.goto();
    await use(homePage);
  },
});

export { expect };
