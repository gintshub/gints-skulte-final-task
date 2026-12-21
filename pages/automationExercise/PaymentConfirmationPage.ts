import { expect, Locator, Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';

export class PaymentConfirmationPage extends BaseShopPage {
  readonly orderPlacedHeading: Locator;
  readonly confirmationText: Locator;
  readonly downloadInvoiceLink: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page, '/payment_done/');
    this.orderPlacedHeading = page.locator('[data-qa="order-placed"]');
    this.confirmationText = page.getByText('Congratulations! Your order has been confirmed!');
    this.downloadInvoiceLink = page.getByRole('link', { name: 'Download Invoice' });
    this.continueButton = page.locator('[data-qa="continue-button"]');
  }

  async assertOnPage() {
    await expect(this.page).toHaveURL(/\/payment_done\/\d+/);
  }

  /** The id is the number at the end of /payment_done/<id>. */
  getOrderIdFromUrl(): string {
    const match = this.page.url().match(/\/payment_done\/(\d+)/);
    if (!match) {
      throw new Error(`No order id in the confirmation URL: ${this.page.url()}`);
    }
    return match[1];
  }

  async assertOrderPlaced() {
    await this.assertOnPage();
    await expect(this.orderPlacedHeading).toHaveText('Order Placed!');
    await expect(this.confirmationText).toBeVisible();
  }

  /**
   * The page does not print an order number as text. The only place the id
   * shows up on the page is the "Download Invoice" link, so we check that.
   */
  async assertOrderIdVisible() {
    const orderId = this.getOrderIdFromUrl();
    expect(orderId, 'order id in the URL').not.toBe('');
    await expect(this.downloadInvoiceLink).toBeVisible();
    await expect(this.downloadInvoiceLink).toHaveAttribute('href', `/download_invoice/${orderId}`);
  }
}
