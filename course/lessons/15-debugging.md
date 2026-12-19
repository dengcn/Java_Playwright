# Lesson 15 — Debugging like a pro

**Goal:** find out *why* a test failed in minutes, including on CI where you
can't watch.

## Your tools
| Tool | Command | Best for |
|---|---|---|
| **Headed and slow-mo** | `mvn test -Dtest=X -Dplaywright.headless=false -Dplaywright.slowmo=500` | Seeing what happens |
| **Inspector** (pause and step) | `PWDEBUG=1 mvn test -Dtest=X#method` | Stepping through actions; trying locators live |
| `page.pause()` | Put it in the test, run headed | Pausing at an exact line |
| **Trace Viewer** | `mvn exec:java -Dexec.args="show-trace target/playwright-artifacts/X-method-trace.zip"` | **Post-mortem**: DOM snapshots before and after every action, network, console, timeline |
| Failure artifacts | `target/playwright-artifacts/*.png` and `.html` | A quick look at the final state |
| Console logs | `page.onConsoleMessage(m -> System.out.println(m.text()))` | Errors from the page's JavaScript |

You can also open a trace by dragging the zip onto https://trace.playwright.dev;
it's processed locally in your browser.

## Reading a failure message
Playwright errors show the **locator**, the **expected vs received** value, and
a **call log** of what it waited for, for example *"waiting for
getByTestId("x") … locator resolved to 2 elements"*. Read the call log
before anything else.

## Exercise — `learn/L15DebuggingTest.java`: four tests that are **broken on purpose**
Remove `@Disabled`, run the class, and fix each test **using the tools
above, not guessing**. For each, write down in a comment which tool showed you
the cause.
1. Wrong locator: a strict-mode violation.
2. A timing assumption: it reads `textContent()` too early.
3. Missing a dialog handler.
4. An action on the wrong frame.

## ✅ Done when
- [ ] You've opened at least one trace and found the failing action in the timeline
- [ ] You've used `PWDEBUG=1` to step through a test
- [ ] All 4 broken tests are fixed, with a comment naming the tool that helped
