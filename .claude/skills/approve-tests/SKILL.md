---
name: approve-tests
description: >
  Use when the user is happy with proposals and wants to approve specific test
  cases. Moves proposals from testcases/proposals/ to testcases/ with sequential
  IDs and marks them approved. No agents spawned — pure file operations.
---

# Approve Tests

Move approved proposals to `testcases/` with stable sequential IDs.
This is the gate between "proposed" and "ready to generate code".

## When to Use

Triggered by: `/approve-tests TC-PROP-001 TC-PROP-003 ...`

Or approve all: `/approve-tests all`

## Steps

1. **Parse the argument list** — collect the proposal IDs to approve.
   If `all` is passed, collect every `TC-PROP-*.md` in `testcases/proposals/`.

2. **Determine next TC ID**: scan `testcases/` (not proposals/) for files matching
   `TC-NNN-*.md` and find the current max N. Next ID = max + 1, zero-padded to 3
   digits. Start at 001 if none exist.

3. **For each approved proposal** (in order passed):
   - Read `testcases/proposals/TC-PROP-NNN.md`
   - Assign the next sequential ID (e.g. `TC-001`)
   - Update frontmatter: `id: TC-001`, `status: approved`
   - Derive a slug from the title (lowercase, hyphens, max 40 chars)
   - Write to `testcases/TC-001-<slug>.md`
   - Do NOT delete the proposal file (keep as audit trail)

4. **Report** to the user:
   > Approved and assigned IDs:
   > - TC-PROP-001 → TC-001: <title>
   > - TC-PROP-003 → TC-002: <title>
   >
   > Run `/generate-tests` to generate code for all approved cases,
   > or `/generate-tests TC-001` for a specific one.
