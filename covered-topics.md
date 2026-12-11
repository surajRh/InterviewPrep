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
