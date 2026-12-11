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
