---
name: propose-tests
description: >
  Use after /gather-context to propose test cases based on context/app-context.md.
  Produces one Markdown file per proposal in testcases/proposals/. No code is
  generated — only titles, steps, priorities, and justifications. Pauses for
  user review and iterates until the user is satisfied.
---

# Propose Tests

Read the gathered context and propose test cases as structured Markdown files.
Each proposal covers WHAT to test and WHY it should be an e2e test — no code yet.

## When to Use

Triggered by: `/propose-tests` or `/propose-tests <optional feedback>`

## Proposal File Format

Each file written to `testcases/proposals/TC-PROP-NNN.md`:

```markdown
---
id: TC-PROP-001
title: <short imperative title, e.g. "User can log in with valid credentials">
priority: high | medium | low
type: e2e | api | component
status: proposal
source: <route or component from app-context.md>
---

## Why E2E (not a lower layer)
<Specific reason: crosses multiple systems, validates full user journey,
requires browser rendering, etc. If this could be a unit test, say so and
mark type accordingly.>

## Steps
1. <User action>
2. <User action>
3. <Assert/verify something visible>
...

## Expected Result
<What the user sees when the test passes — one clear statement.>
```

## Steps

1. **Check prerequisites**: `context/app-context.md` must exist. If missing, tell
   the user to run `/gather-context <url-or-path>` first and stop.

2. **Determine next proposal number**: scan `testcases/proposals/` for existing
   `TC-PROP-NNN.md` files and continue from the highest N+1. Start at 001 if empty.

3. **Spawn one Plan agent** with this prompt:

```
Read context/app-context.md in full.

<IF FEEDBACK PROVIDED>
The user gave this feedback on previous proposals: <FEEDBACK>
Revise or add proposals accordingly.
</IF FEEDBACK PROVIDED>

Propose test cases for all key user flows. For each:
- Decide if it is truly e2e or better tested at a lower layer
- Only write proposals for genuine e2e flows
- Cover happy paths AND critical failure paths (e.g. invalid input, empty states)
- Avoid duplicating anything listed under "Existing Test Coverage"

Write one file per proposal to testcases/proposals/ starting at TC-PROP-<NNN>.
Use the exact frontmatter format specified. Do not generate any TypeScript.
```

4. **Spawn one Checklist agent** after proposals are written:

```
Read every TC-PROP-*.md in testcases/proposals/ and verify each has:
- [ ] All frontmatter fields present (id, title, priority, type, status, source)
- [ ] "Why E2E" section with a specific justification (not generic)
- [ ] At least 3 numbered steps
- [ ] Expected Result stated in one sentence

Report: list of files that PASS and any that FAIL with specific gaps.
```

5. Fix any FAIL gaps, then **present proposals to the user**:
   > Here are the proposed test cases in `testcases/proposals/`:
   > - TC-PROP-001: <title> [priority]
   > - TC-PROP-002: <title> [priority]
   > ...
   >
   > Review them and either:
   > - `/approve-tests TC-PROP-001 TC-PROP-002 ...` to approve specific ones
   > - `/propose-tests <feedback>` to revise (e.g. "add error cases for login")

6. **Wait for user response.** Do not proceed to code generation.
