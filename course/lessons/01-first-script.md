# Lesson 01 — Your first script (no framework)

**Goal:** understand Playwright's four core objects before any JUnit or Spring
gets involved.

## The object model
```
Playwright            the driver process (one per JVM, or per thread)
 └─ Browser           a launched Chromium / Firefox / WebKit
     └─ BrowserContext  an "incognito profile": its own cookies, storage, permissions
         └─ Page        a tab
```
- **Playwright** and **Browser** are expensive. Create them once and reuse them.
- **BrowserContext** is cheap. Create **one per test**, so tests never share
  cookies or storage.
- All four are `AutoCloseable`, so Java's try-with-resources fits naturally.

```java
try (Playwright playwright = Playwright.create();
     Browser browser = playwright.chromium().launch(
             new BrowserType.LaunchOptions().setHeadless(false));
     BrowserContext context = browser.newContext()) {
    Page page = context.newPage();
    page.navigate("https://playwright.dev/java/");
    assertThat(page).hasTitle(Pattern.compile("Playwright"));
}
```

### Java API style, compared with the JS docs
Most docs examples are JavaScript. Java uses **option objects** with fluent setters:
| JavaScript | Java |
|---|---|
| `page.click('#x', { force: true })` | `page.locator("#x").click(new Locator.ClickOptions().setForce(true))` |
| `await expect(loc).toHaveText('Hi')` | `assertThat(loc).hasText("Hi")` |
| `page.on('dialog', d => …)` | `page.onDialog(d -> …)` |

There's no `await`: Java calls are synchronous. Playwright still auto-waits
inside each call.

### 🚫 Selenium habit to drop
There is no `WebDriverWait` and no `ExpectedConditions`. Actions and
assertions wait on their own (lesson 04).

## Exercise — `learn/L01FirstScriptTest.java`
This class **runs as-is**. It builds the page in memory with
`page.setContent(...)`, so no server is needed.
```bash
mvn test -Dtest=L01FirstScriptTest
mvn test -Dtest=L01FirstScriptTest -Dplaywright.headless=false -Dplaywright.slowmo=800
```
Then extend it:
1. Add a `<input placeholder="Your name">` to the HTML. Fill it with
   `page.getByPlaceholder("Your name").fill("Ada")` and assert it with `hasValue`.
2. Add a second `BrowserContext` in the same test. Set `localStorage` in
   context A with `page.evaluate("localStorage.setItem('k','v')")` and show
   that context B can't see it. That's isolation.
3. Change `chromium()` to `firefox()`. It fails until you run `install firefox`.

## ✅ Done when
- [ ] You can draw the 4-level object model from memory
- [ ] You know why a context per test matters
