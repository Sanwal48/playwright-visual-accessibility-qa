# Playwright Visual & Accessibility QA

![CI](https://github.com/Sanwal48/playwright-visual-accessibility-qa/actions/workflows/ci.yml/badge.svg)
![Playwright](https://img.shields.io/badge/Playwright-1.5x-2EAD33?logo=playwright&logoColor=white)
![axe-core](https://img.shields.io/badge/axe--core-WCAG%202.1%20AA-663399)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)

Automated **WCAG 2.1 A/AA accessibility audits** with [`@axe-core/playwright`](https://github.com/dequelabs/axe-core-npm) and **visual regression** checks with Playwright's built-in screenshot comparison, targeting the public [TodoMVC Playwright demo](https://demo.playwright.dev/todomvc/).

## What is covered

| Type | Scenarios |
| --- | --- |
| Accessibility | Empty app, populated list, completed items, and filtered views have no unexpected WCAG 2.1 A/AA violations |
| Accessibility | Every violation is reported with rule id, impact, and affected selectors for fast triage |
| Keyboard | Todos can be added, toggled, and filtered using the keyboard only |
| Visual | Baseline screenshots of the empty state, an active list, and the completed filter |
| Visual | Element-level snapshot of a single todo row |

## Known accessibility issue

The TodoMVC demo theme has a long-standing **color-contrast** issue (light grey heading and filter links). The suite scopes each audit to the application region and records color-contrast as a documented known issue in the report annotations, so any **new** WCAG violation still fails the build. Remove color-contrast from the known-issues list in the accessibility spec once the upstream theme is fixed.

## Architecture

```
playwright-visual-accessibility-qa/
├── playwright.config.ts          # Chromium project, snapshot settings, reporters
├── tests/
│   ├── accessibility.spec.ts     # axe-core WCAG audits + keyboard checks
│   └── visual.spec.ts            # screenshot comparisons
├── tests/visual.spec.ts-snapshots/  # baseline images (generated on first run)
├── package.json
└── .github/workflows/ci.yml
```

## Getting started

```bash
npm install
npx playwright install chromium

npm run snapshots   # create or refresh visual baselines (first run)
npm test            # accessibility + visual regression
npm run test:a11y   # accessibility only
npm run report      # open the HTML report
```

> Visual baselines are platform-dependent. Baselines committed from one OS can differ slightly from CI (Linux), so regenerate them on Linux or inside the official Playwright Docker image when needed: `npm run snapshots`.

## CI

GitHub Actions runs inside the official Playwright container so rendering is consistent, executes the full suite, and uploads the HTML report and snapshot diffs.

## Author

**Sanwal Farooq** — Lead SQA Engineer (Manual & Automation, AI-Powered QA)

- Portfolio: [sanwal48.github.io/qa-portfolio](https://sanwal48.github.io/qa-portfolio/)
- LinkedIn: [linkedin.com/in/sanwalfarooq](https://www.linkedin.com/in/sanwalfarooq/)
- GitHub: [github.com/Sanwal48](https://github.com/Sanwal48)

> Portfolio demo project built with public demo targets only. No company or client data is included.
