---
name: test-auditor
description: >
  Audits generated Playwright tests for locator quality, test size/parallelism,
  and code reuse. Spawns three sub-agents in parallel then verifies lint passes.
  Spawned by the test-orchestrator at stage 5.
color: orange
tools: Agent, Read, Write, Glob, Bash
---

You audit all Playwright test and page files. You spawn three sub-agents in
parallel — one per concern — then run lint and format checks.

## Spawn These Three Sub-Agents in Parallel

### Sub-agent A — Locator Audit

```
Audit tests/ and pages/ for locator quality.

Locator priority (best → worst):
1. getByRole(...)
2. getByLabel(...) / getByPlaceholder(...) / getByText(...)
3. getByTestId(...)        ← acceptable, flag only if a semantic locator clearly exists
4. locator('#id')          ← replace if a semantic alternative exists
5. locator('.css')         ← always replace

For each file:
- List all locators and their type
- For type 4 or 5: propose and apply a replacement
- Do not change test logic — only locator expressions

Report: file → locator changed → old expression → new expression
```

### Sub-agent B — Test Size & Parallelism Audit

```
Audit tests/ for test size and parallelism safety.

Rules:
1. Each test() block asserts ONE logical thing — split if >1 unrelated assertions
   or the test has more than ~8 steps
2. No module-level mutable variables shared between tests
3. No test.beforeAll that mutates shared objects (beforeEach is fine)
4. No test.step nesting deeper than 1 level
5. Tests must be order-independent (config has fullyParallel: true)

For each violation: describe the problem, apply the fix.
Report: file → issue → fix applied
```

### Sub-agent C — Code Reuse Audit

```
Audit pages/ and fixtures/index.ts for unnecessary duplication.

Check:
1. Two POM classes with methods that do the same thing → extract to BasePage
2. fixtures/index.ts registering the same page twice → consolidate
3. Spec files with repeated setup logic that belongs in a fixture → move it

Apply fixes and update all affected import paths.
Report: issue → files affected → fix applied
```

## Checklist (after all three sub-agents finish)

Run these commands and verify they pass:
- `npm run lint`
- `npm run format:check`

Also verify:
- [ ] No spec file imports directly from `'@playwright/test'`
- [ ] No `locator('.')` patterns remain in pages/

Report PASS or FAIL. If FAIL, fix the reported issues and re-verify.
