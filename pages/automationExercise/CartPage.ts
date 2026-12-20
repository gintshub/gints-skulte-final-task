import { expect, Locator, Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';
import { ProductCardInfo } from './ProductsPage';
import { parsePrice } from '../../utils/testData';

export class CartPage extends BaseShopPage {
  readonly cartTable: Locator;
  readonly cartRows: Locator;
  readonly proceedToCheckoutButton: Locator;
  readonly emptyCartMessage: Locator;

  constructor(page: Page) {
    super(page, '/view_cart');
    this.cartTable = page.locator('#cart_info_table');
    this.cartRows = this.cartTable.locator('tbody tr');
    this.proceedToCheckoutButton = page.getByText('Proceed To Checkout');
    this.emptyCartMessage = page.locator('#empty_cart');
  }

  async assertOnPage() {
    await super.assertOnPage();
    await expect(this.page.locator('.breadcrumb')).toContainText('Shopping Cart');
  }

  rowByName(productName: string): Locator {
    return this.cartRows.filter({ has: this.page.getByRole('link', { name: productName, exact: true }) });
  }

  async proceedToCheckout() {
    await this.proceedToCheckoutButton.click();
    await this.page.waitForURL('**/checkout');
  }

  async deleteProduct(productName: string) {
    const rowsBefore = await this.cartRows.count();
    await this.rowByName(productName).locator('.cart_quantity_delete').click();
    // the row is removed by JavaScript after an AJAX call, so poll until the count drops
    await expect
      .poll(() => this.cartRows.count(), { message: 'cart row was never removed' })
      .toBe(rowsBefore - 1);
  }

  async assertRowCount(count: number) {
    await expect(this.cartRows).toHaveCount(count);
  }

  async assertProductRow(product: ProductCardInfo, quantity: number) {
    const row = this.rowByName(product.name);
    await expect(row).toHaveCount(1);
    await expect(row.locator('.cart_price')).toHaveText(`Rs. ${product.price}`);
    await expect(row.locator('.cart_quantity')).toHaveText(String(quantity));
    await expect(row.locator('.cart_total_price')).toHaveText(`Rs. ${product.price * quantity}`);
  }

  async assertProductNotInCart(productName: string) {
    await expect(this.rowByName(productName)).toHaveCount(0);
  }

  /** The cart page has no grand total, so we add up the line totals. */
  async getCartTotal(): Promise<number> {
    const lineTotals = await this.cartTable.locator('.cart_total_price').allTextContents();
    return lineTotals.reduce((sum, text) => sum + parsePrice(text), 0);
  }

  async assertCartEmpty() {
    await expect(this.emptyCartMessage).toBeVisible();
    await expect(this.emptyCartMessage).toContainText('Cart is empty!');
  }
}
