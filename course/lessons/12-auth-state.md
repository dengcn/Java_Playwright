# Lesson 12 — Authentication and browser state

**Goal:** log in **once** and reuse that session, and read and write cookies and storage.

## Why it matters
Logging in through the UI in every test is slow and makes every test depend
on the login page. The usual pattern:
1. One setup step logs in through the UI (or an API).
2. It saves the **storage state**: cookies plus localStorage.
3. Every other test starts a context **already logged in**.

```java
// 1) Log in and save
page.getByLabel("Username").fill("demo");
page.getByLabel("Password").fill("demo");
page.getByRole(AriaRole.BUTTON, new Page.GetByRoleOptions().setName("Sign in")).click();
context.storageState(new BrowserContext.StorageStateOptions().setPath(Path.of("target/auth.json")));

// 2) Reuse in a new context
BrowserContext loggedIn = browser.newContext(
        new Browser.NewContextOptions().setStorageStatePath(Path.of("target/auth.json")));
```
`target/auth.json` contains real session cookies, so keep it out of git.

## Cookies and storage
```java
context.cookies();                                  // List<Cookie>
context.addCookies(List.of(new Cookie("name", "value").setUrl(baseUrl)));
context.clearCookies();
page.evaluate("() => localStorage.getItem('theme')");
page.evaluate("([k, v]) => sessionStorage.setItem(k, v)", List.of("k", "v"));
```

## Exercise — `learn/L12AuthStateTest.java`
1. `/login` with wrong credentials: assert you stay on the page and see the error.
2. Log in as `demo` / `secret`, and assert a session cookie exists with `context.cookies()`.
3. Log out, and assert the protected content is gone.
4. **storageState:** log in, save the state, and open a **second** context
   from that file. It should be logged in without touching the form.
5. `/session`: write localStorage and sessionStorage through the UI, then read
   them back with `evaluate`. Add a cookie with `addCookies` and assert the
   page shows it.

**Advanced:** create a JUnit extension or a `@BeforeAll` that logs in once
per class and gives every test a pre-authenticated context.

Reference: `LoginSessionTest`.
