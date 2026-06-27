---
name: audit-tests
description: >
  Use after /generate-tests to audit all test files for locator quality,
  test size/parallelism, and code reuse. Spawns three agents in parallel,
  then runs lint and format checks. Patches files in place.
---

# Audit Tests

Run three parallel audit agents over all files in `tests/` and `pages/`,
then verify lint + format pass. Each agent patches files directly.

## When to Use

Triggered by: `/audit-tests`

Optionally scope to specific files: `/audit-tests tests/TC-001-*.spec.ts`

---

## Agent A — Locator Audit

Spawn with this prompt:

```
Audit all TypeScript files in tests/ and pages/ for locator quality.

Locator priority (best → worst):
1. getByRole('button', { name: '...' }), getByRole('heading', ...), etc.
2. getByLabel('...'), getByPlaceholder('...'), getByText('...')
3. getByTestId('...')          ← acceptable but flag for potential upgrade
4. locator('#some-id')         ← must be replaced if a semantic locator exists
5. locator('.css-class')       ← must always be replaced

For each file:
- List every locator found and its current type
- For type 4 or 5: propose a replacement using a higher-priority locator
  (use Playwright MCP to inspect the live page if a URL is available)
- Apply the fix directly to the file

Do not change test logic — only locator expressions.
Report: filename → locator changed → old → new
```

---

## Agent B — Test Size & Parallelism Audit

Spawn with this prompt:

```
Audit all files in tests/ for test size and parallelism safety.

Rules:
1. Each test() block should assert ONE logical thing
   - If a test has >1 unrelated assertions or >8 steps, split it
2. No shared mutable state between tests
   - No module-level variables written by one test and read by another
   - No test.beforeAll that mutates shared objects (beforeEach is fine)
3. No test.step nesting deeper than 1 level
4. Tests must be able to run in any order (playwright.config has fullyParallel: true)

For each violation:
- Describe the problem
- Apply the fix (split the test, remove shared state, etc.)

Report: filename → issue → fix applied
```

---

## Agent C — Code Reuse Audit

Spawn with this prompt:

```
Audit pages/ and fixtures/index.ts for unnecessary duplication.

Check:
1. Do any two POM classes have methods that do the same thing?
   (e.g. two pages both have a clickSubmit() that does the same action)
   → Extract to BasePage or a shared helper

2. Does fixtures/index.ts register the same page object twice under different names?
   → Consolidate

3. Do any spec files contain repeated setup logic that should be in a fixture?
   (e.g. logging in at the start of multiple tests)
   → Move to a fixture

Apply fixes and update all import paths that reference changed code.

Report: issue found → file(s) affected → fix applied
```

---

## After All Three Agents Complete

Spawn one **Checklist agent**:

```
Run the following and report results:
1. npm run lint
2. npm run format:check

If lint fails: list every error with file + line number.
If format fails: list files that need formatting.

Also verify:
- [ ] No test file imports directly from '@playwright/test' (should use '../fixtures')
- [ ] No locator('.') patterns remain in pages/

Report overall: PASS or FAIL
```

If checklist FAILS — fix the reported issues and re-run checklist.

If checklist PASSES — report to user:
> Audit complete. All three checks passed, lint and format clean.
> Run `/run-stability` to verify tests are stable across multiple runs.
