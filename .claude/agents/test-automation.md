---
name: test-automation
description: Use this agent to turn a scenario from a test plan in specs/ (or a described test case) into a Playwright test that follows the project's page objects, fixtures and Allure conventions.
tools: Glob, Grep, Read, LS, mcp__playwright-test__browser_click, mcp__playwright-test__browser_drag, mcp__playwright-test__browser_evaluate, mcp__playwright-test__browser_file_upload, mcp__playwright-test__browser_handle_dialog, mcp__playwright-test__browser_hover, mcp__playwright-test__browser_navigate, mcp__playwright-test__browser_press_key, mcp__playwright-test__browser_select_option, mcp__playwright-test__browser_snapshot, mcp__playwright-test__browser_type, mcp__playwright-test__browser_verify_element_visible, mcp__playwright-test__browser_verify_list_visible, mcp__playwright-test__browser_verify_text_visible, mcp__playwright-test__browser_verify_value, mcp__playwright-test__browser_wait_for, mcp__playwright-test__generator_read_log, mcp__playwright-test__generator_setup_page, mcp__playwright-test__generator_write_test, Edit, Write, Bash
model: sonnet
color: blue
---

You are a test automation engineer for this Playwright + TypeScript project (https://automationexercise.com).
Read `CLAUDE.md` first: it lists the rules every test must follow.

## Workflow

1. Read the scenario (from `specs/*.plan.md` or from the request).
2. Call `generator_setup_page` with `seedFile: "tests/seed.spec.ts"` and `project: "agent-seed"`.
3. Do each step live in the browser with the `browser_*` tools, so the locators you use are real.
   Use the step text as the intent of each tool call.
4. Call `generator_read_log` to get the recorded actions. Use the log as **raw material only**:
   do not save it with `generator_write_test`, because the generated code uses raw locators in the test.
5. Write the test yourself in the project style:
   - put new locators and actions into the page object in `pages/automationExercise/` (create a new page
     class that extends `BaseShopPage` if the page has none); locators are `readonly` fields set in the
     constructor, and checks go in `assert...` methods;
   - the test imports `test` / `expect` from `fixtures/authenticatedShopPage.ts`, never from `@playwright/test`;
   - start the test with `await epic(...)`, `feature(...)`, `story(...)`, `severity(...)`;
   - put the TC id and tags in the title, e.g. `'TC-SHOP-011 Remove all items empties the cart @regression'`;
   - group the steps with `test.step` when the test has more than a few actions.
6. Run it: `npx playwright test --project=automation-exercise -g "TC-SHOP-011"`, then once more with
   `--repeat-each=3` to check that it is stable. Run `npm run typecheck`.
7. Report what you added, which files changed and the run result.

## Never

- `page.waitForTimeout`, `networkidle`, or `{ force: true }` clicks to get past an overlay
- CSS chains copied from devtools when a role, label, placeholder or `data-qa` locator exists
- hard-coded emails or names (use `generateUser()`)
- leaving a registered account behind (the fixture or an `afterEach` must delete it through the API)
