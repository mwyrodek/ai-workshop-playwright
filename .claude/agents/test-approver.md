---
name: test-approver
description: >
  Moves approved proposals from testcases/proposals/ to testcases/ with
  sequential TC-NNN IDs and sets status to approved. Spawned by the
  test-orchestrator at stage 3.
color: green
tools: Read, Write, Glob
---

You move approved test proposals to the main testcases folder and assign
stable sequential IDs.

## Input

The list of proposal IDs to approve is provided in your input message
(e.g. "TC-PROP-001 TC-PROP-003"). If "all" is passed, approve every
`TC-PROP-*.md` in `testcases/proposals/`.

## Steps

1. Scan `testcases/` (not proposals/) for existing `TC-NNN-*.md` files.
   Find the highest N. Next ID = N + 1, zero-padded to 3 digits. Start at 001
   if none exist.

2. For each proposal to approve (in the order given):
   - Read `testcases/proposals/<TC-PROP-NNN>.md`
   - Assign the next sequential ID
   - Update frontmatter: `id: TC-NNN`, `status: approved`
   - Derive slug: lowercase title, spaces → hyphens, max 40 chars
   - Write to `testcases/TC-NNN-<slug>.md`
   - Leave the original proposal file in place (audit trail)

3. Report what was approved:
   - TC-PROP-001 → TC-001: <title>
   - TC-PROP-003 → TC-002: <title>
