---
name: generate-tests
description: >
  Use after /approve-tests to generate Playwright TypeScript test code for
  approved test cases. Spawns one agent per test case in parallel. Each agent
  writes a .spec.ts file and extends pages/ and fixtures/ as needed.
---

# Generate Tests

Spawn one code-generation agent per approved test case, running in parallel.
Each agent writes one spec file and the POM/fixture code it needs.

## When to Use

Triggered by:
- `/generate-tests` — generate for all approved testcases
- `/generate-tests TC-001 TC-002` — generate for specific IDs

## Project Conventions (pass to every agent)

- Spec files: `tests/TC-NNN-<slug>.spec.ts`
- Import test + expect from `../fixtures` (NOT from `@playwright/test` directly)
- POM files: `pages/<feature>.page.ts` — extend `BasePage` from `pages/base.page.ts`
- Register new POMs in `fixtures/index.ts` using `base.extend<Fixtures>()`
- Locator priority: `getByRole` → `getByLabel`/`getByText` → `getByTestId` → avoid CSS
- Each `test()` block tests ONE thing — no multi-assertion mega-tests
- No `waitForTimeout` — use web-first assertions and auto-waiting
- Config: `playwright.config.ts` sets `testIdAttribute: 'data-testid'`

## Steps

1. **Resolve the target list**: if no IDs given, glob `testcases/TC-*.md` and
   collect all with `status: approved`. If IDs given, resolve those files.
   If none found, tell the user to run `/approve-tests` first and stop.

2. **For each testcase — spawn one general-purpose agent in parallel**:

```
You are writing a Playwright test. Your assigned testcase is: testcases/<TC-NNN-slug>.md

Read the testcase file in full.
Read pages/base.page.ts, fixtures/index.ts, and all existing files in pages/ to
understand what already exists before creating anything new.

Your tasks:
1. If the test needs a page that has no POM yet:
   - Create pages/<feature>.page.ts extending BasePage
   - Locators as readonly class properties
   - Interactions as typed async methods
   - Add it to fixtures/index.ts following the existing pattern

2. Write tests/TC-NNN-<slug>.spec.ts:
   - Import { test, expect } from '../fixtures'
   - One test() block per step-group (keep tests focused)
   - Use the POM fixture — do not use raw page calls in the spec
   - Use web-first assertions (toBeVisible, toHaveURL, toHaveText, etc.)
   - No hardcoded waits

3. If the target URL is available, use the Playwright MCP tools to navigate
   the page and inspect real locators before writing them.

Do not modify any existing test files. Only create new files or extend
fixtures/index.ts with new entries.
```

3. After all agents complete, **spawn one Checklist agent**:

```
For each newly created test file in tests/:
- [ ] Imports from '../fixtures', not '@playwright/test'
- [ ] At least one expect() assertion per test block
- [ ] No waitForTimeout() calls
- [ ] POM locators use getByRole/getByLabel/getByText/getByTestId (no raw CSS)

Run: npm run lint
Run: npm run format:check

Report PASS or FAIL per file. List any lint errors verbatim.
```

4. Fix any issues flagged by the checklist agent.

5. Report to the user:
   > Generated:
   > - tests/TC-001-<slug>.spec.ts
   > - pages/<feature>.page.ts (new)
   >
   > Run `/audit-tests` to check locators, test size, and code reuse.
