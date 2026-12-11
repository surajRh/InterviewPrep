window.PREP_DAYS = [
  {
    date: "2026-12-11",
    dayNumber: 1,
    title: "Playwright Architecture, Fixtures, Auth, Mocking, Flakiness & CI Sharding",
    summary: "Core senior-level foundations for transitioning from Selenium/Java to Playwright + TypeScript at enterprise scale.",
    coachTip: "Honest Transition Strategy & Mini-Lab: Never fake years of Playwright—own your 5+ years of Selenium/Java architecture at Vanguard while proving hands-on Playwright mastery today. Today's 20-min mini-lab: initialize a fresh Playwright TS project (`npm init playwright@latest`), write 1 custom worker-scoped fixture, intercept 1 API call with `page.route()`, and inspect a failure in `npx playwright show-trace`.",
    questions: [
      {
        id: "2026-12-11-q1",
        tag: "Architecture & Migration",
        difficulty: "Senior (5-6 yrs)",
        sources: ["InterviewBit", "TheTestingAcademy", "Medium"],
        question: "How does Playwright's architecture differ from Selenium WebDriver, and how would you lead a migration from a 400+ test Selenium/Java/Cucumber framework to Playwright + TypeScript?",
        whyAsked: "Evaluates whether you understand protocol-level differences (WebSocket vs. HTTP W3C) and can plan an incremental enterprise migration without halting product releases.",
        conceptBrief: "• What: Browser communication protocol (WebSocket vs. HTTP) + BrowserContext (lightweight isolated browser sessions).\n• Why: Eliminates per-command HTTP latency and lets one browser run many isolated tests fast.\n• How: Playwright keeps a persistent WebSocket open to the browser and spins up milliseconds-fast BrowserContexts instead of launching new browser processes.",
        technicalAnswer: "Selenium sends each command as a separate HTTP request over the W3C WebDriver protocol. Playwright maintains a persistent, bi-directional WebSocket connection to the browser, enabling event-driven auto-waiting, native network interception, and lightweight BrowserContexts (isolated incognito-like sessions created in milliseconds).\n\nFor a 400+ test migration: avoid a big-bang rewrite. Run Playwright alongside Selenium in CI, migrate smoke and high-flake journeys first, replace Cucumber feature files with structured TypeScript test.describe + test.step blocks (unless non-technical stakeholders strictly require Gherkin), and move API setup/teardown into Playwright's APIRequestContext.",
        code: `// Replacing verbose Cucumber/Selenium setup with clean Playwright test.step
import { test, expect } from '@playwright/test';

test.describe('Portfolio Dashboard @smoke', () => {
  test('displays updated holdings after trade settlement', async ({ page }) => {
    await test.step('Navigate to portfolio overview', async () => {
      await page.goto('/portfolio');
      await expect(page.getByRole('heading', { name: 'Holdings' })).toBeVisible();
    });

    await test.step('Verify settled position row', async () => {
      const row = page.getByRole('row', { name: /VTI/i });
      await expect(row).toContainText('Settled');
    });
  });
});`,
        pitfalls: [
          "Trying to 1:1 port Cucumber step definitions into Playwright instead of adopting native fixtures and Page Objects.",
          "Rewriting all 400 tests at once instead of strangler-fig migration in CI."
        ],
        howToAnswer: "Start with the architecture contrast in 20 seconds (persistent WebSocket + BrowserContexts vs. stateless HTTP WebDriver). Then immediately pivot to your Vanguard experience: 'At Infosys on the Vanguard project, I owned a 400+ test Selenium/Cucumber/Java suite and spearheaded migrating legacy components to Playwright using AI-assisted workflows like Copilot and Claude, cutting modernization effort by 40%. Here is the phased rollout I used...'",
        followUps: [
          "When would you still keep Cucumber/BDD with Playwright?",
          "How do BrowserContexts improve parallelization memory footprint compared to Selenium Grid?"
        ]
      },
      {
        id: "2026-12-11-q2",
        tag: "Fixtures & TypeScript",
        difficulty: "Senior (5-6 yrs)",
        sources: ["Playwright Docs", "TestDino", "Medium"],
        question: "Why does Playwright recommend custom fixtures over beforeEach/afterEach hooks, and how do you implement a worker-scoped TypeScript fixture?",
        whyAsked: "At 5-6 years, you are expected to design the dependency-injection layer of the test runner so parallel tests never leak mutable state.",
        conceptBrief: "• What: Reusable, isolated setup/teardown blocks injected into tests on demand.\n• Why: Unlike beforeEach/afterEach, fixtures only run when a test asks for them and never share mutable global variables.\n• How: Extend Playwright's `test` with `base.extend()`, do setup before `await use(value)`, and cleanup after `await use(value)`.",
        technicalAnswer: "Traditional hooks are eager (they run even if a test doesn't need them) and rely on shared mutable variables that break under parallel execution. Playwright fixtures are lazy-loaded, composable, and encapsulate setup + teardown around `await use(...)`. Test-scoped fixtures (`scope: 'test'`) run per test; worker-scoped fixtures (`scope: 'worker'`) run once per worker process (ideal for DB seeding, API clients, or auth tokens).",
        code: `import { test as base, expect, APIRequestContext } from '@playwright/test';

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
      extraHTTPHeaders: { Authorization: \`Bearer \${process.env.API_TOKEN}\` },
    });
    await use(context);
    await context.dispose();
  }, { scope: 'worker' }],

  seededOrderId: async ({ apiClient }, use) => {
    const res = await apiClient.post('/orders', { data: { sku: 'VANG-01', qty: 1 } });
    const { id } = await res.json();
    await use(id);
    await apiClient.delete(\`/orders/\${id}\`);
  },
});

export { expect };`,
        pitfalls: [
          "Mutating shared state inside a worker-scoped fixture across tests running on the same worker.",
          "Forgetting to dispose `APIRequestContext` or close resources after `await use(...)`."
        ],
        howToAnswer: "Frame fixtures as 'dependency injection for tests.' Explain the 3 wins: lazy initialization, guaranteed teardown even on failure, and clean TypeScript typing via `base.extend<TestFixtures, WorkerFixtures>()`. Give a concrete example of seeding test data via API in a test-scoped fixture while keeping the authenticated API client worker-scoped.",
        followUps: [
          "What does `{ auto: true }` do on a fixture?",
          "How do you override a built-in fixture like `page`?"
        ]
      },
      {
        id: "2026-12-11-q3",
        tag: "Auth & Performance",
        difficulty: "Senior (5-6 yrs)",
        sources: ["TestLeaf", "NareshIT", "Medium"],
        question: "How do you reuse authentication state (storageState) across parallel workers without logging in through the UI before every test, and how do you handle token expiration?",
        whyAsked: "UI login before every test is the #1 bottleneck in slow regression suites. Senior SDETs optimize setup time while keeping multi-role tests isolated.",
        conceptBrief: "• What: Saving a logged-in browser's cookies and localStorage into a JSON file.\n• Why: Logging in via UI before 500 tests wastes hours; reusing auth state cuts suite time dramatically.\n• How: A setup project logs in once, calls `storageState({ path })`, and all other tests load that JSON file automatically.",
        technicalAnswer: "Use a dedicated Setup Project (`testMatch: /.*\\.setup\\.ts/`) in `playwright.config.ts` that logs in once (ideally via API `request.post('/login')` or UI if SSO/MFA requires it), saves cookies and `localStorage` via `page.context().storageState({ path: authFile })`, and passes `storageState: authFile` to dependent browser projects. For multi-role suites (Admin vs. Investor), save separate files per role. For short-lived JWTs, check token expiry in a worker-scoped fixture and refresh programmatically.",
        code: `// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  projects: [
    { name: 'setup', testMatch: /.*\\.setup\\.ts/ },
    {
      name: 'chromium',
      use: { storageState: 'playwright/.auth/user.json' },
      dependencies: ['setup'],
    },
  ],
});`,
        pitfalls: [
          "Committing `.auth/*.json` session files to Git.",
          "Sharing one `storageState` across tests that mutate user-level profile settings or log out."
        ],
        howToAnswer: "Explain the setup-project pattern first, then highlight the edge case that separates seniors from mid-level engineers: 'If a test explicitly tests Logout or mutates user preferences, it invalidates the server-side session for other workers—so for those specs we override `test.use({ storageState: { cookies: [], origins: [] } })` or use a fresh per-worker account.'",
        followUps: [
          "How do you handle SSO / OAuth2 / MFA in automated CI pipelines?",
          "What if your app stores auth in sessionStorage instead of localStorage?"
        ]
      },
      {
        id: "2026-12-11-q4",
        tag: "Network & API Mocking",
        difficulty: "Senior (5-6 yrs)",
        sources: ["RahulShettyAcademy", "TestDino", "GitHub"],
        question: "How do you intercept and dynamically modify an API response in Playwright, and when should you mock vs. hit the real backend?",
        whyAsked: "Tests strategic judgment on test pyramid balance plus hands-on mastery of `page.route()` and `route.fetch()`.",
        conceptBrief: "• What: Intercepting browser HTTP/GraphQL requests mid-flight using `page.route()`.\n• Why: Lets you test error states (500/429), slow networks, or edge cases without waiting on or breaking real backend data.\n• How: Register a URL pattern with `page.route()`, then either return fake JSON (`route.fulfill`), modify the real response (`route.fetch` + `fulfill`), or let it pass (`route.continue`).",
        technicalAnswer: "Hit real APIs for core E2E smoke and contract-critical journeys; mock with `page.route()` for deterministic negative testing (500/429 errors, timeouts), third-party dependencies (payment/market-data feeds), or edge-case states hard to reproduce in staging. Use `route.fetch()` when you want the real server payload with only one or two fields mutated dynamically.",
        code: `await page.route('**/api/v1/portfolio', async (route) => {
  const response = await route.fetch();
  const body = await response.json();
  body.accountStatus = 'RESTRICTED';
  await route.fulfill({ response, json: body });
});`,
        pitfalls: [
          "Over-mocking E2E suites so completely that backend breaking changes slip into production.",
          "Forgetting `route.continue()` in conditional handlers (like GraphQL operationName filters), causing requests to hang."
        ],
        howToAnswer: "Tie this directly to your API testing background: 'At Vanguard I built a 120+ endpoint RestAssured suite, so I treat UI mocking carefully. I keep core happy paths hitting real staging APIs, and use `page.route()` with `route.fetch()` specifically for negative states like restricted accounts or 503 retries—so we get realistic schemas without brittle static fixtures.'",
        followUps: [
          "How would you intercept a specific GraphQL mutation while letting all other queries pass through?",
          "How do you use HAR files (`routeFromHAR`) in Playwright?"
        ]
      },
      {
        id: "2026-12-11-q5",
        tag: "Flaky Tests & Debugging",
        difficulty: "Senior (5-6 yrs)",
        sources: ["Medium", "TheTestingAcademy", "TestLeaf"],
        question: "Playwright has built-in auto-waiting and web-first assertions. Why do tests still flake in CI, and how do you systematically eliminate them?",
        whyAsked: "Keeping CI green at scale is one of the top responsibilities of a Senior QA Engineer.",
        conceptBrief: "• What: Making tests deterministic when async UI rendering, APIs, and parallel workers run together.\n• Why: Flaky tests destroy team trust in CI and waste hours on false failures.\n• How: Pair web-first retrying assertions (`expect(loc).toBeVisible()`) with explicit network waits (`waitForResponse`), isolated test data, and Trace Viewer (`trace: 'on-first-retry'`).",
        technicalAnswer: "Auto-waiting checks DOM actionability (visible, stable, enabled, receives events), NOT whether React/Angular hydration completed or whether an async background fetch settled. Common CI flake causes: (1) network race conditions after a click, (2) shared test data collisions across parallel workers, and (3) local vs. Linux CI container drift (fonts, viewport, CPU throttling). Fix with `Promise.all([page.waitForResponse(...), click()])`, web-first assertions (`toBeVisible`, `toHaveText`), unique per-worker data, official Playwright Docker images, and `trace: 'on-first-retry'`.",
        code: `// Synchronizing UI click with backend response without waitForTimeout
const [response] = await Promise.all([
  page.waitForResponse((res) => res.url().includes('/api/orders') && res.status() === 201),
  page.getByRole('button', { name: 'Submit Order' }).click(),
]);
expect(response.ok()).toBeTruthy();`,
        pitfalls: [
          "Using `page.waitForTimeout()` or `{ force: true }` to mask timing issues.",
          "Using non-retrying assertions like `expect(await locator.isVisible()).toBe(true)` instead of `await expect(locator).toBeVisible()`."
        ],
        howToAnswer: "Structure your answer in 3 layers: 1) Explain what auto-waiting actually checks vs. hydration/network races. 2) Walk through your debugging workflow using Playwright Trace Viewer (`playwright show-trace trace.zip`) to inspect DOM snapshots + network waterfall. 3) Mention banning `waitForTimeout` and `{ force: true }` in PR code reviews—connecting to your experience enforcing Git code review workflows for 8 engineers.",
        followUps: [
          "What is the difference between `expect(await el.textContent()).toBe('x')` and `await expect(el).toHaveText('x')`?",
          "How does Playwright's Strict Mode prevent false positives?"
        ]
      },
      {
        id: "2026-12-11-q6",
        tag: "CI/CD & Sharding",
        difficulty: "Senior (5-6 yrs)",
        sources: ["Playwright Docs", "TestDino", "GitHub"],
        question: "How do you scale a 500+ test Playwright suite in GitHub Actions or Jenkins using sharding, and how do you merge reports across shards?",
        whyAsked: "Tests real-world DevOps/CI ownership and distributed execution knowledge.",
        conceptBrief: "• What: Splitting one large test suite across multiple separate CI machines (runners) at the same time.\n• Why: 1 machine running 500 tests might take 40 mins; 4 shards running 125 tests each finish in ~10 mins.\n• How: Run `npx playwright test --shard=1/4` ... `4/4` on 4 CI runners outputting Blob reports, then combine them into one HTML report using `npx playwright merge-reports`.",
        technicalAnswer: "Use Playwright's `--shard=index/total` flag across a CI matrix (e.g., 4 parallel Linux runners). Each shard outputs a Blob report (`reporter: [['blob']]`) as a CI artifact. A final `merge-reports` job downloads all blob artifacts and runs `npx playwright merge-reports --reporter=html ./all-blob-reports` to produce one unified report.",
        code: `# GitHub Actions sharding + merge pattern
- name: Run shard
  run: npx playwright test --shard=\${{ matrix.shardIndex }}/\${{ matrix.shardTotal }}
  env:
    PLAYWRIGHT_BLOB_OUTPUT_NAME: blob-report-\${{ matrix.shardIndex }}.zip

# In final merge job:
- name: Merge reports
  run: npx playwright merge-reports --reporter=html ./all-blob-reports`,
        pitfalls: [
          "Trying to manually stitch HTML reports from each shard instead of using Blob Reporter + `merge-reports`.",
          "Running `fullyParallel: false` with few files, causing uneven shard distribution."
        ],
        howToAnswer: "Connect directly to your CI/CD track record: 'At Infosys, I integrated our regression suite into Jenkins and GitHub Actions for nightly and parallel runs, cutting manual release validation by 40%. In Playwright, I pair matrix sharding (`--shard=1/4`) with the Blob Reporter and a downstream `merge-reports` job so the team still gets a single unified HTML/Allure report and Trace links.'",
        followUps: [
          "How do retries interact with sharding?",
          "How do you handle tests that must run serially within a sharded suite?"
        ]
      },
      {
        id: "2026-12-11-q7",
        tag: "Accessibility (WCAG 2.1)",
        difficulty: "Senior (5-6 yrs)",
        sources: ["Playwright Docs", "Deque", "Medium"],
        question: "How do you automate WCAG 2.1 accessibility checks inside Playwright TypeScript tests?",
        whyAsked: "Differentiates senior QA engineers in regulated industries (finance, healthcare) and aligns directly with your resume.",
        conceptBrief: "• What: Automated scanning of rendered pages against WCAG 2.1 accessibility rules (contrast, ARIA, labels, keyboard structure).\n• Why: Catches compliance defects early in CI instead of late manual audits.\n• How: Run `new AxeBuilder({ page }).withTags(['wcag21aa']).analyze()` inside Playwright tests and assert `violations` is empty.",
        technicalAnswer: "Combine Playwright's semantic role-based locators (`getByRole`, `getByLabel`)—which naturally validate accessible names and roles—with `@axe-core/playwright` (`AxeBuilder`) in CI to catch WCAG 2.1 AA violations (contrast, missing ARIA labels, heading hierarchy) on key views and modal states.",
        code: `import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

test('dashboard meets WCAG 2.1 AA', async ({ page }) => {
  await page.goto('/dashboard');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});`,
        pitfalls: [
          "Assuming automated Axe scans cover 100% of accessibility (keyboard trap, focus order, and screen-reader announcements still need targeted tests/manual JAWS/NVDA checks)."
        ],
        howToAnswer: "This is your differentiator! Say: 'At Vanguard, I ran AXE and JAWS audits that caught 25+ accessibility defects per release cycle. In Playwright, I shift that left by embedding `@axe-core/playwright` into component/page smoke tests and enforcing `getByRole`/`getByLabel` locators—while still validating keyboard navigation and screen-reader behavior for critical flows.'",
        followUps: [
          "How do you fail a build only on 'critical' or 'serious' violations while logging 'minor' ones?",
          "How do you test keyboard-only navigation and focus management in Playwright?"
        ]
      }
    ]
  }
];
