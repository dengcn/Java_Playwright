# Lesson 17 — Cross-browser, parallel runs and CI

**Goal:** run the suite on all three engines, faster, and on every push.

## 1. Cross-browser
Install them first: `mvn exec:java -Dexec.args="install firefox webkit"`.

Add a `playwright.browser` property to the base class (this is your exercise):
```java
String name = System.getProperty("playwright.browser", "chromium");
BrowserType type = switch (name) {
    case "firefox" -> playwright.firefox();
    case "webkit"  -> playwright.webkit();     // Safari's engine, runs on macOS
    default        -> playwright.chromium();
};
browser = type.launch(new BrowserType.LaunchOptions().setHeadless(headless));
```
```bash
mvn test -Dplaywright.browser=firefox
mvn test -Dplaywright.browser=webkit
```
Don't forget to add the property to `<systemPropertyVariables>` in `pom.xml`.
Expect a few real differences: clipboard permissions are Chromium-only, and
some media APIs behave differently. Handle them with JUnit's
`Assumptions.assumeTrue(...)`, not with `if`.

## 2. Parallel execution (JUnit 5)
`src/test/resources/junit-platform.properties`:
```properties
junit.jupiter.execution.parallel.enabled=true
junit.jupiter.execution.parallel.mode.default=same_thread
junit.jupiter.execution.parallel.mode.classes.default=concurrent
junit.jupiter.execution.parallel.config.strategy=fixed
junit.jupiter.execution.parallel.config.fixed.parallelism=4
```
⚠️ **This breaks the current base class.** Its `playwright` and `browser`
fields are `static`, so parallel classes overwrite and close each other's
browser (lesson 02, question 1). Fix it first:
- make them **instance** fields (fine with `@TestInstance(PER_CLASS)`), and
- remember that a `Playwright` instance is **not thread-safe**. Use one per
  thread or class, never shared.

Then measure the effect with `time mvn test`, running classes in parallel and
methods in the same thread.

## 3. CI with GitHub Actions
`.github/workflows/e2e.yml`:
```yaml
name: e2e
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix: { browser: [chromium, firefox, webkit] }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: temurin, java-version: '21', cache: maven }
      - run: mvn -B -ntp exec:java -Dexec.args="install --with-deps ${{ matrix.browser }}"
      - run: mvn -B -ntp test -Dplaywright.browser=${{ matrix.browser }}
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-artifacts-${{ matrix.browser }}
          path: target/playwright-artifacts/
```
`--with-deps` installs the Linux system libraries the browsers need. The
uploaded artifacts include the **traces**: download one and open it as in
lesson 15.

## Exercise
1. Implement `playwright.browser`, then run the reference suite on Firefox
   and WebKit and list any failures and their causes.
2. Make the base class parallel-safe, turn on parallel classes, and compare
   the run time.
3. Add the workflow. If the repo is on GitHub, push and watch it run.
