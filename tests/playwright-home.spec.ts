import { test, expect } from '../fixtures';

test('homepage has correct title', async ({ playwrightHomePage }) => {
  await expect(playwrightHomePage.page).toHaveTitle(/Playwright/);
});

test('get started link navigates to intro', async ({ playwrightHomePage }) => {
  await playwrightHomePage.clickGetStarted();
  await expect(playwrightHomePage.page).toHaveURL(/.*intro/);
});
