# Study guide: how to run the course, and where the code for each lesson is

A practical companion to [`README.md`](README.md): setup in your IDE, the
daily routine, what to do when you're stuck, and for each lesson **which file
to read, which to study, and which to edit**.

---

## 1. One-time setup (about 10 minutes)

**Open the project in IntelliJ IDEA** (recommended):
- *File → Open*, choose `/Users/leideng/cs/git_dengcn/Java_Playwright`, and
  open it as a **Maven project**.
- *File → Project Structure → SDK → Add SDK → Download JDK*, then pick **21**.
  macOS has no system Java, so IntelliJ needs its own JDK. Maven on the
  command line already uses Homebrew's JDK 26, which works.

**Check it from the terminal:**
```bash
cd /Users/leideng/cs/git_dengcn/Java_Playwright
mvn test -Dtest=NavigationSmokeTest       # expect: Tests run: 5, Failures: 0
```
Chromium is already installed. Firefox and WebKit are needed only from
lesson 17: `mvn exec:java -Dexec.args="install firefox webkit"`.

---

## 2. Day 1: lessons 00 and 01

1. Read the course map: `course/README.md`.
2. **Lesson 00: tour the app.**
   ```bash
   mvn spring-boot:run                       # open http://localhost:8080
   ```
   Click through Showcase, Dropdowns, Iframes, Dialogs and Tables. Turn on
   **"test IDs"** in the header.
   Then, in a second terminal while the app is running, try **Codegen**:
   ```bash
   mvn exec:java -Dexec.args="codegen --target java http://localhost:8080"
   ```
   Click in the browser and watch Java code appear. Stop both with Ctrl+C.
3. **Lesson 01: watch your first script.**
   ```bash
   mvn test -Dtest=L01FirstScriptTest -Dplaywright.headless=false -Dplaywright.slowmo=800
   ```
   Then do its 3 TODOs (see §5 below).

---

## 3. The routine for every lesson

```
1. Read      course/lessons/NN-*.md
2. Open      src/test/java/com/example/playground/learn/LNN…Test.java
3. Delete    the @Disabled(...) line
4. Write     your code where the // TODO lines are, and remove each fail("Not implemented yet")
5. Run       mvn test -Dtest=LNN…Test                (or the green ▶ in IntelliJ)
6. Watch     add -Dplaywright.headless=false -Dplaywright.slowmo=300
7. Compare   with the reference in src/test/java/.../e2e/  (only after you've tried)
8. Tick      the lesson in the course/README.md progress tracker
```

**Running in IntelliJ:** click the green ▶ next to a test method. To see the
browser, edit the run configuration and add
`-Dplaywright.headless=false -Dplaywright.slowmo=300` to **VM options**.

---

## 4. When you're stuck

| Problem | Do this |
|---|---|
| Can't find an element | Codegen's **Pick locator**, or the "test IDs" toggle in the app header |
| A test fails and you don't know why | Read the error's **call log**, then open the trace: `mvn exec:java -Dexec.args="show-trace target/playwright-artifacts/<Class>-<method>-trace.zip"` |
| Want to step through slowly | `PWDEBUG=1 mvn test -Dtest=L05FormsTest#exercise1_happyPath` |
| Want to see the answer | The matching method in `src/test/java/com/example/playground/e2e/*Test.java`; each lesson names it |

**Pace:** about one lesson a day, an hour each, so about 4 weeks. Spend
extra time on lessons 03 (locators) and 04 (assertions and auto-waiting);
everything else builds on them.

---

## 5. Where the code is: lesson by lesson

> In IntelliJ, press **⇧⇧** (Shift twice) and type a class name to jump to it.
> All paths are relative to the repo root.

### Lesson 01 — Your first script

| Role | File |
|---|---|
| 📖 Read first | `course/lessons/01-first-script.md` |
| ✍️ Code and exercises | `src/test/java/com/example/playground/learn/L01FirstScriptTest.java` |
| 🔎 Related | `src/test/java/com/example/playground/e2e/support/PlaywrightTestBase.java` (the same objects inside JUnit; that's lesson 02) |

This is the only lesson whose code **runs as-is**. There's no `@Disabled`, no
Spring and no base class: it's plain JUnit.

| Part of the file | What it shows |
|---|---|
| `try (Playwright playwright = Playwright.create(); Browser browser = …; BrowserContext context = …)` | The object model **Playwright → Browser → BrowserContext → Page**, closed automatically by try-with-resources |
| `page.setContent("""<h1>…<button>…""")` | A page built in memory, so no server is needed |
| `page.getByRole(AriaRole.HEADING)` / `getByRole(AriaRole.BUTTON, …setName("Click me"))` | Your first locators |
| `assertThat(page.locator("#out")).hasText("Clicked!")` | Your first web-first assertion (it retries) |
| `// TODO exercise 1–3` at the bottom | Your exercises |

**Run:**
```bash
mvn test -Dtest=L01FirstScriptTest -Dplaywright.headless=false -Dplaywright.slowmo=800
```

**Exercises:**
1. Add `<input placeholder="Your name">` to the HTML, fill it with
   `getByPlaceholder("Your name")`, and assert `hasValue("Ada")`.
2. Create a **second** `BrowserContext` and show that `localStorage` set in one
   isn't visible in the other. This needs a real URL (start the app with
   `mvn spring-boot:run`); the TODO explains why.
3. Change `chromium()` to `firefox()`. Install Firefox first:
   `mvn exec:java -Dexec.args="install firefox"`.

**Reference:** the existing suite has no direct match, because the reference
tests all go through `PlaywrightTestBase`.

---

### Lesson 02 — The test harness

| Role | File |
|---|---|
| 📖 Read first | `course/lessons/02-test-harness.md` |
| 🔎 **Study** (the subject of this lesson) | `src/test/java/com/example/playground/e2e/support/PlaywrightTestBase.java` |
| ✍️ Your exercises | `src/test/java/com/example/playground/learn/L02HarnessTest.java` |
| 👀 See it in use | `src/test/java/com/example/playground/e2e/NavigationSmokeTest.java` (`extends PlaywrightTestBase`, then `open("/")` and assertions) |

Every reference test, and every lesson from 02 onward, extends
`PlaywrightTestBase`.

**What to look for in `PlaywrightTestBase.java`:** the same four objects as
lesson 01, spread over the JUnit lifecycle.

| In the file | What it does | Why |
|---|---|---|
| `@SpringBootTest(webEnvironment = RANDOM_PORT)` and `@LocalServerPort int port` | Starts the real app on a free port | Tests need no running server; no port clashes |
| `@TestInstance(PER_CLASS)` | Lets `@BeforeAll` be non-static | — |
| `@BeforeAll launchBrowser()` | `Playwright.create()` and `chromium().launch(...)`, reading `playwright.headless` and `playwright.slowmo` | One browser per **class**, because launching is slow |
| `@BeforeEach openBrowserContext()` | `browser.newContext(...)`, starts tracing, `context.newPage()`, sets timeouts | A fresh context per **test**, so no shared cookies or storage |
| `@AfterAll closeBrowser()` | Closes the browser and Playwright | — |
| Helpers `open()`, `testId()`, `lastToast()`, `url()` | Shortcuts the tests use | Short, readable tests |
| Inner class `Artifacts implements AfterEachCallback` | On failure, saves a screenshot, the HTML and a trace to `target/playwright-artifacts/`; always closes the context | Debugging after the fact (lesson 15) |

**Doing the exercises:**
1. Open `L02HarnessTest.java` and **delete** `@Disabled("Lesson 02: …")`.
2. Fill in the four TODOs, removing each `fail("Not implemented yet")`:
   - **Exercise 1:** assert the home page title with
     `assertThat(page).hasTitle(Pattern.compile(...))`. The real title is
     "Home · Playwright Playground".
   - **Exercise 2:** print `baseUrl` and `port`, then assert that `url()`
     starts with `baseUrl`.
   - **Exercise 3:** add your own `heading()` helper to *this* class, and use it.
   - **Exercise 4:** make a test fail on purpose, then open the files in
     `target/playwright-artifacts/`.
3. Run it: `mvn test -Dtest=L02HarnessTest`

Open the trace from exercise 4:
```bash
mvn exec:java -Dexec.args="show-trace target/playwright-artifacts/L02HarnessTest-exercise4_failOnPurpose-trace.zip"
```

**Think about this** (the answer is at the bottom of the lesson file):
`playwright` and `browser` are `static` fields. What breaks if two test
classes run in parallel? This sets up lesson 17.

---

### Lessons 03–18 (quick map)

Every lesson follows the same pattern: `course/lessons/NN-*.md` →
`learn/LNN…Test.java` → reference in `e2e/`.

| # | Exercise file (`learn/`) | Reference (`e2e/`) |
|---|---|---|
| 03 | `L03LocatorsTest` | `NavigationSmokeTest`, `LoginSessionTest` |
| 04 | `L04ActionsAssertionsTest` | `FormsTest`, `WidgetsTest`, `DynamicContentTest#delayedContent` |
| 05 | `L05FormsTest` | `FormsTest` |
| 06 | `L06DropdownsWidgetsTest` | `DropdownsTest`, `WidgetsTest` |
| 07 | `L07TablesTest` | `TablesTest` |
| 08 | `L08DynamicContentTest` | `DynamicContentTest` |
| 09 | `L09FramesTest` | `FramesTest` |
| 10 | `L10DialogsTabsTest` | `DialogsTest`, `LayersTest` (new-tab exercises have no reference) |
| 11 | `L11MouseKeyboardTest` | `InteractionsTest` |
| 12 | `L12AuthStateTest` | `LoginSessionTest` |
| 13 | `L13NetworkApiTest` | `ApiAndMediaTest` (mocking exercises have no reference) |
| 14 | `L14FilesMediaTest` | `ApiAndMediaTest` |
| 15 | `L15DebuggingTest` (broken on purpose) | — |
| 16 | `L16PageObjectsTest` and `learn/pages/LoginPage.java` | — |
| 17 | (changes to `PlaywrightTestBase`, `pom.xml`, `.github/workflows/`) | — |
| 18 | your own `capstone` package | — |
