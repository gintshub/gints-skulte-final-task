---
name: ci-check
description: Check the latest GitHub Actions run of this repo, and if it failed, download its reports and explain why. Use when asked "is CI green?", "why did CI fail?", or before submitting or merging.
---

# CI check

Uses the `gh` CLI. Run the commands from the repo root.

1. Find the latest run of the workflow on `main` (or on the branch you were asked about):
   `gh run list --workflow=playwright.yml --limit 5`
2. If it is still running, say so and stop (or `gh run watch <id>` if asked to wait).
3. If it passed, report the result and the run URL: `gh run view <id> --json conclusion,url,headSha`.
4. If it failed:
   - get the failing step's log: `gh run view <id> --log-failed | tail -100`
   - download the reports into a temporary folder outside the repo:
     `gh run download <id> -n playwright-report-automation-exercise -D <tmp>/ci-<id>`
   - list the failed tests and their errors; open traces with `npx playwright show-trace <trace.zip>` if needed.
5. Decide which kind of failure it is:
   - **site outage**: all or almost all tests failed together, API tests included (`expected JSON but got HTTP`,
     empty responses, navigation timeouts). Recommend a re-run (`gh run rerun <id> --failed`) and do not change code.
   - **real failure**: only some tests failed with a clear assertion or locator error. Hand it to the
     `test-debugger` agent with the test id and the error.
6. Report: run URL, commit, which tests failed, the classification and the next step.

Ask before re-running a workflow or pushing anything.
