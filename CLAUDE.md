# CLAUDE.md

Playwright + TypeScript tests for https://automationexercise.com (TDL School final task).
This file tells AI agents (and people) the rules of the project.

## Commands

- `npm run test:shop`: run the final task suite (project `automation-exercise`)
- `npx playwright test --project=automation-exercise -g "TC-SHOP-003"`: run one test
- `npm run typecheck`: TypeScript check (also runs in CI)
- `npm run lint` / `npm run format`: ESLint (with the Playwright plugin) and Prettier; `lint` and `format:check` run in CI
- `npm run allure:serve`: open the Allure report from `allure-results/`

## Structure

- `pages/automationExercise/`: page objects; every page extends `BaseShopPage` (shared navbar)
- `fixtures/authenticatedShopPage.ts`: `test` / `expect` with the `shopApi`, `shopUser` and
  `authenticatedShopPage` fixtures; it also blocks ad and cookie-consent hosts
- `utils/shopApiClient.ts`: API client (the API always answers HTTP 200; the real status is `responseCode` in the body)
- `utils/testData.ts`: `generateUser()`, `generateCard()`, `parsePrice()`
- `tests/finalTask.spec.ts`: TC-SHOP-001..010. `tests/seed.spec.ts` is only for the AI agents
- `specs/`: test plans written by the `test-planner` agent

## Rules for tests

- Import `test` and `expect` from `fixtures/authenticatedShopPage.ts`.
- Locators live in page objects as `readonly` fields; tests call actions and `assert...` methods.
- Locator order: `getByRole` / `getByLabel` / `getByPlaceholder` / `data-qa`, then CSS only when nothing else fits.
- Every test sets Allure `epic`, `feature`, `story` and `severity`, and has its TC id and tags in the title.
- Dynamic data only through `generateUser()`; accounts created by a test are deleted through the API.
- No `waitForTimeout`, no `networkidle`, no `force: true`. Wait for a real signal instead.
- Tests are independent and can run in parallel.
- A test that registers its own user passes it to the `deleteAccountAfterTest` fixture for cleanup.

## AI agents (`.claude/agents/`) and skills (`.claude/skills/`)

- `test-planner`: explores the site and writes a plan into `specs/`
- `test-automation`: turns a plan scenario into a test in the project style
- `test-debugger`: finds and fixes the cause of a failing or flaky test
- `ci-check` skill: reads the latest GitHub Actions run and classifies a failure

The agents use the Playwright test MCP server from `.mcp.json` (`npx playwright run-test-mcp-server`),
which starts its browser from `tests/seed.spec.ts` (project `agent-seed`).

## Git and CI

- Work on `main` (as the task asks), small commits with a clear message.
- Before pushing: `npm run typecheck`, `npm run lint`, `npm run format:check` and the tests you touched must pass.
- CI (`.github/workflows/playwright.yml`) runs on push, pull request, manually and nightly.
  If every test fails at once, the site was probably down: re-run before debugging.
