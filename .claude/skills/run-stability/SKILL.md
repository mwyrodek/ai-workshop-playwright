---
name: run-stability
description: >
  Use after /audit-tests to verify that generated tests are stable by running
  them multiple times and checking for flakiness. Spawns one agent that runs
  the suite N times and reports per-test pass rates.
---

# Run Stability

Run the full test suite N times and surface any flaky or failing tests
before presenting results to the user.

## When to Use

Triggered by:
- `/run-stability` — 3 runs (default)
- `/run-stability 5` — custom number of runs
- `/run-stability TC-001` — scope to one test file

## Steps

1. **Parse arguments**: extract run count (default 3) and optional file scope.

2. **Spawn one general-purpose agent** with this prompt:

```
Run the Playwright test suite <N> times and collect stability data.

Command (repeat N times):
  npx playwright test <SCOPE> --reporter=json 2>&1

After all runs, for each test:
- Count how many times it passed vs failed vs was skipped
- A test is FLAKY if it passed in some runs but failed in others
- A test is FAILING if it failed in all runs
- A test is STABLE if it passed in all runs

Produce a stability report:

## Stability Report (<N> runs)

### Stable (pass rate 100%)
- ✓ [chromium] tests/TC-001-<slug>.spec.ts > <test name>

### Flaky (pass rate 1–99%)
- ⚠ [chromium] tests/TC-002-<slug>.spec.ts > <test name>
  Passed: 2/3 | Failed: 1/3
  Last failure output: <paste the error message>

### Failing (pass rate 0%)
- ✗ [chromium] tests/TC-003-<slug>.spec.ts > <test name>
  Error: <paste the error message>

### Summary
Total tests: N  |  Stable: N  |  Flaky: N  |  Failing: N

For any FLAKY or FAILING test, suggest a likely cause:
- Timing issue → add a more specific assertion instead of relying on timing
- Selector too fragile → flag for /audit-tests
- Test order dependency → flag shared state issue
```

3. Present the report to the user.

4. If there are FLAKY or FAILING tests:
   > Some tests need attention (see report above).
   > - For locator issues: run `/audit-tests`
   > - For logic issues: describe the problem and I'll fix the specific test

5. If all tests are STABLE:
   > All tests stable across <N> runs. Pipeline complete.
   >
   > Final test files:
   > <list tests/TC-*.spec.ts>
   >
   > Run `npm test` to execute, `npm run report` to open the HTML report.
