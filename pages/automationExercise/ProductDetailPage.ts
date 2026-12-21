import { expect, Locator, Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';
import { ProductCardInfo } from './ProductsPage';

export class ProductDetailPage extends BaseShopPage {
  readonly productInformation: Locator;
  readonly productName: Locator;
  readonly category: Locator;
  readonly price: Locator;
  readonly quantityInput: Locator;
  readonly addToCartButton: Locator;
  readonly availability: Locator;
  readonly condition: Locator;
  readonly brand: Locator;

  constructor(page: Page) {
    super(page, '/product_details/');
    this.productInformation = page.locator('.product-information');
    this.productName = this.productInformation.getByRole('heading', { level: 2 });
    this.category = this.productInformation.locator('p').filter({ hasText: 'Category:' });
    this.price = this.productInformation.locator('span > span');
    this.quantityInput = this.productInformation.locator('#quantity');
    this.addToCartButton = this.productInformation.getByRole('button', { name: 'Add to cart' });
    this.availability = this.productInformation.locator('p').filter({ hasText: 'Availability:' });
    this.condition = this.productInformation.locator('p').filter({ hasText: 'Condition:' });
    this.brand = this.productInformation.locator('p').filter({ hasText: 'Brand:' });
  }

  async assertOnPage() {
    await expect(this.page).toHaveURL(/\/product_details\/\d+$/);
    await expect(this.productInformation).toBeVisible();
  }

  /** Checks a "Label: value" line has a non-empty value after the label. */
  private async assertLabelHasValue(field: Locator, label: string) {
    await expect(field).toBeVisible();
    await expect(field).toHaveText(new RegExp(`${label}:\\s*\\S+`));
  }

  async assertProductInfoComplete() {
    await expect(this.productName).toBeVisible();
    await expect(this.productName).not.toHaveText('');

    await this.assertLabelHasValue(this.category, 'Category');
    await expect(this.price).toHaveText(/Rs\.\s*\d+/);
    await this.assertLabelHasValue(this.availability, 'Availability');
    await this.assertLabelHasValue(this.condition, 'Condition');
    await this.assertLabelHasValue(this.brand, 'Brand');

    await expect(this.addToCartButton).toBeVisible();
  }

  /** The detail page describes the product that was clicked in the list. */
  async assertShowsProduct(product: ProductCardInfo) {
    await expect(this.productName).toHaveText(product.name);
    await expect(this.price).toHaveText(`Rs. ${product.price}`);
  }
}
