import { epic, feature, story, severity, Severity } from 'allure-js-commons';
import { test, expect } from '../fixtures/authenticatedShopPage';
import { generateCard, generateUser, ShopUser } from '../utils/testData';
import { ShopHomePage } from '../pages/automationExercise/ShopHomePage';
import { SignupLoginPage } from '../pages/automationExercise/SignupLoginPage';
import { AccountCreationPage } from '../pages/automationExercise/AccountCreationPage';
import { ProductsPage } from '../pages/automationExercise/ProductsPage';
import { ProductDetailPage } from '../pages/automationExercise/ProductDetailPage';
import { CartPage } from '../pages/automationExercise/CartPage';
import { CheckoutPage } from '../pages/automationExercise/CheckoutPage';
import { PaymentPage } from '../pages/automationExercise/PaymentPage';
import { PaymentConfirmationPage } from '../pages/automationExercise/PaymentConfirmationPage';

test.describe('Shopping - checkout', () => {
  let registeredUser: ShopUser | undefined;

  // TC-SHOP-001 registers its own user through the UI, so we clean it up here
  test.afterEach(async ({ shopApi }) => {
    if (registeredUser) {
      await shopApi.deleteAccount(registeredUser.email, registeredUser.password);
      registeredUser = undefined;
    }
  });

  test('TC-SHOP-001 Happy path: full shopping flow (register -> browse -> checkout) @smoke @e2e', async ({
    page,
    shopApi,
  }) => {
    await epic('Shopping');
    await feature('Checkout');
    await story('Full E2E flow');
    await severity(Severity.CRITICAL);

    const user = generateUser();
    const card = generateCard(user);
    const homePage = new ShopHomePage(page);
    const signupLoginPage = new SignupLoginPage(page);
    const accountCreationPage = new AccountCreationPage(page);
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);
    const paymentPage = new PaymentPage(page);
    const confirmationPage = new PaymentConfirmationPage(page);

    await test.step('Open home page and go to Signup / Login', async () => {
      await homePage.goto();
      await homePage.assertOnPage();
      await homePage.openSignupLogin();
      await signupLoginPage.assertOnPage();
    });

    await test.step('Sign up and fill in the account form', async () => {
      await signupLoginPage.signup(user.name, user.email);
      registeredUser = user;
      await accountCreationPage.assertOnPage();
      await accountCreationPage.assertPrefilled(user);
      await accountCreationPage.fillAccountForm(user);
      await accountCreationPage.submit();
    });

    await test.step('Account is created and user is logged in', async () => {
      await accountCreationPage.assertAccountCreated();
      await accountCreationPage.continueAfterCreation();
      await homePage.assertLoggedInAs(user.name);
      // double-check on the backend that the new credentials really work
      expect(await shopApi.verifyLogin(user.email, user.password)).toBe(true);
    });

    await test.step('Add the first product to the cart', async () => {
      await homePage.openProducts();
      await productsPage.assertOnPage();
      await productsPage.hoverAndAddToCart(0);
      await productsPage.viewCart();
    });

    await test.step('Checkout shows the registered delivery address', async () => {
      await cartPage.assertOnPage();
      await cartPage.proceedToCheckout();
      await checkoutPage.assertOnPage();
      await checkoutPage.assertDeliveryAddress(user);
      await checkoutPage.addOrderComment('Automated test order - please ignore');
      await checkoutPage.placeOrder();
    });

    await test.step('Pay and confirm the order', async () => {
      await paymentPage.assertOnPage();
      await paymentPage.fillCardDetails(card);
      await paymentPage.payAndConfirm();
    });

    await test.step('Order confirmation is shown', async () => {
      await confirmationPage.assertOrderPlaced();
      await confirmationPage.assertOrderIdVisible();
    });
  });
});

test.describe('Shopping - products', () => {
  test('TC-SHOP-002 Search: keyword search returns only matching products @regression', async ({
    page,
    shopApi,
  }) => {
    await epic('Shopping');
    await feature('Product Search');
    await story('Keyword search');
    await severity(Severity.NORMAL);

    const productsPage = new ProductsPage(page);
    const keyword = 'dress';

    // product cards don't show the category, so look it up via the API
    const allProducts = (await shopApi.getProducts()).products ?? [];
    const categoryByName: Record<string, string> = {};
    for (const product of allProducts) {
      categoryByName[product.name] = product.category.category;
    }

    await productsPage.goto();
    await productsPage.assertOnPage();
    await productsPage.search(keyword);
    const categoryOnlyMatches = await productsPage.assertSearchResultsMatch(keyword, categoryByName);

    if (categoryOnlyMatches.length > 0) {
      test.info().annotations.push({
        type: 'known behaviour',
        description: `Matched "${keyword}" by category, not by name: ${categoryOnlyMatches.join(', ')}`,
      });
    }
  });

  test('TC-SHOP-005 Product detail: product information page shows correct data @regression', async ({ page }) => {
    await epic('Shopping');
    await feature('Product Detail');
    await story('View product info');
    await severity(Severity.MINOR);

    const productsPage = new ProductsPage(page);
    const productDetailPage = new ProductDetailPage(page);

    await productsPage.goto();
    const product = await productsPage.getProductInfo(0);
    await productsPage.openProductDetails(0);

    await productDetailPage.assertOnPage();
    await productDetailPage.assertProductInfoComplete();
    // the detail page should describe the product we clicked on
    await expect(productDetailPage.productName).toHaveText(product.name);
    await expect(productDetailPage.price).toHaveText(`Rs. ${product.price}`);
  });
});

test.describe('Shopping - cart', () => {
  test('TC-SHOP-003 Cart: adding multiple products updates the item count @regression', async ({ page }) => {
    await epic('Shopping');
    await feature('Cart');
    await story('Add multiple products');
    await severity(Severity.NORMAL);

    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);

    await productsPage.goto();
    const firstProduct = await productsPage.getProductInfo(0);
    const secondProduct = await productsPage.getProductInfo(1);

    await test.step('Add two different products', async () => {
      await productsPage.hoverAndAddToCart(0);
      await productsPage.continueShopping();
      await productsPage.hoverAndAddToCart(1);
      await productsPage.viewCart();
    });

    await test.step('Cart contains both products with correct data', async () => {
      await cartPage.assertOnPage();
      await cartPage.assertRowCount(2);
      await cartPage.assertProductRow(firstProduct, 1);
      await cartPage.assertProductRow(secondProduct, 1);
      expect(await cartPage.getCartTotal()).toBe(firstProduct.price + secondProduct.price);
    });
  });

  test('TC-SHOP-004 Cart: removing a product updates the cart @regression', async ({ page }) => {
    await epic('Shopping');
    await feature('Cart');
    await story('Remove product');
    await severity(Severity.NORMAL);

    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);

    // Precondition: one product in the cart (seeded through the UI - the API has no add-to-cart endpoint)
    await productsPage.goto();
    const product = await productsPage.getProductInfo(0);
    await productsPage.hoverAndAddToCart(0);
    await productsPage.continueShopping();

    await cartPage.goto();
    await cartPage.assertRowCount(1);

    await cartPage.deleteProduct(product.name);

    await cartPage.assertProductNotInCart(product.name);
    await cartPage.assertCartEmpty();
    await cartPage.assertOnPage(); // did not navigate away
  });
});

test.describe('Products API', () => {
  test('TC-SHOP-006 API: GET /api/productsList returns a valid product list @api', async ({ shopApi }) => {
    await epic('API');
    await feature('Products API');
    await story('List all products');
    await severity(Severity.CRITICAL);

    const body = await shopApi.getProducts();

    expect(body.responseCode).toBe(200);
    expect(Array.isArray(body.products)).toBe(true);
    const products = body.products ?? [];
    expect(products.length).toBeGreaterThan(0);

    for (const product of products) {
      expect(product).toHaveProperty('id');
      expect(product).toHaveProperty('name');
      expect(product).toHaveProperty('price');
      expect(product).toHaveProperty('brand');
      expect(product).toHaveProperty('category');
    }

    const ids = products.map((product) => product.id);
    expect(new Set(ids).size, 'all product ids should be unique').toBe(ids.length);
  });

  test('TC-SHOP-007 API: POST /api/searchProduct returns matching results @api', async ({ shopApi }) => {
    await epic('API');
    await feature('Products API');
    await story('Search products');
    await severity(Severity.NORMAL);

    const keyword = 'top';
    const body = await shopApi.searchProducts(keyword);

    expect(body.responseCode).toBe(200);
    const products = body.products ?? [];
    expect(products.length).toBeGreaterThan(0);

    // The API matches the name OR the category (e.g. "Little Girls Mr. Panda Shirt" is in "Tops & Shirts")
    const categoryOnlyMatches: string[] = [];
    for (const product of products) {
      const nameMatches = product.name.toLowerCase().includes(keyword);
      const categoryMatches = product.category.category.toLowerCase().includes(keyword);
      expect(nameMatches || categoryMatches, `"${product.name}" matches "${keyword}" by neither name nor category`).toBe(
        true,
      );
      if (!nameMatches) categoryOnlyMatches.push(product.name);
    }

    if (categoryOnlyMatches.length > 0) {
      test.info().annotations.push({
        type: 'known behaviour',
        description: `Matched "${keyword}" by category, not by name: ${categoryOnlyMatches.join(', ')}`,
      });
    }
  });

  test('TC-SHOP-008 API: POST /api/searchProduct with missing parameter returns 400 @api', async ({ shopApi }) => {
    await epic('API');
    await feature('Products API');
    await story('Missing parameter');
    await severity(Severity.MINOR);

    const body = await shopApi.searchProductsWithoutKeyword();

    expect(body.responseCode).toBe(400);
    expect(body.message).toBeDefined();
    expect(body.message).toContain('search_product parameter is missing');
  });
});

test.describe('Marketing', () => {
  test('TC-SHOP-009 Subscription: subscribing from the footer shows a success message @regression', async ({ page }) => {
    await epic('Marketing');
    await feature('Newsletter');
    await story('Footer subscription');
    await severity(Severity.MINOR);

    const homePage = new ShopHomePage(page);
    const email = generateUser().email;

    await homePage.goto();
    await homePage.scrollToSubscription();
    await homePage.subscribe(email);

    await homePage.assertSubscribed();
    await homePage.assertSubscriptionInputCleared();
  });
});

test.describe('Auth', () => {
  test('TC-SHOP-010 Session: authenticated user is redirected away from the login page @regression', async ({
    authenticatedShopPage,
    shopUser,
  }) => {
    await epic('Auth');
    await feature('Session');
    await story('Redirect logged-in user');
    await severity(Severity.MINOR);

    const homePage = new ShopHomePage(authenticatedShopPage);

    await authenticatedShopPage.goto('/login');
    await authenticatedShopPage.waitForURL('/');

    await homePage.assertOnPage();
    await expect(authenticatedShopPage).not.toHaveURL(/\/login/);
    await homePage.assertLoggedInAs(shopUser.name);
  });
});
