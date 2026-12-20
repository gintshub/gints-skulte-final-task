import { expect, Locator, Page } from '@playwright/test';

/**
 * Shared parts of every automationexercise.com page:
 * the top navigation bar and the "Logged in as <name>" label.
 */
export class BaseShopPage {
  readonly page: Page;
  readonly path: string;
  readonly navbar: Locator;
  readonly homeLink: Locator;
  readonly productsLink: Locator;
  readonly cartLink: Locator;
  readonly signupLoginLink: Locator;
  readonly logoutLink: Locator;
  readonly loggedInAs: Locator;

  constructor(page: Page, path: string) {
    this.page = page;
    this.path = path;
    this.navbar = page.locator('.shop-menu');
    this.homeLink = this.navbar.getByRole('link', { name: 'Home' });
    this.productsLink = this.navbar.getByRole('link', { name: 'Products' });
    this.cartLink = this.navbar.getByRole('link', { name: 'Cart' });
    this.signupLoginLink = this.navbar.getByRole('link', { name: 'Signup / Login' });
    this.logoutLink = this.navbar.getByRole('link', { name: 'Logout' });
    this.loggedInAs = this.navbar.locator('li').filter({ hasText: 'Logged in as' });
  }

  async goto() {
    await this.page.goto(this.path);
  }

  async openProducts() {
    await this.productsLink.click();
    await this.page.waitForURL('**/products');
  }

  async openSignupLogin() {
    await this.signupLoginLink.click();
    await this.page.waitForURL('**/login');
  }

  async assertOnPage() {
    await expect(this.page).toHaveURL(new RegExp(`${this.path}$`));
  }

  async assertLoggedInAs(username: string) {
    await expect(this.loggedInAs).toHaveText(`Logged in as ${username}`);
  }
}
