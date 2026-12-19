# Lesson 16 — Page Object Model and clean test design

**Goal:** keep a growing suite readable. Tests say **what**, page objects
know **how**.

## Without and with page objects
```java
// Before: the test knows every locator
page.getByLabel("Username").fill("demo");
page.getByLabel("Password").fill("demo");
page.getByRole(AriaRole.BUTTON, new Page.GetByRoleOptions().setName("Sign in")).click();

// After
new LoginPage(page).open(baseUrl).signInAs("demo", "demo");
```

## A good Playwright page object
```java
public class LoginPage {
    private final Page page;
    private final Locator username, password, submit, error;

    public LoginPage(Page page) {
        this.page = page;
        this.username = page.getByLabel("Username");     // Locators are lazy, so it's
        this.password = page.getByLabel("Password");     // safe to create them in
        this.submit   = page.getByRole(AriaRole.BUTTON,  // the constructor
                new Page.GetByRoleOptions().setName("Sign in"));
        this.error    = page.getByTestId("login-error");
    }
    public LoginPage open(String baseUrl) { page.navigate(baseUrl + "/login"); return this; }
    public void signInAs(String user, String pass) { username.fill(user); password.fill(pass); submit.click(); }
    public Locator error() { return error; }               // return Locators, not booleans
}
```
**Rules of thumb:**
1. Expose **intent methods** (`signInAs`, `addTag`), not `clickButton3`.
2. Return **Locators** so tests can use web-first assertions:
   `assertThat(login.error()).isVisible()`. Don't return `boolean isErrorShown()`,
   because that loses the auto-retry.
3. Keep assertions **in tests**, not in page objects (except "am I on the right page?").
4. Use **components** for repeated widgets: `Toast`, `DataTable`, `Modal`,
   each wrapping a root `Locator`.
5. Navigation can return the next page object: `signInAs(...)` → `SessionPage`.

## Exercise — `learn/pages/` and `learn/L16PageObjectsTest.java`
1. Finish `LoginPage` (started for you) and write `SessionPage`.
2. Write a `DataTable` component (`rows()`, `row(String text)`, `sortBy(String column)`)
   and a `TablesPage` that uses it.
3. Rewrite 3 tests from lessons 07 and 12 using your page objects. Compare
   how readable they are.
4. **Stretch goal:** write a JUnit 5 `ParameterResolver` that injects
   `LoginPage` into test methods.
