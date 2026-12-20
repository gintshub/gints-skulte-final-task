import { expect, Locator, Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';
import { CardDetails } from '../../utils/testData';

export class PaymentPage extends BaseShopPage {
  readonly paymentForm: Locator;
  readonly nameOnCardInput: Locator;
  readonly cardNumberInput: Locator;
  readonly cvcInput: Locator;
  readonly expiryMonthInput: Locator;
  readonly expiryYearInput: Locator;
  readonly payAndConfirmButton: Locator;

  constructor(page: Page) {
    super(page, '/payment');
    this.paymentForm = page.locator('#payment-form');
    this.nameOnCardInput = page.locator('[data-qa="name-on-card"]');
    this.cardNumberInput = page.locator('[data-qa="card-number"]');
    this.cvcInput = page.locator('[data-qa="cvc"]');
    this.expiryMonthInput = page.locator('[data-qa="expiry-month"]');
    this.expiryYearInput = page.locator('[data-qa="expiry-year"]');
    this.payAndConfirmButton = page.getByRole('button', { name: 'Pay and Confirm Order' });
  }

  async assertOnPage() {
    await super.assertOnPage();
    // the <form> element itself has zero height (floated children), so check its fields instead
    await expect(this.nameOnCardInput).toBeVisible();
    await expect(this.payAndConfirmButton).toBeVisible();
  }

  async fillCardDetails(card: CardDetails) {
    await this.nameOnCardInput.fill(card.nameOnCard);
    await this.cardNumberInput.fill(card.cardNumber);
    await this.cvcInput.fill(card.cvc);
    await this.expiryMonthInput.fill(card.expiryMonth);
    await this.expiryYearInput.fill(card.expiryYear);
  }

  async payAndConfirm() {
    await this.payAndConfirmButton.click();
    await this.page.waitForURL('**/payment_done/**');
  }
}
