# Lesson 03 — Locators

**Goal:** find elements the way a user does, so tests survive redesigns.

## A Locator is a *query*, not an element
```java
Locator save = page.getByRole(AriaRole.BUTTON, new Page.GetByRoleOptions().setName("Save"));
// Nothing is searched yet. Each action or assertion re-queries the page,
// so there are no stale-element errors.
```
**🚫 Selenium habit to drop:** `findElement` returns a snapshot that goes
stale. A Locator never goes stale.

## Priority order (most to least robust)
| # | Locator | Example | Use for |
|---|---|---|---|
| 1 | `getByRole` | `getByRole(AriaRole.BUTTON, opts.setName("Sign in"))` | Buttons, links, headings, checkboxes. Also checks accessibility for free. |
| 2 | `getByLabel` | `getByLabel("Email")` | Form fields with a `<label>` |
| 3 | `getByPlaceholder` | `getByPlaceholder("ada@example.com")` | Inputs without a label |
| 4 | `getByText` | `getByText("Account created")` | Non-interactive text |
| 5 | `getByTestId` | `getByTestId("input-email")` | When there's no user-facing hook (this app has many `data-testid`) |
| 6 | CSS / XPath | `locator(".card >> nth=2")` | Last resort |

The reference suite uses `getByTestId` almost everywhere. That's stable, but
it doesn't test what users see. In this lesson you practise the
higher-priority locators instead.

## Narrowing down
```java
Locator cards = page.locator(".card");
cards.filter(new Locator.FilterOptions().setHasText("Iframes"))          // by text inside
cards.filter(new Locator.FilterOptions().setHas(page.getByRole(AriaRole.LINK)))  // by child
cards.first(); cards.last(); cards.nth(2);                              // by index (fragile; avoid)
page.getByTestId("nav").getByRole(AriaRole.LINK, opts.setName("Home")); // chaining = scope
```

## Strictness
An action on a locator that matches **more than one** element throws a
"strict mode violation". This is good: Playwright refuses to guess. Make the
locator more specific; don't just add `.first()`.

## Tools to find locators
- **Codegen** (lesson 00): use "Pick locator" in the Inspector.
- The **"test IDs" toggle** in the app header.
- Browser DevTools → Accessibility tree, which shows roles and names.

## Exercise — `learn/L03LocatorsTest.java`
Use **no `getByTestId`** in exercises 1–4.
1. On `/login`, sign in as `demo` / `demo` using `getByLabel` and `getByRole(BUTTON, "Sign in")`.
   Assert you left the login page.
2. On `/showcase`, fill **Full name** with `page.getByLabel("Full name")`.
   Then try `page.getByLabel("Email").fill(...)`. It throws a **strict-mode
   violation**, because the page has 4 Email fields. Fix it by **scoping**:
   find the "Form basics" section first
   (`page.locator("section").filter(new Locator.FilterOptions().setHas(
   page.getByRole(AriaRole.HEADING, new Page.GetByRoleOptions().setName("Form basics"))))`),
   then call `.getByLabel("Email")` on that. Assert both fields with `hasValue`.
3. On `/`, the module catalogue is a set of `<article class="card">` elements.
   Assert there are 4 with `assertThat(page.locator("article.card")).hasCount(4)`.
   This is CSS, allowed here because there's no better hook without a test ID.
4. On `/`, the entry cards are links. Take `page.getByRole(AriaRole.LINK)`,
   `filter` it to the one containing "Nested iframes", click it, and assert
   `hasURL(Pattern.compile(".*/iframes"))`.
5. Trigger a strict-mode violation on purpose (for example, `page.getByRole(AriaRole.LINK).click()`),
   read the error message, then fix the locator.

Reference: `NavigationSmokeTest`, and `LoginSessionTest` for the login form.
