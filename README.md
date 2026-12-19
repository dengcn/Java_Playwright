# Playwright Playground (Java + Spring Boot)

A self-contained Spring Boot web application built as a **practice target for Playwright with Java**.
It contains almost every DOM feature a UI test may need to automate: native and custom form
controls, iframes nested four levels deep, a legacy `<frameset>`, modals and drawers, dropdowns and
menus, drag and drop, shadow DOM, async content, server-sent events, uploads, downloads and a JSON API.

The second half of the project is an **end-to-end test suite written with Playwright Java**. The
tests run against the real application on a random port, use stable `data-testid` hooks, and save a
screenshot, page HTML and Playwright trace whenever a test fails.

> 🎓 **Learning Playwright?** Start with the course in [`course/README.md`](course/README.md):
> 19 lessons from setup to a capstone project, with exercises in
> `src/test/java/com/example/playground/learn/` and this suite as the answer key.

---

## Requirements

| Tool | Version used here |
|------|-------------------|
| JDK | 21 |
| Maven | 3.9+ |
| Playwright Java | 1.65.1 |
| Spring Boot | 4.1.1 |

No Node.js installation is required — Playwright Java drives the browser over its own protocol.

> **Windows tip:** if `JAVA_HOME` points to a missing JDK, set it for the current shell:
> ```powershell
> $env:JAVA_HOME = "C:\Program Files\Microsoft\jdk-21.0.2.13-hotspot"
> ```

---

## Quick start

```bash
# 1. Install the Chromium build that matches Playwright 1.65.1 (once)
mvn exec:java -Dexec.args="install chromium"

# 2. Run the playground
mvn spring-boot:run
#    → http://localhost:8080

# 3. Run the full Playwright suite (starts its own app instance)
mvn test
```

Useful variants:

```bash
# Watch the browser while tests run
mvn test -Dplaywright.headless=false -Dplaywright.slowmo=250

# Run one test class / one method
mvn test -Dtest=FramesTest
mvn test -Dtest=DropdownsTest#contextMenu

# Install other browsers as well
mvn exec:java -Dexec.args="install firefox"
mvn exec:java -Dexec.args="install webkit"
```

The Playwright dependency is `test`-scoped, so the production jar stays small. All test
configuration lives in `pom.xml` as the `playwright.headless` and `playwright.slowmo` properties.

---

## What is in the playground?

| Route | What you can practise |
|-------|-----------------------|
| `/` | Module catalogue, navigation, cards, footer |
| `/level-1`, `/level-2` | Three-level navigation with query strings and deep links |
| `/showcase` | The mega page: every input type, validation, checkboxes/radios/switches, selects, datalist, combobox, tag input, rating, stepper, transfer list, calendar, tabs, accordion, collapse, alerts, toasts, progress, pagination, tables, overlays and more |
| `/dropdowns` | Native single/multi selects, custom ARIA select, listbox, remote autocomplete, checkable/radio menus, hover menu, mega menu, profile menu, right-click context menu |
| `/iframes` | Same-origin, sandboxed, `srcdoc`, dynamically injected, shadow-DOM-embedded iframes; four nested frame levels; form inside a frame |
| `/frameset` | A real legacy `<frameset>` with `page.frame("left-pane")` / `page.frame("right-pane")` |
| `/frames/*` | The individual frame documents used by the iframe demos |
| `/layers` | Three nested modals, drawers, z-index stack, layer inspector, form inside a modal |
| `/dialogs` | `alert` / `confirm` / `prompt`, native `<dialog>`, confirmation modal, toasts, drawers, filter drawer |
| `/dynamic` | Delayed responses, countdown, polling, server-sent events, infinite feed, lazy images, shadow DOM, transient nodes, mutation observer, runtime iframe |
| `/interactions` | Click/double-click, hover cards, context menu, drag and drop, sortable list, keyboard input, command palette (`Ctrl+K`), scrolling, splitter |
| `/tables` | Filtering, sorting, row selection, bulk actions, remote pagination, editable cells, add/remove rows, empty state |
| `/media` | Image preview, dropzone upload, video/audio, canvas drawing, SVG, clipboard, download |
| `/session` | Server session, cookies, `localStorage` / `sessionStorage`, cookie created by `document.cookie` |
| `/login` | Server-side authentication (`demo` / `demo` or `demo` / `secret`), logout |
| `/form/echo` | Server-side form POST echo page used by showcase, modal and frame forms |

Every interactive element that a test needs carries a stable `data-testid`. The site also has a
"test IDs" toggle in the header that outlines them in the browser.

### JSON API

| Endpoint | Purpose |
|----------|---------|
| `GET  /api/echo?message=...` | Echo a query parameter, returns message/length/timestamp |
| `POST /api/echo` | Echo a JSON body |
| `GET  /api/autocomplete?q=...` | Country autocomplete used by the remote combobox |
| `GET  /api/items?page=&size=` | Deterministic 43-row dataset for remote tables |
| `GET  /api/slow?ms=` | Delayed response for async tests |
| `GET  /api/status`, `POST /api/status/next`, `POST /api/status/reset` | Polling demo |
| `GET  /api/fail` | Deliberate HTTP 500 for negative-path tests |
| `GET  /api/random` | Random value |
| `POST /api/upload` | Multipart upload echo |
| `GET  /api/download` | Text file download |
| `GET  /api/events` | Server-sent events stream (5 ticks) |
| `GET  /api/time` | Current server time |

---

## Test suite

All test classes extend `PlaywrightTestBase`, which:

* starts Spring Boot on a random port (`@SpringBootTest(webEnvironment = RANDOM_PORT)`),
* launches one Chromium browser per test class,
* creates a fresh `BrowserContext` and `Page` for every test (isolated cookies/storage),
* starts tracing per test,
* writes `target/playwright-artifacts/<Class>-<method>.png`, `.html` and `-trace.zip` on failure.

| Test class | Coverage |
|------------|----------|
| `NavigationSmokeTest` | Home, primary nav, three-level nav, More menu, 404 page |
| `FormsTest` | Native inputs, custom validation, HTML5 constraint validation, server POST, reset |
| `DropdownsTest` | Native/multi selects, custom ARIA select, listbox keyboard use, remote combobox, menus, context menu, hash deep links |
| `WidgetsTest` | Static combobox, tag input, rating, stepper, transfer list, calendar, tabs, accordion/collapse, pagination |
| `TablesTest` | Filtering, sorting, select-all, remote pagination, editable/add/remove rows, empty state |
| `FramesTest` | Iframe by test id, four nested levels, `srcdoc`, sandbox, form inside frame, dynamic frame, shadow-root frame, legacy frameset |
| `LayersTest` | Nested modals + Escape order, stage layers, inspector, modal form POST |
| `DialogsTest` | Native `alert`/`confirm`/`prompt`, native `<dialog>`, delete confirmation, toasts, drawers, filters drawer |
| `DynamicContentTest` | Delayed content, countdown, polling, SSE, infinite feed, lazy images, shadow DOM, transient nodes, mutations, runtime iframe |
| `InteractionsTest` | Clicks, hover, context menu, drag and drop, sortable list, keyboard splitter, command palette, scrolling |
| `LoginSessionTest` | Invalid/valid login, logout, `storageState` reuse, localStorage/sessionStorage, page-set cookie |
| `ApiAndMediaTest` | API request context (GET/POST/500), uploads, downloads, canvas screenshot, video/audio, clipboard |

Current status: **85 tests, 0 failures**.

### Test helpers

```java
open("/iframes");                        // navigate to baseUrl + path
testId("frame1-input").fill("Ada");      // page.getByTestId(...)
lastToast();                             // most recent toast
url();                                   // current URL
```

---

## Project layout

```
src/main/java/com/example/playground/
├── PlaygroundApplication.java
└── web/
    ├── PageController.java      # page routes + module catalogue
    ├── ApiController.java       # JSON API, SSE, upload/download
    └── FormController.java      # server-side POST echo

src/main/resources/
├── templates/                   # Thymeleaf pages (showcase, iframes, dialogs, …)
│   └── frames/                  # documents loaded inside iframes/framesets
└── static/
    ├── css/app.css
    ├── js/                      # one behaviour script per page + app.js
    ├── img/                     # SVG fixtures, lazy images, map
    └── media/                   # video, audio, captions

src/test/java/com/example/playground/e2e/
├── support/PlaywrightTestBase.java
└── *Test.java                   # the 12 Playwright suites
```

---

## Failure artifacts and debugging

On a failure, look in `target/playwright-artifacts/`:

```bash
# Open the trace viewer (uses the Playwright CLI bundled with the test dependency)
mvn exec:java -Dexec.args="show-trace target/playwright-artifacts/FramesTest-nestedFrames-trace.zip"
```

Other debugging options:

```bash
# Headed browser + slow motion
mvn test -Dtest=FramesTest -Dplaywright.headless=false -Dplaywright.slowmo=400

# Playwright Inspector (pause on every action)
PWDEBUG=1 mvn test -Dtest=DropdownsTest#customSelect          # macOS / Linux
# Windows (cmd): set PWDEBUG=1   then   mvn test -Dtest=DropdownsTest#customSelect
```

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| `Chromium could not be launched` | `mvn exec:java -Dexec.args="install chromium"` |
| Browser revision mismatch after upgrading Playwright | Update `playwright.version` in `pom.xml`, then reinstall browsers |
| `JAVA_HOME` points to a missing JDK | Set `JAVA_HOME` to a real JDK 21 installation for the shell |
| Port 8080 already in use | Tests use a random port, so `mvn test` is unaffected; stop the running app before `spring-boot:run` |
| Tests pass headless but fail headed | Slow the run down with `-Dplaywright.slowmo=250` and watch the action |
| `strict mode violation` | The locator matched more than one element — scope it (`testId("tag-input").getByRole(...)`) or use `.first()` |

---

## Notes

* Playwright version is pinned to `1.65.1`; keep the browser install in sync with it.
* Spring Boot 4 uses Jackson 3 (`tools.jackson.*`). The API test parses JSON with Jayway JsonPath,
  which is already on the `spring-boot-starter-test` classpath.
* The app intentionally includes some real-world quirks (off-screen drawers, delayed content,
  nested modals) so tests have to use semantic assertions and auto-waiting instead of sleeps.