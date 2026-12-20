import { expect, Locator, Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';
import { ShopUser } from '../../utils/testData';

export class CheckoutPage extends BaseShopPage {
  readonly deliveryAddress: Locator;
  readonly deliveryName: Locator;
  readonly deliveryAddressLines: Locator;
  readonly deliveryCityStateZip: Locator;
  readonly deliveryCountry: Locator;
  readonly deliveryPhone: Locator;
  readonly orderCommentInput: Locator;
  readonly placeOrderButton: Locator;

  constructor(page: Page) {
    super(page, '/checkout');
    this.deliveryAddress = page.locator('#address_delivery');
    this.deliveryName = this.deliveryAddress.locator('.address_firstname');
    this.deliveryAddressLines = this.deliveryAddress.locator('.address_address1');
    this.deliveryCityStateZip = this.deliveryAddress.locator('.address_city');
    this.deliveryCountry = this.deliveryAddress.locator('.address_country_name');
    this.deliveryPhone = this.deliveryAddress.locator('.address_phone');
    this.orderCommentInput = page.locator('textarea[name="message"]');
    this.placeOrderButton = page.getByRole('link', { name: 'Place Order' });
  }

  async assertOnPage() {
    await super.assertOnPage();
    await expect(this.deliveryAddress).toBeVisible();
  }

  async assertDeliveryAddress(user: ShopUser) {
    await expect(this.deliveryName).toHaveText(`${user.title}. ${user.firstName} ${user.lastName}`);
    // company, address 1 and address 2 share the same class on this site
    await expect(this.deliveryAddressLines).toHaveText([user.company, user.address1, user.address2]);
    await expect(this.deliveryCityStateZip).toHaveText(new RegExp(`${user.city}\\s+${user.state}\\s+${user.zipcode}`));
    await expect(this.deliveryCountry).toHaveText(user.country);
    await expect(this.deliveryPhone).toHaveText(user.mobileNumber);
  }

  async addOrderComment(comment: string) {
    await this.orderCommentInput.fill(comment);
  }

  async placeOrder() {
    await this.placeOrderButton.click();
    await this.page.waitForURL('**/payment');
  }
}
