import { test as base, expect, Page } from '@playwright/test';
import { generateUser, ShopUser } from '../utils/testData';
import { ShopApiClient } from '../utils/shopApiClient';
import { ShopHomePage } from '../pages/automationExercise/ShopHomePage';
import { SignupLoginPage } from '../pages/automationExercise/SignupLoginPage';
import { AccountCreationPage } from '../pages/automationExercise/AccountCreationPage';

/**
 * automationexercise.com loads Google ads and a cookie-consent dialog.
 * The consent overlay intercepts clicks/hover and ads can open full-page
 * "vignettes", so we block those third-party requests for every test.
 */
const AD_HOSTS =
  /googlesyndication|doubleclick|fundingchoicesmessages|googletagmanager|adservice|google-analytics|googleads/;

type ShopFixtures = {
  shopApi: ShopApiClient;
  shopUser: ShopUser;
  authenticatedShopPage: Page;
  deleteAccountAfterTest: (user: ShopUser) => void;
};

export const test = base.extend<ShopFixtures>({
  page: async ({ page }, use) => {
    await page.route(AD_HOSTS, (route) => route.abort());
    await use(page);
  },

  shopApi: async ({ request }, use) => {
    await use(new ShopApiClient(request));
  },

  // A fresh user per test, registered by the authenticatedShopPage fixture
  shopUser: async ({}, use) => {
    await use(generateUser());
  },

  authenticatedShopPage: [
    async ({ page, shopUser, shopApi }, use) => {
      // Setup: register the user through the UI (full signup form)
      const homePage = new ShopHomePage(page);
      const signupLoginPage = new SignupLoginPage(page);
      const accountCreationPage = new AccountCreationPage(page);

      await homePage.goto();
      await homePage.openSignupLogin();
      await signupLoginPage.signup(shopUser.name, shopUser.email);
      await accountCreationPage.fillAccountForm(shopUser);
      await accountCreationPage.submit();
      await accountCreationPage.continueAfterCreation();
      await homePage.assertLoggedInAs(shopUser.name);

      await use(page);

      // Teardown: runs after every test that used this fixture, like a test.afterEach hook
      await shopApi.deleteAccount(shopUser.email, shopUser.password);
    },
    { timeout: 60_000 },
  ],

  // For tests that register a user themselves (TC-SHOP-001): the test hands the user over
  // and the account is deleted after the test, even when the test fails halfway
  deleteAccountAfterTest: async ({ shopApi }, use) => {
    const usersToDelete: ShopUser[] = [];
    await use((user) => usersToDelete.push(user));

    for (const user of usersToDelete) {
      // The test may have failed before the account was created, so a missing account is fine here
      await shopApi.deleteAccountIfExists(user.email, user.password);
    }
  },
});

export { expect };
