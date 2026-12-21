import { expect, Locator, Page } from '@playwright/test';
import { BaseShopPage } from './BaseShopPage';
import { parsePrice } from '../../utils/testData';

export interface ProductCardInfo {
  name: string;
  price: number;
}

export class ProductsPage extends BaseShopPage {
  readonly allProductsHeading: Locator;
  readonly searchedProductsHeading: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;
  // "Added!" modal shown after Add to cart
  readonly cartModal: Locator;
  readonly continueShoppingButton: Locator;
  readonly viewCartLink: Locator;

  constructor(page: Page) {
    super(page, '/products');
    this.allProductsHeading = page.getByRole('heading', { name: 'All Products' });
    this.searchedProductsHeading = page.getByRole('heading', { name: 'Searched Products' });
    this.searchInput = page.getByPlaceholder('Search Product');
    // Icon-only button without an accessible name, so the id is the clearest locator
    this.searchButton = page.locator('#submit_search');
    this.productCards = page.locator('.features_items .product-image-wrapper');
    this.productNames = this.productCards.locator('.productinfo p');

    this.cartModal = page.locator('#cartModal');
    this.continueShoppingButton = this.cartModal.getByRole('button', { name: 'Continue Shopping' });
    this.viewCartLink = this.cartModal.getByRole('link', { name: 'View Cart' });
  }

  /**
   * The product grid is rendered on the server (the UI never calls /api/productsList),
   * so we wait for the /products document response itself, registered before navigating.
   */
  async goto() {
    const productsResponse = this.page.waitForResponse(
      (response) => response.url().endsWith('/products') && response.status() === 200,
    );
    await this.page.goto(this.path);
    await productsResponse;
    await expect(this.productCards.first()).toBeVisible();
  }

  async assertOnPage() {
    await super.assertOnPage();
    await expect(this.allProductsHeading).toBeVisible();
  }

  productCard(index: number): Locator {
    return this.productCards.nth(index);
  }

  async getProductInfo(index: number): Promise<ProductCardInfo> {
    const card = this.productCard(index).locator('.productinfo');
    const name = (await card.locator('p').textContent())?.trim() ?? '';
    const price = parsePrice((await card.locator('h2').textContent()) ?? '');
    return { name, price };
  }

  /** Hover reveals the overlay; its Add to cart link is the one we click. */
  async hoverAndAddToCart(index: number) {
    const card = this.productCard(index);
    await card.hover();
    const overlayAddButton = card.locator('.product-overlay').getByText('Add to cart');
    await expect(overlayAddButton).toBeVisible();
    await overlayAddButton.click();
    await expect(this.cartModal).toBeVisible();
  }

  async continueShopping() {
    await this.continueShoppingButton.click();
    await expect(this.cartModal).toBeHidden();
  }

  async viewCart() {
    await this.viewCartLink.click();
    await this.page.waitForURL('**/view_cart');
  }

  async openProductDetails(index: number) {
    await this.productCard(index).getByRole('link', { name: 'View Product' }).click();
    await this.page.waitForURL('**/product_details/**');
  }

  async search(keyword: string) {
    await this.searchInput.fill(keyword);
    await this.searchButton.click();
    // Compare the decoded query value, so keywords with spaces ("blue top" -> blue+top) also match
    await this.page.waitForURL((url) => url.pathname === '/products' && url.searchParams.get('search') === keyword);
  }

  /**
   * The site's search matches the product name OR its category
   * (e.g. "Sleeves Top and Short" is found for "dress" because its category is Dress).
   * Product cards don't show the category, so the caller passes a name -> category map
   * (taken from the products API). Returns the names that matched only by category.
   */
  async assertSearchResultsMatch(keyword: string, categoryByName: Record<string, string>): Promise<string[]> {
    await expect(this.searchedProductsHeading).toBeVisible();
    await expect(this.productCards.first()).toBeVisible();

    const names = (await this.productNames.allTextContents()).map((name) => name.trim());
    expect(names.length, 'at least one product should be found').toBeGreaterThan(0);

    const matchedByCategoryOnly: string[] = [];
    for (const name of names) {
      if (name.toLowerCase().includes(keyword.toLowerCase())) continue;

      const category = categoryByName[name] ?? '';
      expect(category.toLowerCase(), `"${name}" matches "${keyword}" by neither name nor category`).toContain(
        keyword.toLowerCase(),
      );
      matchedByCategoryOnly.push(name);
    }
    return matchedByCategoryOnly;
  }
}
