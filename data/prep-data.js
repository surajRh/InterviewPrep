window.PREP_DAYS = [
  {
    "date": "2026-12-11",
    "dayNumber": 1,
    "title": "Playwright Architecture, Fixtures, Auth, Mocking, Flakiness & CI Sharding",
    "summary": "Core senior-level foundations for transitioning from Selenium/Java to Playwright + TypeScript at enterprise scale.",
    "coachTip": "Honest Transition Strategy & Mini-Lab: Never fake years of Playwright—own your 5+ years of Selenium/Java architecture at Vanguard while proving hands-on Playwright mastery today. Today's 20-min mini-lab: initialize a fresh Playwright TS project (`npm init playwright@latest`), write 1 custom worker-scoped fixture, intercept 1 API call with `page.route()`, and inspect a failure in `npx playwright show-trace`.",
    "questions": [
      {
        "id": "2026-12-11-q1",
        "tag": "Architecture & Migration",
        "difficulty": "Senior (5-6 yrs)",
        "sources": [
          "InterviewBit",
          "TheTestingAcademy",
          "Medium"
        ],
        "question": "How does Playwright's architecture differ from Selenium WebDriver, and how would you lead a migration from a 400+ test Selenium/Java/Cucumber framework to Playwright + TypeScript?",
        "whyAsked": "Evaluates whether you understand protocol-level differences (WebSocket vs. HTTP W3C) and can plan an incremental enterprise migration without halting product releases.",
        "conceptBrief": "• What: Browser communication protocol (WebSocket vs. HTTP) + BrowserContext (lightweight isolated browser sessions).\n• Why: Eliminates per-command HTTP latency and lets one browser run many isolated tests fast.\n• How: Playwright keeps a persistent WebSocket open to the browser and spins up milliseconds-fast BrowserContexts instead of launching new browser processes.",
        "technicalAnswer": "Selenium sends each command as a separate HTTP request over the W3C WebDriver protocol. Playwright maintains a persistent, bi-directional WebSocket connection to the browser, enabling event-driven auto-waiting, native network interception, and lightweight BrowserContexts (isolated incognito-like sessions created in milliseconds).\n\nFor a 400+ test migration: avoid a big-bang rewrite. Run Playwright alongside Selenium in CI, migrate smoke and high-flake journeys first, replace Cucumber feature files with structured TypeScript test.describe + test.step blocks (unless non-technical stakeholders strictly require Gherkin), and move API setup/teardown into Playwright's APIRequestContext.",
        "code": "// Replacing verbose Cucumber/Selenium setup with clean Playwright test.step\nimport { test, expect } from '@playwright/test';\n\ntest.describe('Portfolio Dashboard @smoke', () => {\n  test('displays updated holdings after trade settlement', async ({ page }) => {\n    await test.step('Navigate to portfolio overview', async () => {\n      await page.goto('/portfolio');\n      await expect(page.getByRole('heading', { name: 'Holdings' })).toBeVisible();\n    });\n\n    await test.step('Verify settled position row', async () => {\n      const row = page.getByRole('row', { name: /VTI/i });\n      await expect(row).toContainText('Settled');\n    });\n  });\n});",
        "pitfalls": [
          "Trying to 1:1 port Cucumber step definitions into Playwright instead of adopting native fixtures and Page Objects.",
          "Rewriting all 400 tests at once instead of strangler-fig migration in CI."
        ],
        "howToAnswer": "Start with the architecture contrast in 20 seconds (persistent WebSocket + BrowserContexts vs. stateless HTTP WebDriver). Then immediately pivot to your Vanguard experience: 'At Infosys on the Vanguard project, I owned a 400+ test Selenium/Cucumber/Java suite and spearheaded migrating legacy components to Playwright using AI-assisted workflows like Copilot and Claude, cutting modernization effort by 40%. Here is the phased rollout I used...'",
        "followUps": [
          "When would you still keep Cucumber/BDD with Playwright?",
          "How do BrowserContexts improve parallelization memory footprint compared to Selenium Grid?"
        ]
      },
      {
        "id": "2026-12-11-q2",
        "tag": "Fixtures & TypeScript",
        "difficulty": "Senior (5-6 yrs)",
        "sources": [
          "Playwright Docs",
          "TestDino",
          "Medium"
        ],
        "question": "Why does Playwright recommend custom fixtures over beforeEach/afterEach hooks, and how do you implement a worker-scoped TypeScript fixture?",
        "whyAsked": "At 5-6 years, you are expected to design the dependency-injection layer of the test runner so parallel tests never leak mutable state.",
        "conceptBrief": "• What: Reusable, isolated setup/teardown blocks injected into tests on demand.\n• Why: Unlike beforeEach/afterEach, fixtures only run when a test asks for them and never share mutable global variables.\n• How: Extend Playwright's `test` with `base.extend()`, do setup before `await use(value)`, and cleanup after `await use(value)`.",
        "technicalAnswer": "Traditional hooks are eager (they run even if a test doesn't need them) and rely on shared mutable variables that break under parallel execution. Playwright fixtures are lazy-loaded, composable, and encapsulate setup + teardown around `await use(...)`. Test-scoped fixtures (`scope: 'test'`) run per test; worker-scoped fixtures (`scope: 'worker'`) run once per worker process (ideal for DB seeding, API clients, or auth tokens).",
        "code": "import { test as base, expect, APIRequestContext } from '@playwright/test';\n\ntype WorkerFixtures = {\n  apiClient: APIRequestContext;\n};\n\ntype TestFixtures = {\n  seededOrderId: string;\n};\n\nexport const test = base.extend<TestFixtures, WorkerFixtures>({\n  apiClient: [async ({ playwright }, use) => {\n    const context = await playwright.request.newContext({\n      baseURL: process.env.API_BASE_URL,\n      extraHTTPHeaders: { Authorization: `Bearer ${process.env.API_TOKEN}` },\n    });\n    await use(context);\n    await context.dispose();\n  }, { scope: 'worker' }],\n\n  seededOrderId: async ({ apiClient }, use) => {\n    const res = await apiClient.post('/orders', { data: { sku: 'VANG-01', qty: 1 } });\n    const { id } = await res.json();\n    await use(id);\n    await apiClient.delete(`/orders/${id}`);\n  },\n});\n\nexport { expect };",
        "pitfalls": [
          "Mutating shared state inside a worker-scoped fixture across tests running on the same worker.",
          "Forgetting to dispose `APIRequestContext` or close resources after `await use(...)`."
        ],
        "howToAnswer": "Frame fixtures as 'dependency injection for tests.' Explain the 3 wins: lazy initialization, guaranteed teardown even on failure, and clean TypeScript typing via `base.extend<TestFixtures, WorkerFixtures>()`. Give a concrete example of seeding test data via API in a test-scoped fixture while keeping the authenticated API client worker-scoped.",
        "followUps": [
          "What does `{ auto: true }` do on a fixture?",
          "How do you override a built-in fixture like `page`?"
        ]
      },
      {
        "id": "2026-12-11-q3",
        "tag": "Auth & Performance",
        "difficulty": "Senior (5-6 yrs)",
        "sources": [
          "TestLeaf",
          "NareshIT",
          "Medium"
        ],
        "question": "How do you reuse authentication state (storageState) across parallel workers without logging in through the UI before every test, and how do you handle token expiration?",
        "whyAsked": "UI login before every test is the #1 bottleneck in slow regression suites. Senior SDETs optimize setup time while keeping multi-role tests isolated.",
        "conceptBrief": "• What: Saving a logged-in browser's cookies and localStorage into a JSON file.\n• Why: Logging in via UI before 500 tests wastes hours; reusing auth state cuts suite time dramatically.\n• How: A setup project logs in once, calls `storageState({ path })`, and all other tests load that JSON file automatically.",
        "technicalAnswer": "Use a dedicated Setup Project (`testMatch: /.*\\.setup\\.ts/`) in `playwright.config.ts` that logs in once (ideally via API `request.post('/login')` or UI if SSO/MFA requires it), saves cookies and `localStorage` via `page.context().storageState({ path: authFile })`, and passes `storageState: authFile` to dependent browser projects. For multi-role suites (Admin vs. Investor), save separate files per role. For short-lived JWTs, check token expiry in a worker-scoped fixture and refresh programmatically.",
        "code": "// playwright.config.ts\nimport { defineConfig } from '@playwright/test';\n\nexport default defineConfig({\n  projects: [\n    { name: 'setup', testMatch: /.*\\.setup\\.ts/ },\n    {\n      name: 'chromium',\n      use: { storageState: 'playwright/.auth/user.json' },\n      dependencies: ['setup'],\n    },\n  ],\n});",
        "pitfalls": [
          "Committing `.auth/*.json` session files to Git.",
          "Sharing one `storageState` across tests that mutate user-level profile settings or log out."
        ],
        "howToAnswer": "Explain the setup-project pattern first, then highlight the edge case that separates seniors from mid-level engineers: 'If a test explicitly tests Logout or mutates user preferences, it invalidates the server-side session for other workers—so for those specs we override `test.use({ storageState: { cookies: [], origins: [] } })` or use a fresh per-worker account.'",
        "followUps": [
          "How do you handle SSO / OAuth2 / MFA in automated CI pipelines?",
          "What if your app stores auth in sessionStorage instead of localStorage?"
        ]
      },
      {
        "id": "2026-12-11-q4",
        "tag": "Network & API Mocking",
        "difficulty": "Senior (5-6 yrs)",
        "sources": [
          "RahulShettyAcademy",
          "TestDino",
          "GitHub"
        ],
        "question": "How do you intercept and dynamically modify an API response in Playwright, and when should you mock vs. hit the real backend?",
        "whyAsked": "Tests strategic judgment on test pyramid balance plus hands-on mastery of `page.route()` and `route.fetch()`.",
        "conceptBrief": "• What: Intercepting browser HTTP/GraphQL requests mid-flight using `page.route()`.\n• Why: Lets you test error states (500/429), slow networks, or edge cases without waiting on or breaking real backend data.\n• How: Register a URL pattern with `page.route()`, then either return fake JSON (`route.fulfill`), modify the real response (`route.fetch` + `fulfill`), or let it pass (`route.continue`).",
        "technicalAnswer": "Hit real APIs for core E2E smoke and contract-critical journeys; mock with `page.route()` for deterministic negative testing (500/429 errors, timeouts), third-party dependencies (payment/market-data feeds), or edge-case states hard to reproduce in staging. Use `route.fetch()` when you want the real server payload with only one or two fields mutated dynamically.",
        "code": "await page.route('**/api/v1/portfolio', async (route) => {\n  const response = await route.fetch();\n  const body = await response.json();\n  body.accountStatus = 'RESTRICTED';\n  await route.fulfill({ response, json: body });\n});",
        "pitfalls": [
          "Over-mocking E2E suites so completely that backend breaking changes slip into production.",
          "Forgetting `route.continue()` in conditional handlers (like GraphQL operationName filters), causing requests to hang."
        ],
        "howToAnswer": "Tie this directly to your API testing background: 'At Vanguard I built a 120+ endpoint RestAssured suite, so I treat UI mocking carefully. I keep core happy paths hitting real staging APIs, and use `page.route()` with `route.fetch()` specifically for negative states like restricted accounts or 503 retries—so we get realistic schemas without brittle static fixtures.'",
        "followUps": [
          "How would you intercept a specific GraphQL mutation while letting all other queries pass through?",
          "How do you use HAR files (`routeFromHAR`) in Playwright?"
        ]
      },
      {
        "id": "2026-12-11-q5",
        "tag": "Flaky Tests & Debugging",
        "difficulty": "Senior (5-6 yrs)",
        "sources": [
          "Medium",
          "TheTestingAcademy",
          "TestLeaf"
        ],
        "question": "Playwright has built-in auto-waiting and web-first assertions. Why do tests still flake in CI, and how do you systematically eliminate them?",
        "whyAsked": "Keeping CI green at scale is one of the top responsibilities of a Senior QA Engineer.",
        "conceptBrief": "• What: Making tests deterministic when async UI rendering, APIs, and parallel workers run together.\n• Why: Flaky tests destroy team trust in CI and waste hours on false failures.\n• How: Pair web-first retrying assertions (`expect(loc).toBeVisible()`) with explicit network waits (`waitForResponse`), isolated test data, and Trace Viewer (`trace: 'on-first-retry'`).",
        "technicalAnswer": "Auto-waiting checks DOM actionability (visible, stable, enabled, receives events), NOT whether React/Angular hydration completed or whether an async background fetch settled. Common CI flake causes: (1) network race conditions after a click, (2) shared test data collisions across parallel workers, and (3) local vs. Linux CI container drift (fonts, viewport, CPU throttling). Fix with `Promise.all([page.waitForResponse(...), click()])`, web-first assertions (`toBeVisible`, `toHaveText`), unique per-worker data, official Playwright Docker images, and `trace: 'on-first-retry'`.",
        "code": "// Synchronizing UI click with backend response without waitForTimeout\nconst [response] = await Promise.all([\n  page.waitForResponse((res) => res.url().includes('/api/orders') && res.status() === 201),\n  page.getByRole('button', { name: 'Submit Order' }).click(),\n]);\nexpect(response.ok()).toBeTruthy();",
        "pitfalls": [
          "Using `page.waitForTimeout()` or `{ force: true }` to mask timing issues.",
          "Using non-retrying assertions like `expect(await locator.isVisible()).toBe(true)` instead of `await expect(locator).toBeVisible()`."
        ],
        "howToAnswer": "Structure your answer in 3 layers: 1) Explain what auto-waiting actually checks vs. hydration/network races. 2) Walk through your debugging workflow using Playwright Trace Viewer (`playwright show-trace trace.zip`) to inspect DOM snapshots + network waterfall. 3) Mention banning `waitForTimeout` and `{ force: true }` in PR code reviews—connecting to your experience enforcing Git code review workflows for 8 engineers.",
        "followUps": [
          "What is the difference between `expect(await el.textContent()).toBe('x')` and `await expect(el).toHaveText('x')`?",
          "How does Playwright's Strict Mode prevent false positives?"
        ]
      },
      {
        "id": "2026-12-11-q6",
        "tag": "CI/CD & Sharding",
        "difficulty": "Senior (5-6 yrs)",
        "sources": [
          "Playwright Docs",
          "TestDino",
          "GitHub"
        ],
        "question": "How do you scale a 500+ test Playwright suite in GitHub Actions or Jenkins using sharding, and how do you merge reports across shards?",
        "whyAsked": "Tests real-world DevOps/CI ownership and distributed execution knowledge.",
        "conceptBrief": "• What: Splitting one large test suite across multiple separate CI machines (runners) at the same time.\n• Why: 1 machine running 500 tests might take 40 mins; 4 shards running 125 tests each finish in ~10 mins.\n• How: Run `npx playwright test --shard=1/4` ... `4/4` on 4 CI runners outputting Blob reports, then combine them into one HTML report using `npx playwright merge-reports`.",
        "technicalAnswer": "Use Playwright's `--shard=index/total` flag across a CI matrix (e.g., 4 parallel Linux runners). Each shard outputs a Blob report (`reporter: [['blob']]`) as a CI artifact. A final `merge-reports` job downloads all blob artifacts and runs `npx playwright merge-reports --reporter=html ./all-blob-reports` to produce one unified report.",
        "code": "# GitHub Actions sharding + merge pattern\n- name: Run shard\n  run: npx playwright test --shard=${{ matrix.shardIndex }}/${{ matrix.shardTotal }}\n  env:\n    PLAYWRIGHT_BLOB_OUTPUT_NAME: blob-report-${{ matrix.shardIndex }}.zip\n\n# In final merge job:\n- name: Merge reports\n  run: npx playwright merge-reports --reporter=html ./all-blob-reports",
        "pitfalls": [
          "Trying to manually stitch HTML reports from each shard instead of using Blob Reporter + `merge-reports`.",
          "Running `fullyParallel: false` with few files, causing uneven shard distribution."
        ],
        "howToAnswer": "Connect directly to your CI/CD track record: 'At Infosys, I integrated our regression suite into Jenkins and GitHub Actions for nightly and parallel runs, cutting manual release validation by 40%. In Playwright, I pair matrix sharding (`--shard=1/4`) with the Blob Reporter and a downstream `merge-reports` job so the team still gets a single unified HTML/Allure report and Trace links.'",
        "followUps": [
          "How do retries interact with sharding?",
          "How do you handle tests that must run serially within a sharded suite?"
        ]
      },
      {
        "id": "2026-12-11-q7",
        "tag": "Accessibility (WCAG 2.1)",
        "difficulty": "Senior (5-6 yrs)",
        "sources": [
          "Playwright Docs",
          "Deque",
          "Medium"
        ],
        "question": "How do you automate WCAG 2.1 accessibility checks inside Playwright TypeScript tests?",
        "whyAsked": "Differentiates senior QA engineers in regulated industries (finance, healthcare) and aligns directly with your resume.",
        "conceptBrief": "• What: Automated scanning of rendered pages against WCAG 2.1 accessibility rules (contrast, ARIA, labels, keyboard structure).\n• Why: Catches compliance defects early in CI instead of late manual audits.\n• How: Run `new AxeBuilder({ page }).withTags(['wcag21aa']).analyze()` inside Playwright tests and assert `violations` is empty.",
        "technicalAnswer": "Combine Playwright's semantic role-based locators (`getByRole`, `getByLabel`)—which naturally validate accessible names and roles—with `@axe-core/playwright` (`AxeBuilder`) in CI to catch WCAG 2.1 AA violations (contrast, missing ARIA labels, heading hierarchy) on key views and modal states.",
        "code": "import AxeBuilder from '@axe-core/playwright';\nimport { test, expect } from '@playwright/test';\n\ntest('dashboard meets WCAG 2.1 AA', async ({ page }) => {\n  await page.goto('/dashboard');\n  const results = await new AxeBuilder({ page })\n    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])\n    .analyze();\n  expect(results.violations).toEqual([]);\n});",
        "pitfalls": [
          "Assuming automated Axe scans cover 100% of accessibility (keyboard trap, focus order, and screen-reader announcements still need targeted tests/manual JAWS/NVDA checks)."
        ],
        "howToAnswer": "This is your differentiator! Say: 'At Vanguard, I ran AXE and JAWS audits that caught 25+ accessibility defects per release cycle. In Playwright, I shift that left by embedding `@axe-core/playwright` into component/page smoke tests and enforcing `getByRole`/`getByLabel` locators—while still validating keyboard navigation and screen-reader behavior for critical flows.'",
        "followUps": [
          "How do you fail a build only on 'critical' or 'serious' violations while logging 'minor' ones?",
          "How do you test keyboard-only navigation and focus management in Playwright?"
        ]
      }
    ]
  },
  {
    "date": "2026-12-12",
    "dayNumber": 2,
    "title": "Browser vs BrowserContext vs Page Isolation & TypeScript Strict Typing",
    "summary": "Master Playwright's execution model hierarchy and TypeScript typing fundamentals for robust SDET architecture.",
    "coachTip": "Spend 20 mins writing a custom TypeScript interface for a Page Object Model that strictly types your locator properties and API request payloads. In interviews, emphasize that your 5+ years of Selenium experience taught you the cost of unmanaged shared driver states, making Playwright's isolated BrowserContext architecture a natural upgrade.",
    "questions": [
      {
        "id": "2026-12-12-q1",
        "tag": "Playwright Architecture",
        "difficulty": "Easy",
        "sources": [
          "Playwright Official Docs",
          "StackOverflow SDET Discussions"
        ],
        "question": "What is the structural relationship and isolation difference between Browser, BrowserContext, and Page in Playwright?",
        "whyAsked": "Interviewers test your fundamental understanding of Playwright's concurrent execution model compared to traditional Selenium WebDriver sessions.",
        "conceptBrief": "• What: Browser is the top-level instance (Chromium/Firefox/WebKit). BrowserContext is an isolated incognito-like profile session. Page is a single tab/window within a context.\n• Why: Enables parallel execution, separate cookie/session stores, and zero cross-contamination without launching multiple browser binaries.\n• How: Create multiple independent contexts from a single browser instance for multi-tenant or multi-user parallel test scenarios.",
        "technicalAnswer": "A Browser instance represents the browser binary. A BrowserContext is an isolated session equivalent to an incognito profile, having its own cookies, localStorage, and permissions. A Page is a tab inside a BrowserContext. Multiple independent contexts can run concurrently within the same browser instance, drastically reducing resource consumption compared to Selenium where each WebDriver instance spun up a separate browser process.",
        "code": "const browser = await chromium.launch();\n// Context 1: Admin user session\nconst adminContext = await browser.newContext();\nconst adminPage = await adminContext.newPage();\n\n// Context 2: Regular user session (completely isolated cookies/storage)\nconst userContext = await browser.newContext();\nconst userPage = await userContext.newPage();",
        "pitfalls": [
          "Sharing a single BrowserContext across independent tests leading to state leakage.",
          "Confusing browser-level settings with context-level settings like geolocation or viewport."
        ],
        "howToAnswer": "At Vanguard and Infosys, managing isolated sessions in Selenium required complex teardowns or separate driver initializations. In Playwright, I leverage BrowserContext for lightweight, parallel, zero-state-leak test execution. A single browser instance spawns multiple isolated contexts, which is far more efficient for testing multi-role workflows like admin versus regular user side-by-side.",
        "followUps": [
          "How do you handle setting geolocation or proxy settings at the BrowserContext level?",
          "What happens to underlying pages when you call context.close()?"
        ]
      },
      {
        "id": "2026-12-12-q2",
        "tag": "Playwright Locators & Strict Mode",
        "difficulty": "Easy",
        "sources": [
          "GitHub Discussions",
          "Frontend Masters Playwright"
        ],
        "question": "How does Playwright's strict mode locator mechanism handle multiple matching elements, and how do you configure or bypass it?",
        "whyAsked": "Checks your mastery over flaky locator strategies and Playwright's built-in safeguards against ambiguous element selection.",
        "conceptBrief": "• What: Strict mode throws an error if a locator resolves to more than one element.\n• Why: Prevents silent failures where tests interact with the wrong DOM element.\n• How: Refine the locator using filtering or use `.first()`, `.last()`, or `.nth()` intentionally when dealing with lists.",
        "technicalAnswer": "Playwright locators are strict by default. If a selector matches multiple elements, any action or assertion thrown on that locator will throw an explicit StrictModeViolation error rather than implicitly interacting with the first matching DOM node (as Selenium often did). You can explicitly narrow down using `.filter()`, or explicitly handle collections using `.first()`, `.last()`, or `.nth(index)`.",
        "code": "// Throws strict mode violation if multiple items exist\nconst row = page.getByRole('row').filter({ hasText: 'Transaction #4092' });\n\n// Explicitly accessing the first matching element in a list\nconst firstItem = page.locator('.list-item').first();",
        "pitfalls": [
          "Using `.first()` blindly everywhere instead of writing precise, semantic user-facing locators.",
          "Relying on brittle CSS/XPath indexes instead of `getByRole` or `getByText` with filtering."
        ],
        "howToAnswer": "Strict mode is one of my favorite features when transitioning from Selenium. In Selenium, finding multiple elements often resulted in silent bugs where the test interacted with the wrong row. Playwright forces us to write deterministic locators. When dealing with dynamic lists, I combine `getByRole` with `.filter({ hasText: ... })` to maintain strictness without sacrificing flexibility.",
        "followUps": [
          "Can you globally disable strict mode in Playwright config?",
          "How do you assert that a list contains exactly 5 items using strict mode rules?"
        ]
      },
      {
        "id": "2026-12-12-q3",
        "tag": "TypeScript & Async/Await",
        "difficulty": "Medium",
        "sources": [
          "TypeScript Handbook",
          "Medium Playwright TS Guide"
        ],
        "question": "Explain how TypeScript handles Promise typing in asynchronous Playwright test functions, and how you type a custom Page Object Model method returning a Promise.",
        "whyAsked": "Evaluates your transition from Java/Selenium to TypeScript and your grasp of asynchronous JavaScript execution models.",
        "conceptBrief": "• What: Every Playwright action is asynchronous and returns a `Promise<T>`.\n• Why: TypeScript's type system enforces handling these promises correctly using `async/await` and explicit return types.\n• How: Use generic `Promise<void>` or `Promise<boolean>` annotations on POM class methods.",
        "technicalAnswer": "Playwright methods return Promises. In TypeScript, functions performing asynchronous UI interactions must be marked `async` and explicitly typed with their resolved return types (e.g., `Promise<void>` for actions, `Promise<string>` for text extraction). TypeScript's type inference handles most local variables, but explicit return types on POM methods ensure clean API contracts across test suites.",
        "code": "export class LoginPage {\n  constructor(private page: Page) {}\n\n  async login(username: string, password: string): Promise<void> {\n    await this.page.getByLabel('Username').fill(username);\n    await this.page.getByLabel('Password').fill(password);\n    await this.page.getByRole('button', { name: 'Sign In' }).click();\n  }\n\n  async getErrorMessage(): Promise<string | null> {\n    return await this.page.locator('.error-banner').textContent();\n  }\n}",
        "pitfalls": [
          "Forgetting the `await` keyword before async calls, causing tests to pass prematurely or fail intermittently.",
          "Returning raw `Promise` objects without unwrapping or typing them correctly in helper classes."
        ],
        "howToAnswer": "Coming from Java where execution was synchronous thread-blocking, moving to JavaScript's asynchronous event loop required discipline. With TypeScript, I explicitly type all POM methods as `Promise<void>` or `Promise<string>`. This prevents unhandled promise rejections and gives our AI-driven test generators and CI pipelines strict type safety.",
        "followUps": [
          "How do you handle parallel asynchronous executions using `Promise.all` in Playwright?",
          "What is the difference between typing a variable as `any` vs `unknown` in TypeScript?"
        ]
      },
      {
        "id": "2026-12-12-q4",
        "tag": "TypeScript Generics & POM",
        "difficulty": "Medium",
        "sources": [
          "Advanced TypeScript Patterns",
          "GitHub SDET Repositories"
        ],
        "question": "How would you design a generic wrapper method in a TypeScript Page Object Model to handle dynamic form filling for different financial entity interfaces?",
        "whyAsked": "Tests advanced TypeScript generics and your ability to scale maintainable automation architectures for enterprise applications like Vanguard.",
        "conceptBrief": "• What: Generics allow reusable components to work with any data type while maintaining strict compile-time type safety.\n• Why: Avoids duplicate form-filling code across dozens of distinct financial forms.\n• How: Define an interface matching form field types and use `<T extends Record<string, any>>` in your generic POM method.",
        "technicalAnswer": "By utilizing TypeScript generics in your Page Object Model, you can create robust helper methods that accept typed data transfer objects (DTOs). This ensures that developers and SDETs cannot pass invalid property keys or wrong value types when interacting with complex forms.",
        "code": "interface FormConfig {\n  [key: string]: string | boolean;\n}\n\nexport class BasePage<T extends FormConfig> {\n  constructor(protected page: Page) {}\n\n  async fillDynamicForm(formData: T): Promise<void> {\n    for (const [key, value] of Object.entries(formData)) {\n      const locator = this.page.getByLabel(key);\n      if (typeof value === 'boolean') {\n        if (value) await locator.check();\n        else await locator.uncheck();\n      } else {\n        await locator.fill(value);\n      }\n    }\n  }\n}",
        "pitfalls": [
          "Overusing `any` inside generic constraints, defeating TypeScript's type-checking benefits.",
          "Complex nested generics that degrade code readability for junior engineers."
        ],
        "howToAnswer": "At Vanguard, we dealt with numerous complex multi-step financial forms. To avoid repetitive POM code, I implemented generic form-filling base classes using TypeScript interfaces and mapped DTOs. This enforces compile-time safety so incorrect field labels or mismatched types are caught instantly in our IDE before code ever reaches PR review or CI pipelines.",
        "followUps": [
          "How do you handle dropdown selections versus text inputs in this generic form filler?",
          "Can you use TypeScript mapped types to make all fields in an interface optional for patch-update tests?"
        ]
      },
      {
        "id": "2026-12-12-q5",
        "tag": "Playwright Auto-Waiting & Assertions",
        "difficulty": "Medium",
        "sources": [
          "Playwright Official Docs",
          "Reddit r/QualityAssurance"
        ],
        "question": "Explain Playwright's built-in auto-waiting mechanism and web-first assertions. Why do they eliminate the need for traditional explicit/implicit waits?",
        "whyAsked": "Core question for senior automation roles to verify you understand why Playwright is superior to Selenium's ExpectedConditions.",
        "conceptBrief": "• What: Playwright automatically checks actionability checks (visible, stable, enabled, editable) before interacting with elements, and assertions retry until timeout.\n• Why: Eliminates flaky `Thread.sleep()` or arbitrary WebDriverWait timeouts.\n• How: Use web-first assertions like `await expect(locator).toHaveText()` which automatically poll the DOM.",
        "technicalAnswer": "Playwright's auto-waiting performs a series of checks (attached, visible, stable, receives events, enabled) before executing any action like click or fill. Furthermore, web-first assertions (e.g., `expect(locator).toBeVisible()`) automatically retry against the DOM for the configured timeout (default 5s), removing the need for manual polling loops or `Thread.sleep` calls common in Selenium.",
        "code": "// Playwright automatically waits for the element to be visible, stable, and enabled\nawait page.getByRole('button', { name: 'Submit' }).click();\n\n// Web-first assertion automatically retries until condition is met or timeout occurs\nawait expect(page.getByTestId('success-banner')).toBeVisible({ timeout: 10000 });",
        "pitfalls": [
          "Mixing Jest/Chai non-retry assertions with Playwright locators.",
          "Setting excessively high global timeouts instead of fixing underlying asynchronous rendering bugs."
        ],
        "howToAnswer": "In Selenium, handling AJAX loading states and single-page app hydration required verbose `WebDriverWait` and custom ExpectedConditions. Playwright's actionability checks and web-first assertions changed the game. Because assertions automatically retry against the DOM, our test suites run significantly faster and flake rates dropped to near zero when we migrated our core workflows.",
        "followUps": [
          "What actionability checks does Playwright perform before clicking an element?",
          "How do you handle a scenario where an element is attached and visible, but occluded by a sticky floating header?"
        ]
      },
      {
        "id": "2026-12-12-q6",
        "tag": "Coding / JavaScript Async",
        "difficulty": "Medium",
        "sources": [
          "LeetCode JS Medium",
          "Frontend Interview Handbook"
        ],
        "question": "Write a JavaScript/TypeScript utility function that retries an async operation (like an API fetch or flaky element query) a specified number of times with an exponential backoff delay.",
        "whyAsked": "Tests your core JavaScript async/await and closure mechanics often evaluated in SDET coding rounds.",
        "conceptBrief": "• What: Retry mechanism with escalating delays between attempts.\n• Why: Vital for handling transient network glitches or flaky third-party service responses in CI/CD.\n• How: Use a recursive `async` function with `setTimeout` wrapped in a Promise.",
        "technicalAnswer": "Implementing a custom retry utility requires an async function that catches thrown errors, checks the remaining attempts counter, calculates an exponential delay, and recursively calls itself.",
        "code": "async function retryWithBackoff<T>(\n  fn: () => Promise<T>,\n  retries: number = 3,\n  delay: number = 1000\n): Promise<T> {\n  try {\n    return await fn();\n  } catch (error) {\n    if (retries <= 0) throw error;\n    await new Promise((resolve) => setTimeout(resolve, delay));\n    return retryWithBackoff(fn, retries - 1, delay * 2);\n  }\n}",
        "pitfalls": [
          "Forgetting to return the recursive promise call, causing the function to return undefined.",
          "Infinite loops if error conditions are not properly decremented."
        ],
        "howToAnswer": "When dealing with flaky third-party integrations or unstable test environments in CI/CD pipelines, I often write or utilize exponential backoff retry utilities. This TypeScript snippet wraps any async operation, ensuring transient network blips don't cause false-positive test failures while respecting backoff intervals to prevent overloading downstream services.",
        "followUps": [
          "How would you abort the retry sequence using an AbortController?",
          "How does Playwright's built-in expect.poll() compare to this custom retry function?"
        ]
      },
      {
        "id": "2026-12-12-q7",
        "tag": "Senior SDET Leadership",
        "difficulty": "Hard",
        "sources": [
          "Engineering Management & SDET Architecture Panels"
        ],
        "question": "How do you lead a QA organization through a migration from legacy Selenium/Java/TestNG to Playwright/TypeScript without halting feature delivery or team velocity?",
        "whyAsked": "Assesses your senior-level technical leadership, risk mitigation strategy, and enterprise rollout capabilities at companies like Vanguard/Infosys.",
        "conceptBrief": "• What: Strategic, phased migration roadmap balancing technical debt reduction with ongoing sprint delivery.\n• Why: Big-bang rewrites fail; incremental adoption proves ROI early.\n• How: Dual-run critical paths, train-the-trainer workshops, shared abstraction layers, and metrics-driven success tracking.",
        "technicalAnswer": "A successful enterprise migration requires a phased strategy rather than a risky big-bang rewrite. 1) Establish a proof of concept (PoC) proving CI/CD integration, reporting, and parallel execution gains. 2) Implement a 'Strangler Fig' pattern where new features are built exclusively in Playwright while high-value regression suites in Selenium are migrated incrementally based on flakiness and maintenance cost metrics. 3) Upskill manual and Java automation engineers through internal workshops and TypeScript pairing sessions.",
        "code": "// Example CI Pipeline phase: Running Selenium & Playwright in parallel during migration\njobs:\n  regression:\n    strategy:\n      matrix:\n        framework: [selenium-java, playwright-ts]\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm test",
        "pitfalls": [
          "Attempting to rewrite 100% of legacy test cases overnight without prioritizing ROI.",
          "Failing to establish training programs for engineers transitioning from Java/Selenium to TypeScript/Playwright."
        ],
        "howToAnswer": "At Vanguard and Infosys, migrating legacy enterprise suites required careful risk management. I advocate for an incremental Strangler Fig approach. We keep stable Selenium regression suites running while building all new test coverage in Playwright/TypeScript. We track flakiness metrics and migrate legacy tests based on maintenance overhead. This maintains sprint velocity, demonstrates early ROI through faster test execution and reduced CI costs, and gives the team breathing room to upskill on TypeScript.",
        "followUps": [
          "How do you measure ROI during a framework migration?",
          "How do you handle reporting unification when both frameworks run concurrently in CI?"
        ]
      },
      {
        "id": "2026-12-12-q8",
        "tag": "Real-Life CI/CD & API Debugging",
        "difficulty": "Medium",
        "sources": [
          "Real-Life Project Experience (GitHub Actions + Gemini API)"
        ],
        "question": "Tell me about a real-life automation or CI/CD pipeline failure you debugged end-to-end (for example, handling API 404/429 errors, secrets security, and automated deployments).",
        "whyAsked": "Behavioral + technical bar-raiser question. Interviewers want proof you can diagnose real production/CI failures from logs, handle secrets safely, and build resilient fallbacks rather than giving up.",
        "conceptBrief": "• What: Systematic root-cause debugging of CI/CD pipelines (HTTP 404 model deprecation, HTTP 429 rate-limit/quota exhaustion, and encrypted secrets).\n• Why: External APIs and CI runners fail in ways local machines don't—resilient automation needs fallback paths and secure credential handling.\n• How: Inspect CI step logs, store keys in encrypted GitHub Secrets, and implement an ordered fallback loop across models/capabilities.",
        "technicalAnswer": "When automating a daily GitHub Actions + GitHub Pages pipeline that called an external LLM API, two real-world failures surfaced in CI:\n1) HTTP 404 (NOT_FOUND): The initially configured model endpoint was deprecated for new API keys.\n2) HTTP 429 (RESOURCE_EXHAUSTED): After upgrading the model, free-tier quota limits were exceeded when search grounding was enabled.\n\nResolution: Kept the API key encrypted in GitHub Repository Secrets (never committed to code or exposed in public repo logs), and refactored the Node.js runner to iterate through an ordered fallback list of models and feature flags (`useSearch: true` -> `useSearch: false`) before failing, plus resilient JSON extraction.",
        "code": "// Ordered fallback pattern for resilient CI/API integrations\nconst attempts = [\n  { model: 'gemini-2.5-flash-lite', useSearch: true },\n  { model: 'gemini-2.5-flash-lite', useSearch: false },\n  { model: 'gemini-3.5-flash-lite', useSearch: false },\n];\n\nfor (const { model, useSearch } of attempts) {\n  const res = await fetch(endpointFor(model), {\n    method: 'POST',\n    body: JSON.stringify(buildPayload(prompt, useSearch)),\n  });\n  if (res.ok) return await res.json();\n  console.warn(\`Attempt failed (\${res.status}) for \${model} search=\${useSearch}\`);\n}",
        "pitfalls": [
          "Hardcoding API keys or tokens in repo files or workflow YAML instead of encrypted CI Secrets.",
          "Assuming a single API endpoint or free-tier quota will never deprecate or throttle in unattended cron jobs."
        ],
        "howToAnswer": "Use the STAR method with your real experience: 'Situation: I built a scheduled GitHub Actions + GitHub Pages pipeline to automate daily TypeScript/Playwright prep drops. Task: Make it run unattended in the cloud while keeping my API key safe in a public repo. Action: I stored the key in encrypted GitHub Secrets, diagnosed a 404 model-deprecation error and a 429 quota-exhaustion error directly from the GitHub Actions step logs, and implemented an ordered model + feature-flag fallback loop in Node.js. Result: The pipeline went green in 29 seconds, auto-committing updates and deploying to GitHub Pages reliably every morning.'",
        "followUps": [
          "How do you ensure GitHub Secrets aren't leaked in pull requests from forks or CI logs?",
          "How would you add alerting (Slack/email) if all fallback attempts fail?"
        ]
      }
    ]
  }
];
