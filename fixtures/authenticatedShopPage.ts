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
const AD_HOSTS = /googlesyndication|doubleclick|fundingchoicesmessages|googletagmanager|adservice|google-analytics|googleads/;

type ShopFixtures = {
  shopApi: ShopApiClient;
  shopUser: ShopUser;
  authenticatedShopPage: Page;
};

export const test = base.extend<ShopFixtures>({
  page: async ({ page }, use) => {
    await page.route(AD_HOSTS, (route) => route.abort());
    await use(page);
  },

  shopApi: async ({ request }, use) => {
    await use(new ShopApiClient(request));
  },

  // a fresh user per test - registered by the authenticatedShopPage fixture
  shopUser: async ({}, use) => {
    await use(generateUser());
  },

  authenticatedShopPage: [
    async ({ page, shopUser, shopApi }, use) => {
      // ── SETUP: register the user through the UI (full signup form)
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

      await use(page); // ← test body runs here

      // ── TEARDOWN: runs after each test that used this fixture (like test.afterEach)
      await shopApi.deleteAccount(shopUser.email, shopUser.password);
    },
    { timeout: 60_000 },
  ],
});

export { expect };
