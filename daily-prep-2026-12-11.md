# Playwright + TypeScript Senior QA Interview Prep — Day 1 (2026-12-11)

**Candidate Target:** Senior QA Automation Engineer / SDET (5–6 Years Experience)  
**Primary Stack:** Playwright with TypeScript  
**Profile Context:** Suraj R H — 5+ yrs at Infosys (Vanguard), transitioning legacy Selenium/Java/Cucumber BDD to Playwright + TypeScript, CI/CD (Jenkins & GitHub Actions), API testing (RestAssured/Postman → Playwright `APIRequestContext`), Accessibility (AXE/WCAG 2.1), and AI-driven self-healing testing.

---

## 1. Playwright Architecture & Selenium-to-Playwright Migration
**Question:** *How does Playwright's architecture differ from Selenium WebDriver, and how would you lead a migration from a 400+ test Selenium/Java/Cucumber framework to Playwright + TypeScript?*

- **Why interviewers ask this (5–6 yr level):** They want to see if you understand *why* Playwright is faster/less flaky (WebSocket bi-directional protocol vs. HTTP W3C WebDriver round-trips) and whether you can plan an incremental enterprise migration without halting releases.
- **Senior-Level Answer:**
  - **Architecture:** Selenium sends each command as an individual HTTP request over W3C WebDriver; Playwright maintains a persistent, bi-directional WebSocket connection to the browser, enabling instant event-driven auto-waiting, network interception, and isolated **BrowserContexts** (lightweight incognito-like sessions created in milliseconds vs. spinning up new browser processes).
  - **Migration Strategy:** Avoid a "big bang" rewrite. Run Playwright alongside Selenium in CI, migrate smoke/critical-path journeys first, replace Cucumber feature files with structured TypeScript `test.describe` + `test.step` blocks (unless non-technical stakeholders strictly require Gherkin), and shift API setup/teardown from RestAssured/UI to Playwright's `APIRequestContext`.
- **Resume Talking Point:** Connect directly to your **Vanguard** experience: *"At Vanguard, I owned a 400+ test Selenium/Cucumber/Java suite and spearheaded migrating legacy components to Playwright using AI-assisted workflows (Copilot/Claude), cutting modernization effort by 40%."*

---

## 2. Custom Fixtures vs. `beforeEach` / `afterEach` (Test & Worker Scope)
**Question:** *Why does Playwright recommend custom fixtures over `beforeEach`/`afterEach` hooks, and how do you implement a worker-scoped fixture in TypeScript?*

- **Why interviewers ask this:** At 5–6 years, you are expected to design the test runner's dependency injection layer so parallel tests never leak state.
- **Senior-Level Answer:**
  - Hooks are eager (run even if a test doesn't need them) and rely on shared mutable `let` variables, which break or couple tests under `fullyParallel: true`.
  - Fixtures are **lazy-loaded**, **composable**, and **encapsulated** (setup + teardown live together around `await use(...)`).
  - **Test-scoped** (`scope: 'test'`, default) runs per test; **Worker-scoped** (`scope: 'worker'`) runs once per worker process (ideal for DB seeding, auth tokens, or expensive API clients).

```typescript
import { test as base, expect, APIRequestContext } from '@playwright/test';

type WorkerFixtures = {
  apiClient: APIRequestContext;
};

type TestFixtures = {
  seededOrderId: string;
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
  apiClient: [async ({ playwright }, use) => {
    const context = await playwright.request.newContext({
      baseURL: process.env.API_BASE_URL,
      extraHTTPHeaders: { Authorization: `Bearer ${process.env.API_TOKEN}` },
    });
    await use(context);
    await context.dispose();
  }, { scope: 'worker' }],

  seededOrderId: async ({ apiClient }, use) => {
    const res = await apiClient.post('/orders', { data: { sku: 'VANG-01', qty: 1 } });
    const { id } = await res.json();
    await use(id);
    await apiClient.delete(`/orders/${id}`);
  },
});

export { expect };
```
- **Common Pitfall:** Mutating shared state inside a worker-scoped fixture across tests in the same worker.

---

## 3. Authentication State Reuse (`storageState`) at Scale
**Question:** *How do you avoid logging in via the UI before every test while keeping parallel workers isolated and handling token expiration?*

- **Why interviewers ask this:** UI logins in every test are the #1 reason regression suites stay slow.
- **Senior-Level Answer:**
  - Use a **Setup Project** in `playwright.config.ts` (`testMatch: /.*\.setup\.ts/`) that logs in once (or via `APIRequestContext` for even greater speed), saves cookies + `localStorage` via `page.context().storageState({ path: authFile })`, and passes `storageState: authFile` to dependent browser projects.
  - For multi-role testing (e.g., Admin vs. Advisor vs. Investor), generate separate state files per role and inject them via custom fixtures or project configs.
  - For long suites with short-lived JWTs, refresh tokens programmatically in a worker-scoped fixture when `Date.now()` approaches expiry.

---

## 4. Network Interception, Dynamic Mocking & Hybrid UI+API Testing
**Question:** *How do you intercept and dynamically modify an API response in Playwright, and when should you mock vs. hit the real backend?*

- **Why interviewers ask this:** Senior SDETs use network control to test edge cases (500s, latency, empty states) deterministically without slowing down E2E flows.
- **Senior-Level Answer:**
  - **Hit real APIs** for core E2E smoke/contract paths; **mock with `page.route()`** for negative states (503/429), third-party payment/market-data feeds, or race conditions.
  - **Dynamic Mutation Pattern** (fetch real payload, tweak one field, fulfill):

```typescript
await page.route('**/api/v1/portfolio', async (route) => {
  const response = await route.fetch();
  const body = await response.json();
  body.accountStatus = 'RESTRICTED';
  await route.fulfill({ response, json: body });
});
```
- **Resume Talking Point:** Tie this to your **120+ microservice endpoints** tested at Vanguard—mention how Playwright lets you combine UI validation and API seeding/interception in one TypeScript codebase.

---

## 5. Eliminating Flaky Tests Beyond Auto-Waiting
**Question:** *Playwright has built-in auto-waiting and web-first assertions. Why do tests still flake in CI, and how do you systematically eliminate them?*

- **Why interviewers ask this:** Maintaining a green CI pipeline at scale is a core senior responsibility.
- **Senior-Level Answer:**
  - Auto-waiting checks DOM actionability (visible, stable, enabled), **not** whether React/Angular hydration finished or whether a background fetch settled.
  - **Root Causes & Fixes:**
    1. *Unawaited async / network race:* Use `await Promise.all([page.waitForResponse(...), button.click()])` and web-first assertions (`await expect(locator).toBeVisible()`) instead of `waitForTimeout()`.
    2. *Test data collisions in parallel workers:* Use unique UUIDs/worker indices (`testInfo.workerIndex`) per test.
    3. *CI vs. Local environment drift:* Run in official Playwright Docker images (`mcr.microsoft.com/playwright`) and enable `trace: 'on-first-retry'` + `playwright show-trace` to inspect DOM snapshots, console logs, and network waterfalls.
- **Common Pitfall:** Using `{ force: true }` on `.click()`—this bypasses actionability checks and hides real UI bugs.

---

## 6. CI/CD Sharding & Merging Reports (`blob` + `merge-reports`)
**Question:** *How do you scale a 500+ test Playwright suite in GitHub Actions or Jenkins using sharding, and how do you produce a single unified report?*

- **Why interviewers ask this:** Directly tests your DevOps/CI-CD ownership.
- **Senior-Level Answer:**
  - Split tests across `N` parallel CI runners with `--shard=1/4` ... `--shard=4/4`.
  - Each shard outputs a **Blob report** (`reporter: [['blob']]`).
  - A final `merge-reports` job downloads all shard artifacts and runs `npx playwright merge-reports --reporter=html ./all-blob-reports` to generate one unified HTML/Allure report.
- **Resume Talking Point:** Highlight your **Jenkins & GitHub Actions** pipeline work at Infosys where you enabled nightly regression, parallel execution, and cut manual release validation effort by 40%.

---

## 7. Built-in Accessibility Testing (`@axe-core/playwright`)
**Question:** *How do you automate WCAG 2.1 accessibility checks inside Playwright TypeScript tests?*

- **Why interviewers ask this:** Especially relevant for financial/enterprise apps (and it's a standout skill on your resume!).
- **Senior-Level Answer:**
  - Pair Playwright's role-based locators (`getByRole`, `getByLabel`)—which naturally enforce semantic HTML—with `@axe-core/playwright`:

```typescript
import AxeBuilder from '@axe-core/playwright';

test('dashboard has no critical WCAG 2.1 AA violations', async ({ page }) => {
  await page.goto('/dashboard');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});
```
- **Resume Talking Point:** Mention catching **25+ accessibility defects per release cycle** at Vanguard using AXE and JAWS, and how shifting this into Playwright CI gates prevents regressions earlier.
