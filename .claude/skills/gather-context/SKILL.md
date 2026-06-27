---
name: gather-context
description: >
  Use when the user provides a GitHub URL or local path and wants to gather
  source context before writing Playwright tests. Writes a structured summary
  to context/app-context.md for downstream skills to consume.
---

# Gather Context

Explore the target source (URL or local path) and produce a structured context
file that captures user flows, pages, and components. Downstream skills depend
on this file — do not skip or abbreviate it.

## When to Use

Triggered by: `/gather-context <url-or-path>`

Examples:
- `/gather-context https://github.com/org/app`
- `/gather-context ./src/features/checkout`

## Steps

1. **Parse the argument** from the skill invocation — extract the URL or local path.

2. **Spawn one Explore agent** with this prompt:

```
Explore the source at <ARG> and produce a structured markdown summary.

If it is a GitHub URL:
- Fetch the README
- Identify key pages/routes/screens (look for router config, page components, nav links)
- Identify key user-facing features and flows
- Note any existing test files and what they cover

If it is a local path:
- Read source files in that directory (components, pages, routes)
- Same goals as above

Write your findings to context/app-context.md using this structure:

# App Context

## Source
<url-or-path>

## Overview
<2-3 sentence description of the app>

## Pages / Routes
| Route | Description |
|-------|-------------|
| /     | Home page   |
...

## Key User Flows
### Flow 1: <name>
1. Step
2. Step
...

### Flow 2: <name>
...

## Components of Interest
- <ComponentName>: <what it does>

## Existing Test Coverage
- <what is already tested, or "None found">

## Notes
<anything unusual: auth walls, dynamic data, third-party iframes, etc.>
```

3. **Spawn one Checklist agent** after the Explore agent completes:

```
Read context/app-context.md and verify:
- [ ] File exists and is non-empty
- [ ] At least one Page/Route is listed
- [ ] At least one User Flow with numbered steps exists
- [ ] Source field is filled in

Report PASS or FAIL with specific gaps if FAIL.
```

4. If checklist FAILS — re-run the Explore agent with the gaps noted.

5. If checklist PASSES — report to the user:
   > Context gathered. Run `/propose-tests` to generate test case proposals.
