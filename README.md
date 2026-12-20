# Final task – E-commerce shopping flow (Playwright + TypeScript)

End-to-end and API tests for the practice shop <https://automationexercise.com>,
written for the *Web automation with Playwright for TypeScript – Intermediate* course.

## Project structure

```
pages/automationExercise/   Page Objects (BaseShopPage + 9 page classes)
fixtures/authenticatedShopPage.ts   custom fixtures: ad blocking, shopApi, shopUser, authenticatedShopPage
utils/shopApiClient.ts      typed wrapper around the shop API (APIRequestContext)
utils/testData.ts           generateUser(), generateCard(), parsePrice()
tests/finalTask.spec.ts     TC-SHOP-001 … TC-SHOP-010
.github/workflows/playwright.yml   CI – matrix per project, Allure + HTML report artifacts
```

## Running locally

```bash
npm ci
npx playwright install chromium

npm test                                  # all tests
npm run test:shop                         # only the automation-exercise project
npx playwright test --grep @api           # API tests only
npx playwright test --grep @smoke         # the E2E happy path
npx playwright show-report                # Playwright HTML report
```

Allure (needs Java):

```bash
npm run allure:generate && npm run allure:open
# or
npm run allure:serve
```

## Test cases

| ID | Area | Tags |
|----|------|------|
| TC-SHOP-001 | Register → add to cart → checkout → pay | @smoke @e2e |
| TC-SHOP-002 | UI keyword search ("dress") | @regression |
| TC-SHOP-003 | Add two products to the cart | @regression |
| TC-SHOP-004 | Remove a product from the cart | @regression |
| TC-SHOP-005 | Product detail page fields | @regression |
| TC-SHOP-006 | API – GET /api/productsList | @api |
| TC-SHOP-007 | API – POST /api/searchProduct | @api |
| TC-SHOP-008 | API – searchProduct without parameter → 400 | @api |
| TC-SHOP-009 | Footer newsletter subscription | @regression |
| TC-SHOP-010 | Logged-in user is redirected away from /login | @regression |

Every test sets the Allure `epic`, `feature`, `story` and `severity` labels from the task description.

## Notes about the application

- **Ads / cookie consent** – the site loads Google ads and a consent dialog that covers the page
  and intercepts clicks. The fixture blocks those third-party hosts with `page.route()`.
- **Search matches category too** – both the UI search and `POST /api/searchProduct` return products
  whose *category* matches the keyword, not only the name (e.g. "Sleeves Top and Short" is in the
  *Dress* category). TC-SHOP-002 and TC-SHOP-007 therefore accept "name **or** category contains the keyword"
  and add an annotation listing the category-only matches.
- **API status codes** – the API always answers HTTP 200; the real status is the `responseCode` field in the JSON body.
- **Order ID** – the confirmation page does not print an order number. The id is taken from the
  `/payment_done/<id>` URL and checked on the visible *Download Invoice* link.
- **Product grid** – the products page is rendered on the server and does not call `/api/productsList`,
  so `ProductsPage.goto()` waits for the `/products` document response instead.
- **Cart total** – the cart page has no grand total, so the total is the sum of the line totals.
