# Final task – E-commerce shopping flow (Playwright + TypeScript)

End-to-end and API tests for the practice shop <https://automationexercise.com>,
written for the _Web automation with Playwright for TypeScript – Intermediate_ course.

## Project structure

```
pages/automationExercise/   Page Objects (BaseShopPage + 9 page classes)
fixtures/authenticatedShopPage.ts   custom fixtures: ad blocking, shopApi, shopUser, authenticatedShopPage
utils/shopApiClient.ts      typed wrapper around the shop API (APIRequestContext)
utils/testData.ts           generateUser(), generateCard(), parsePrice()
tests/finalTask.spec.ts     TC-SHOP-001 … TC-SHOP-010
tests/seed.spec.ts          start page for the AI agents (project "agent-seed", not part of the suite)
.github/workflows/playwright.yml   CI – type check, matrix per project, nightly run, Allure + HTML report artifacts
CLAUDE.md                   project rules for AI agents
.claude/agents/             test-planner, test-automation, test-debugger
.claude/skills/ci-check/    reads the latest GitHub Actions run and explains a failure
.mcp.json                   Playwright test MCP server used by the agents
specs/                      test plans written by test-planner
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

Code checks (all three also run in CI):

```bash
npm run typecheck                         # TypeScript
npm run lint                              # ESLint + eslint-plugin-playwright (missing await, waitForTimeout, ...)
npm run format:check                      # Prettier (npm run format fixes it)
```

Allure (needs Java):

```bash
npm run allure:generate && npm run allure:open
# or
npm run allure:serve
```

## AI agents (Claude Code)

The repo has three agents, based on Playwright's own agents (`npx playwright init-agents --loop=claude`)
and changed to follow this project's rules from `CLAUDE.md`:

| Agent             | What it does                                                                         |
| ----------------- | ------------------------------------------------------------------------------------ |
| `test-planner`    | explores the site in a browser and saves a test plan to `specs/`                     |
| `test-automation` | turns a plan scenario into a test using the page objects, fixtures and Allure labels |
| `test-debugger`   | reproduces a failing test, finds the cause, fixes it and re-runs it to prove the fix |

The `ci-check` skill looks at the latest GitHub Actions run and says whether a failure is a site outage
(re-run) or a real failure (pass it to `test-debugger`).

Example, in Claude Code from the repo root:
`use the test-planner agent to plan tests for the Contact Us form`

## Test cases

| ID          | Area                                          | Tags        |
| ----------- | --------------------------------------------- | ----------- |
| TC-SHOP-001 | Register → add to cart → checkout → pay       | @smoke @e2e |
| TC-SHOP-002 | UI keyword search ("dress")                   | @regression |
| TC-SHOP-003 | Add two products to the cart                  | @regression |
| TC-SHOP-004 | Remove a product from the cart                | @regression |
| TC-SHOP-005 | Product detail page fields                    | @regression |
| TC-SHOP-006 | API – GET /api/productsList                   | @api        |
| TC-SHOP-007 | API – POST /api/searchProduct                 | @api        |
| TC-SHOP-008 | API – searchProduct without parameter → 400   | @api        |
| TC-SHOP-009 | Footer newsletter subscription                | @regression |
| TC-SHOP-010 | Logged-in user is redirected away from /login | @regression |

Every test sets the Allure `epic`, `feature`, `story` and `severity` labels from the task description.

## Notes about the application

- **Ads / cookie consent** – the site loads Google ads and a consent dialog that covers the page
  and intercepts clicks. The fixture blocks those third-party hosts with `page.route()`.
- **Search matches category too** – both the UI search and `POST /api/searchProduct` return products
  whose _category_ matches the keyword, not only the name (e.g. "Sleeves Top and Short" is in the
  _Dress_ category). TC-SHOP-002 and TC-SHOP-007 therefore accept "name **or** category contains the keyword"
  and add an annotation listing the category-only matches.
- **API status codes** – the API always answers HTTP 200; the real status is the `responseCode` field in the JSON body.
- **Order ID** – the confirmation page does not print an order number. The id is taken from the
  `/payment_done/<id>` URL and checked on the visible _Download Invoice_ link.
- **Product grid** – the products page is rendered on the server and does not call `/api/productsList`,
  so `ProductsPage.goto()` waits for the `/products` document response instead.
- **Cart total** – the cart page has no grand total, so the total is the sum of the line totals.
