import { test } from '../fixtures/authenticatedShopPage';
import { ShopHomePage } from '../pages/automationExercise/ShopHomePage';

/**
 * Seed test for the AI agents in .claude/agents (planner / automation / debugger).
 * The agents run this first to get a ready page: our fixture is used, so ads and the
 * cookie-consent overlay are already blocked, and the browser starts on the home page.
 * It is matched only by the "agent-seed" project, so it never runs with the final task suite.
 */
test.describe('Agent seed', () => {
  test('seed', async ({ page }) => {
    const homePage = new ShopHomePage(page);
    await homePage.goto();
    await homePage.assertOnPage();
  });
});
