# Covered Playwright + TypeScript Interview Topics

Do not repeat these exact questions in future daily runs; instead, go deeper or cover new topics (e.g., TypeScript generics & strict typing for POM/APIs, `test.step` & custom reporters, visual regression & `toHaveScreenshot`, WebSockets/SSE testing, iframes & Shadow DOM, multi-tab/popup handling, memory/performance tracing with CDP, Dockerized Playwright grids, AI self-healing locators & MCP/LLM test generation).

## 2026-12-11 (Day 1)
- Playwright architecture vs. Selenium WebDriver & enterprise migration strategy
- Custom Fixtures (test-scoped vs. worker-scoped) vs. `beforeEach`/`afterEach`
- Authentication state reuse (`storageState`) & token refresh at scale
- Network interception (`page.route`), dynamic response mutation & mock vs. real API strategy
- Diagnosing & eliminating flaky tests beyond auto-waiting (hydration, race conditions, Trace Viewer)
- CI/CD sharding (`--shard`) & merging blob reports (`playwright merge-reports`)
- Automated WCAG 2.1 accessibility testing with `@axe-core/playwright`

## 2026-12-12 (Day 2)
- [Easy] What is the structural relationship and isolation difference between Browser, BrowserContext, and Page in Playwright?
- [Easy] How does Playwright's strict mode locator mechanism handle multiple matching elements, and how do you configure or bypass it?
- [Medium] Explain how TypeScript handles Promise typing in asynchronous Playwright test functions, and how you type a custom Page Object Model method returning a Promise.
- [Medium] How would you design a generic wrapper method in a TypeScript Page Object Model to handle dynamic form filling for different financial entity interfaces?
- [Medium] Explain Playwright's built-in auto-waiting mechanism and web-first assertions. Why do they eliminate the need for traditional explicit/implicit waits?
- [Medium] Write a JavaScript/TypeScript utility function that retries an async operation (like an API fetch or flaky element query) a specified number of times with an exponential backoff delay.
- [Hard] How do you lead a QA organization through a migration from legacy Selenium/Java/TestNG to Playwright/TypeScript without halting feature delivery or team velocity?
- [Medium] Real-life CI/CD & API debugging (404 deprecation, 429 quota fallback, encrypted GitHub Secrets)

## 2026-12-13 (Day 3)
- [Easy] How do you interact with elements encapsulated inside a Shadow DOM or standard iframes in Playwright, and how do built-in locators behave across shadow boundaries?
- [Medium] How can you leverage TypeScript generics to create a type-safe form filler utility method in a Page Object Model that accepts an interface matching the target form's schema?
- [Medium] How do you structure custom test steps using `test.step()` to improve Playwright HTML report readability and trace debugging in CI pipelines?
- [Medium] How does Playwright's built-in `toHaveScreenshot()` work, and how do you handle flaky visual comparisons caused by dynamic content or font rendering differences in CI?
- [Medium] Write a TypeScript utility function that takes an array of async tasks (functions returning promises) and executes them in parallel with a specified concurrency limit, returning their results.
- [Hard] As a Senior SDET leading a multi-team migration from Selenium/Java to Playwright/TypeScript, how do you handle the architectural shift in test data management and parallel execution scaling?

## 2026-12-15 (Day 4)
- [Easy] How do you handle multi-tab interactions and popup windows in Playwright using TypeScript, and why is this architecturally different from Selenium's driver.switchTo().window()?
- [Medium] How do you intercept, monitor, and mock WebSockets and Server-Sent Events (SSE) in Playwright during automated API and UI testing?
- [Medium] How can you leverage advanced TypeScript generics and mapped types to enforce strict compile-time type safety for Page Object Model form fillers?
- [Medium] How do you capture memory leaks and performance metrics in Playwright using Chrome DevTools Protocol (CDP) sessions?
- [Medium] Write a TypeScript function that implements a rate-limited task queue (worker pool) to execute an array of async functions with a maximum concurrency limit.
- [Hard] As a Senior SDET leading a multi-team migration from Selenium/Java to Playwright/TypeScript, how do you architect a phased rollout strategy that maintains zero regression coverage gaps and successfully upskills Java-heavy automation teams?

## 2026-12-16 (Day 5)
- [Easy] How do you handle native browser dialogs (alert, confirm, prompt) in Playwright, and how does this differ from Selenium's alert handling?
- [Easy] How do you upload single and multiple files in Playwright, including scenarios where the file input element is hidden in the DOM?
- [Medium] How do you leverage TypeScript interfaces and union types to enforce strict validation on dropdown selections and multi-step form data in a Page Object Model?
- [Medium] How do you interact with complex data grids (tables) in Playwright using locator filtering, and how does this compare to finding cells via XPath in Selenium?
- [Medium] Write a TypeScript utility function that takes an array of asynchronous validator functions and runs them in sequence, stopping immediately and returning the first failure encountered (fail-fast execution).
- [Hard] As a Senior SDET leading a transition from legacy Selenium to Playwright/TypeScript, how do you architect a shared framework library that supports multi-tenant UI configurations (e.g., Vanguard retail vs. institutional portals) without code duplication?

## 2026-12-17 (Day 6)
- [Easy] How do you execute Playwright tests inside a Docker container, and why is using the official Playwright Docker image critical for avoiding environment-related flakes?
- [Medium] How do you implement a custom Playwright reporter using TypeScript to capture detailed test step metrics and failure diagnostics?
- [Medium] How can you leverage TypeScript advanced generics and keyof constraints to build a type-safe dynamic data-binding utility for Page Object Models?
- [Medium] How can Model Context Protocol (MCP) and LLM agents be integrated into a Playwright test automation workflow for self-healing and test generation?
- [Medium] Write a TypeScript function that groups an array of asynchronous task objects by a category string and executes each category group in parallel, while ensuring groups execute sequentially.
- [Hard] As a Senior SDET leading test automation across multiple business units, how do you govern a shared Playwright/TypeScript framework repository while allowing teams to customize test configurations without forking the codebase?

## 2026-12-18 (Day 7)
- [Easy] What is the structural relationship and isolation difference between a Browser, a BrowserContext, and a Page in Playwright, and why is this superior to Selenium's driver model?
- [Medium] How does TypeScript handle Promise typing in asynchronous Playwright test functions, and how do you type a custom Page Object Model method returning a Promise that resolves to a generic type?
- [Medium] How does Playwright's strict mode locator mechanism handle multiple matching elements, and how do you configure or bypass it when dealing with dynamic list items?
- [Medium] Explain Playwright's built-in auto-waiting mechanism and web-first assertions. Why do they eliminate the need for traditional explicit and implicit waits found in Selenium?
- [Medium] Write a TypeScript utility function that implements a retry mechanism for an asynchronous operation with exponential backoff and jitter, useful for stabilizing flaky network calls or element queries.
- [Hard] As a Senior SDET leading an enterprise test automation migration, how do you architect a shared Playwright/TypeScript framework strategy that accommodates both high-speed CI feedback loops and rigorous multi-tenant compliance reporting?

## 2026-12-20 (Day 8)
- [Easy] How do you implement and use a custom Playwright test fixture that injects a pre-authenticated Page object with a specific user role (e.g., 'retailInvestor' vs. 'institutionalAdmin') using storageState?
- [Medium] How do you combine Playwright's `APIRequestContext` for backend setup/teardown with `page.route()` UI mocking to test complex asynchronous frontend states without depending on downstream third-party microservices?
- [Medium] How can you leverage TypeScript generics and mapped types to create a type-safe form filler utility method in a Page Object Model that validates form fields against a strict TypeScript interface schema?
- [Medium] How do Playwright's built-in locators interact across multiple nested shadow DOM boundaries and standard iframes, and why is this architecturally superior to Selenium's CSS/XPath piercing selectors?
- [Hard] Write a TypeScript function that takes an array of asynchronous task factories (functions returning promises) and executes them with a strict concurrency limit `k`, returning an array of results in the original order once all tasks complete.
- [Hard] As a Senior SDET leading the standardization of Playwright across multiple business units (e.g., Retail vs. Institutional wealth management), how do you architect a shared core framework npm package while allowing individual business units to maintain custom test configurations without forking the codebase?

## 2026-12-21 (Day 9)
- [Easy] How do you handle file downloads in Playwright using TypeScript, and how do you retrieve, save, and verify the downloaded file's contents without blocking execution?
- [Medium] How do you locate and interact with elements inside a Shadow DOM or standard iframes in Playwright using built-in locators, and why doesn't Playwright require special syntax like Selenium's `ShadowRoot` traversal?
- [Medium] How can you leverage TypeScript advanced utility types (like `Partial`, `Omit`, `Pick`, and mapped types) to create strict, reusable configuration interfaces for a multi-tenant Page Object Model?
- [Medium] How do you use `page.route()` to mock API responses conditionally based on request payloads, and how do you combine this with `APIRequestContext` for hybrid testing?
- [Hard] Write a TypeScript function that takes an array of asynchronous task factories (functions returning promises) and executes them with a strict concurrency limit `k`, returning an array of results in the original order once all tasks complete.
- [Hard] As a Senior SDET leading test automation across multiple business units with different deployment cadences, how do you govern a shared core Playwright/TypeScript framework npm package while allowing individual business units to customize test configurations without forking the codebase?

## 2026-12-24 (Day 10)
- [Easy] How do you locate and interact with elements inside a Shadow DOM or standard iframes in Playwright using built-in locators, and why doesn't Playwright require special syntax like Selenium's ShadowRoot traversal?
- [Medium] How do you implement and use a custom Playwright test fixture that injects a pre-authenticated Page object with a specific user role (e.g., 'retailInvestor' vs. 'institutionalAdmin') using storageState?
- [Medium] How do you combine Playwright's APIRequestContext for backend setup/teardown with page.route() UI mocking to test complex asynchronous frontend states without depending on downstream third-party microservices?
- [Medium] How can you leverage TypeScript advanced utility types (like Partial, Omit, Pick, and mapped types) to create strict, reusable configuration interfaces for a multi-tenant Page Object Model?
- [Hard] Write a TypeScript function that takes an array of asynchronous task factories (functions returning promises) and executes them with a strict concurrency limit `k`, returning an array of results in the original order once all tasks complete.
- [Hard] As a Senior SDET leading the standardization of Playwright across multiple business units (e.g., Retail vs. Institutional wealth management), how do you architect a shared core framework npm package while allowing individual business units to customize test configurations without forking the codebase?

## 2026-12-25 (Day 11)
- [Easy] How do you implement and use a custom Playwright test fixture that injects a pre-authenticated Page object with a specific user role (e.g., 'retailInvestor' vs. 'institutionalAdmin') using storageState?
- [Medium] How can you leverage TypeScript generics and mapped types to create a type-safe form filler utility method in a Page Object Model that validates form fields against a strict TypeScript interface schema?
- [Medium] How do you combine Playwright's `APIRequestContext` for backend setup/teardown with `page.route()` UI mocking to test complex asynchronous frontend states without depending on downstream third-party microservices?
- [Medium] How do Playwright's built-in locators interact across multiple nested shadow DOM boundaries and standard iframes, and why is this architecturally superior to Selenium's CSS/XPath piercing selectors?
- [Hard] Write a TypeScript function that takes an array of asynchronous task factories (functions returning promises) and executes them with a strict concurrency limit `k`, returning an array of results in the original order once all tasks complete.
- [Hard] As a Senior SDET leading the standardization of Playwright across multiple business units (e.g., Retail vs. Institutional wealth management), how do you architect a shared core framework npm package while allowing individual business units to maintain custom test configurations without forking the codebase?

## 2026-12-26 (Day 12)
- [Easy] How do you implement a worker-scoped Playwright fixture for database seeding or test environment initialization, and when should you choose worker scope over test scope?
- [Medium] How do you use `page.route()` to dynamically mutate API responses in real-time based on incoming request headers or query parameters during automated UI testing?
- [Medium] How can you leverage TypeScript advanced mapped types and keyof constraints to enforce strict compile-time type safety when filling multi-step form wizards in a Page Object Model?
- [Medium] How does Playwright's out-of-process architecture communicate with browser instances via WebSockets, and why is this superior to Selenium WebDriver's HTTP-based JSON Wire Protocol / W3C protocol?
- [Hard] Write a TypeScript function that takes an array of asynchronous task factories (functions returning promises) and executes them with a strict concurrency limit `k`, returning an array of results in the original order once all tasks complete.
- [Hard] As a Senior SDET leading test automation across multiple business units with different deployment cadences, how do you govern a shared core Playwright/TypeScript framework npm package while allowing individual business units to customize test configurations without forking the codebase?

## 2026-12-27 (Day 13)
- [Easy] How do you implement and use a custom Playwright test fixture that injects a pre-authenticated Page object with a specific user role (e.g., 'retailInvestor' vs. 'institutionalAdmin') using storageState?
- [Medium] How do you use `page.route()` to dynamically intercept and mutate API responses based on incoming request headers or query parameters during automated UI testing?
- [Medium] How can you leverage TypeScript advanced mapped types and keyof constraints to enforce strict compile-time type safety when filling multi-step form wizards in a Page Object Model?
- [Medium] How does Playwright's out-of-process architecture communicate with browser instances via WebSockets, and why is this superior to Selenium WebDriver's HTTP-based JSON Wire Protocol / W3C protocol?
- [Hard] Write a TypeScript function that takes an array of asynchronous task factories (functions returning promises) and executes them with a strict concurrency limit `k`, returning an array of results in the original order once all tasks complete.
- [Hard] As a Senior SDET leading test automation across multiple business units with different deployment cadences, how do you govern a shared core Playwright/TypeScript framework npm package while allowing individual business units to customize test configurations without forking the codebase?

## 2026-12-28 (Day 14)
- [Easy] How do you handle file uploads in Playwright when the underlying file input element is hidden or dynamically injected into the DOM, and how does this compare to Selenium's sendKeys() approach?
- [Medium] How can you leverage TypeScript generics and mapped types to create a type-safe form filler utility method in a Page Object Model that validates form fields against a strict TypeScript interface schema?
- [Medium] How do you structure custom test steps using test.step() to improve Playwright HTML report readability and trace debugging in enterprise CI pipelines?
- [Medium] How do you combine Playwright's APIRequestContext for backend test setup with page.route() UI mocking to isolate frontend UI testing from unstable downstream microservices?
- [Hard] Write a TypeScript function that takes an array of asynchronous task factories (functions returning promises) and executes them with a strict concurrency limit k, returning an array of results in the original order once all tasks complete.
- [Hard] As a Senior SDET leading test automation across multiple business units with different deployment cadences, how do you govern a shared core Playwright/TypeScript framework npm package while allowing individual business units to customize test configurations without forking the codebase?

## 2027-01-01 (Day 15)
- [Easy] How do you configure test sharding in Playwright for CI/CD pipelines, and how do you aggregate blob reports from multiple parallel jobs into a single unified HTML report?
- [Medium] How do you leverage Playwright Trace Viewer and trace recording configurations to diagnose complex, intermittent CI failures without relying on manual video replays?
- [Medium] How do you implement reliable visual regression testing using Playwright's `toHaveScreenshot()` across different operating systems, and how do you mitigate rendering flakes caused by dynamic fonts or animations?
- [Medium] How do you test and mock real-time WebSocket communication and GraphQL queries in Playwright using `page.route()` and `page.waitForWebSocket()`?
- [Medium] Write a TypeScript utility function that takes an array of asynchronous task factories (functions returning promises) and executes them with a strict concurrency limit `k`, returning an array of results in the original order once all tasks complete.
- [Hard] As a Senior SDET leading a large-scale migration from legacy Selenium/Java to Playwright/TypeScript, how do you architect a shared framework governance strategy that prevents code duplication across multiple business units while allowing teams to customize test configurations without forking?

## 2027-01-02 (Day 16)
- [Easy] How do you configure test sharding in GitHub Actions using Playwright, and what is the exact command sequence to merge blob reports from multiple shards into a single unified HTML report?
- [Medium] How does Playwright's out-of-process architecture communicate with browser instances via WebSockets, and why is this architecturally superior to Selenium WebDriver's HTTP-based JSON Wire Protocol or W3C WebDriver protocol?
- [Medium] How do you leverage Playwright Trace Viewer and trace recording configurations to diagnose complex, intermittent CI failures without relying on manual video replays?
- [Medium] How do you implement reliable visual regression testing using Playwright's `toHaveScreenshot()` across different operating systems, and how do you mitigate rendering flakes caused by dynamic fonts or animations?
- [Medium] Write a TypeScript utility function that implements a rate-limited task queue (worker pool) to execute an array of asynchronous task factories with a maximum concurrency limit `k`, returning their results in the original order.
- [Hard] As a Senior SDET leading a large-scale enterprise migration from legacy Selenium/Java/TestNG to Playwright/TypeScript, how do you architect a phased rollout strategy that maintains zero regression coverage gaps, prevents team velocity stagnation, and successfully upskills Java-heavy automation teams?
