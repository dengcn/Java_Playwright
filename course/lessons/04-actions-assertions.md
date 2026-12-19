# Lesson 04 — Actions, web-first assertions, auto-waiting

**Goal:** write tests that never sleep and are never flaky.

## Auto-waiting for actions
Before `click()`, Playwright waits until the element is **attached, visible,
stable (not animating), enabled, and able to receive the click** (nothing on
top of it). `fill()` also waits until the field is editable. Timeouts come
from `page.setDefaultTimeout`.

## Web-first assertions retry
```java
import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;

assertThat(locator).isVisible();          // retries until true or timeout (default 5 s)
assertThat(locator).hasText("Saved");      // exact (normalised whitespace)
assertThat(locator).containsText("Sav");
assertThat(locator).hasCount(3);
assertThat(locator).hasAttribute("aria-expanded", "true");
assertThat(locator).not().isVisible();
assertThat(page).hasURL(Pattern.compile(".*/showcase"));
```
| ❌ Flaky (no retry) | ✅ Web-first (retries) |
|---|---|
| `assertEquals("Saved", loc.textContent())` | `assertThat(loc).hasText("Saved")` |
| `assertTrue(loc.isVisible())` | `assertThat(loc).isVisible()` |
| `Thread.sleep(2000)` | *(nothing; the assertion waits)* |

`loc.textContent()` and `loc.isVisible()` read the state **right now**. Use
them only for values you compute with, never as the thing a test checks.

Change the default assertion timeout once, in the base class or `@BeforeAll`:
`PlaywrightAssertions.setDefaultAssertionTimeout(10_000);`
Or for a single assertion:
`assertThat(loc).hasText("Done", new LocatorAssertions.HasTextOptions().setTimeout(20_000));`

## Common actions
`click()`, `dblclick()`, `fill(text)`, `press("Enter")`, `pressSequentially("abc")`,
`check()`, `uncheck()`, `selectOption("value")`, `hover()`, `focus()`,
`setInputFiles(path)`, `dragTo(target)`.

`force` (`new Locator.ClickOptions().setForce(true)`) skips the actionability
checks. Use it only when a custom widget hides the real input; see
`FormsTest` and its switch.

## Exercise — `learn/L04ActionsAssertionsTest.java`
1. On `/showcase`, click the **Primary** button (by role) and assert the toast
   says "Primary button clicked".
2. On `/dynamic`, start the delayed-response demo and assert the result,
   **with no sleep**. It takes about 1.5 s; the default 5 s assertion timeout
   covers that.
3. Rewrite this flaky snippet in the web-first style:
   `Thread.sleep(2000); assertTrue(page.getByTestId("validation-success").isVisible());`
4. Use `not()` to assert an element is hidden after closing it.

Reference: `FormsTest`, `WidgetsTest`, `DynamicContentTest#delayedContent`.
