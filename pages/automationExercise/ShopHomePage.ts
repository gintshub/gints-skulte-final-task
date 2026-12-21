import { expect, Locator, Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';

export class ShopHomePage extends BaseShopPage {
  readonly sliderCarousel: Locator;
  readonly subscriptionHeading: Locator;
  readonly subscriptionEmailInput: Locator;
  readonly subscribeButton: Locator;
  readonly subscriptionSuccessAlert: Locator;

  constructor(page: Page) {
    super(page, '/');
    this.sliderCarousel = page.locator('#slider-carousel');
    this.subscriptionHeading = page.getByRole('heading', { name: 'Subscription' });
    this.subscriptionEmailInput = page.getByPlaceholder('Your email address');
    // Icon-only button without an accessible name, so the id is the clearest locator
    this.subscribeButton = page.locator('#subscribe');
    this.subscriptionSuccessAlert = page.locator('#success-subscribe');
  }

  async assertOnPage() {
    await expect(this.page).toHaveURL('/');
    await expect(this.sliderCarousel).toBeVisible();
  }

  async scrollToSubscription() {
    await this.subscriptionHeading.scrollIntoViewIfNeeded();
    await expect(this.subscriptionHeading).toBeVisible();
  }

  async subscribe(email: string) {
    await this.subscriptionEmailInput.fill(email);
    await this.subscribeButton.click();
  }

  async assertSubscribed() {
    await expect(this.subscriptionSuccessAlert).toBeVisible();
    await expect(this.subscriptionSuccessAlert).toHaveText('You have been successfully subscribed!');
  }

  async assertSubscriptionInputCleared() {
    await expect(this.subscriptionEmailInput).toHaveValue('');
  }
}
