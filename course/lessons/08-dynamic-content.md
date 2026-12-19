# Lesson 08 — Dynamic content and waiting

**Goal:** test things that change over time (delays, polling, streams,
elements that appear and vanish) **without sleeping**.

## Decision table: how do I wait for…
| …this? | Use |
|---|---|
| Text or element appears | `assertThat(loc).isVisible()` / `hasText(...)`. It retries. |
| It takes longer than 5 s | `assertThat(loc).hasText("Ready", new LocatorAssertions.HasTextOptions().setTimeout(20_000))` |
| A specific network response | `page.waitForResponse("**/api/slow**", () -> button.click())` (lesson 13) |
| An element is detached or hidden | `assertThat(loc).isHidden()`, or `loc.waitFor(new Locator.WaitForOptions().setState(WaitForSelectorState.DETACHED))` |
| A JavaScript condition | `page.waitForFunction("() => window.appReady === true")` |
| Page load state | `page.waitForLoadState(LoadState.NETWORKIDLE)`. Rarely needed; prefer the options above. |

`Thread.sleep(…)` is never the answer. Even `page.waitForTimeout(…)` exists
only for debugging.

## Transient elements
Something that shows up for 1 s and then disappears is hard to catch with
polling. Assert visible first, then hidden:
```java
trigger.click();
assertThat(note).isVisible();
assertThat(note).isHidden();
```

## Shadow DOM
Playwright locators **pierce open shadow roots automatically**. `getByTestId`,
`getByRole` and CSS all work. Only XPath doesn't.

## Exercise — `learn/L08DynamicContentTest.java` (page `/dynamic`)
1. Delayed content (about 1.5 s): assert the result and the toast.
2. Countdown: assert it reaches 0. You'll need a longer timeout; why?
3. Polling: click until or wait until the state reads "ready".
4. Server-sent events: assert that 5 ticks arrive.
5. Transient node: catch it appearing and then disappearing.
6. Shadow DOM: fill and click controls inside the shadow root with normal locators.

Reference: `DynamicContentTest`.
