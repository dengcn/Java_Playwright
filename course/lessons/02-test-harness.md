# Lesson 02 — The test harness

**Goal:** understand `e2e/support/PlaywrightTestBase.java`. Every later lesson
builds on it.

## Read the file and find each of these
| Concern | How it's done | Why |
|---|---|---|
| Start the app | `@SpringBootTest(webEnvironment = RANDOM_PORT)` and `@LocalServerPort` | Real server; a random port avoids clashes |
| Browser lifetime | `@BeforeAll` launch, `@AfterAll` close, with `@TestInstance(PER_CLASS)` | One browser per class, because launching is slow |
| Isolation | `@BeforeEach` → `browser.newContext(...)` | Fresh cookies and storage for every test |
| Config | System properties `playwright.headless` and `playwright.slowmo` (see `pom.xml`) | Flip modes from the command line |
| Timeouts | `page.setDefaultTimeout(15_000)` | Upper bound for actions; waiting is still automatic |
| Diagnostics | Tracing per test; the `Artifacts` JUnit extension saves a screenshot, HTML and trace **on failure only** | Debug CI failures after the fact (lesson 15) |
| Helpers | `open(path)`, `testId(id)`, `lastToast()` | Short, readable tests |

## Key JUnit 5 ideas used here
- `@TestInstance(PER_CLASS)` lets `@BeforeAll` be non-static.
- `AfterEachCallback` runs **after** `@AfterEach`, so the page is still open
  when the screenshot is taken.
- `@SpringBootTest` on the base class is inherited by every subclass, and
  Spring caches the app context across test classes.

## 🤔 Think about it (answers are at the bottom)
1. `playwright` and `browser` are `static` fields. What breaks if two test
   classes run **in parallel**? (We fix this in lesson 17.)
2. Why does a failing test close its context in a `finally` block?

## Exercise — `learn/L02HarnessTest.java`
1. Write a test that opens `/` and asserts the page title (`assertThat(page).hasTitle(...)`).
2. Write a test that logs `baseUrl` and `port`, and asserts `url()` starts with `baseUrl`.
3. Add a helper `protected Locator heading()` to **your own** test class (not
   the base) that returns `page.getByRole(AriaRole.HEADING, …level 1)`, and
   use it.
4. Make one test fail on purpose. Look in `target/playwright-artifacts/` for
   the screenshot and trace, then fix the test.

<details><summary>Answers</summary>

1. Both classes write the same static fields. One class's `@AfterAll` closes
   the browser the other class is still using, so you get random failures.
2. So that a diagnostics error (for example, failing to write the
   screenshot) can never leak a browser context or hide the real failure.
</details>
