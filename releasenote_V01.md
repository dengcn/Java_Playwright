# Release Note — V01

**Project:** Playwright Playground (Java + Spring Boot)
**Version:** V01 / `1.0.0`
**Release date:** 2026-11-27
**Status:** Complete — build and full Playwright suite green

---

## 1. Summary

V01 delivers a self-contained Spring Boot web application that acts as a practice target for
Playwright with Java. The application exposes every major DOM feature a UI test may need
(forms, iframes nested four levels deep, legacy framesets, dropdowns and menus, modals, drawers,
shadow DOM, drag and drop, dynamic content, SSE, uploads, downloads and a JSON API), together with
an end-to-end Playwright test suite covering those features.

**Verification**

```
Tests run: 85, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

The packaged application was started on port 8080 and every page route returned HTTP 200.

---

## 2. What is included in V01

### Application

| Area | Delivered |
|------|-----------|
| Framework | Spring Boot 4.1.1, Java 21, Thymeleaf |
| Navigation | Home, three-level navigation (`/level-1`, `/level-2`, `/showcase`), deep links with hashes |
| Forms | All native input types, custom validation, HTML5 constraint validation, server-side POST echo, reset |
| Selection widgets | Native single/multi selects, custom ARIA select, listbox, datalist, remote autocomplete combobox, tag input, transfer list |
| Advanced widgets | Rating, stepper, calendar, tabs, accordion, collapse, pagination, toasts, progress, alerts |
| Frames | Same-origin, sandboxed, `srcdoc`, dynamically injected, shadow-DOM-embedded and four-level nested iframes; legacy `<frameset>` |
| Overlays | Nested modals, drawers, tooltips, popovers, z-index layer inspector, context menus |
| Dialogs | `alert`, `confirm`, `prompt`, native `<dialog>`, custom confirmation modal |
| Dynamic content | Delayed responses, countdown, polling, server-sent events, infinite feed, lazy images, shadow DOM, transient/mutated nodes, runtime iframe |
| Interactions | Click/double-click, hover, drag and drop, sortable list, keyboard shortcuts, command palette, scrolling, splitter |
| Tables | Filtering, sorting, selection, bulk actions, remote pagination, editable cells, add/remove rows, empty state |
| Media | Image preview, dropzone upload, video, audio, canvas drawing, SVG, clipboard, download |
| Session | Server session, cookies, `localStorage`, `sessionStorage`, login/logout |
| API | Echo (GET/POST), autocomplete, paginated items, slow response, polling status, deliberate 500, upload, download, SSE, time |

### Test suite

Twelve Playwright Java test classes covering 85 scenarios:

`NavigationSmokeTest`, `FormsTest`, `DropdownsTest`, `WidgetsTest`, `TablesTest`, `FramesTest`,
`LayersTest`, `DialogsTest`, `DynamicContentTest`, `InteractionsTest`, `LoginSessionTest`,
`ApiAndMediaTest`.

Shared harness: `PlaywrightTestBase` starts Spring Boot on a random port, launches Chromium once per
class, creates a fresh browser context per test, records traces and saves failure artifacts
(screenshot, HTML, trace) under `target/playwright-artifacts/`.

### Documentation

* `README.md` — setup, browser installation, commands, route map, API list, test coverage,
  debugging and troubleshooting.
* `.gitignore` — Maven, IDE and Playwright output.

---

## 3. Fixes shipped in V01

### Application fixes found by the tests

1. **Transfer list did not move options** — the Add/Remove buttons lived outside the
   `data-transfer` root, so `widgets.js` aborted with a null `addEventListener`. Markup restructured
   so the buttons are inside the component root.
2. **"Scroll to row 15" did nothing** — the handler was bound to a non-existent id
   (`#scroll-row-15-button`) and aborted the rest of `interactions.js`. Selector corrected and the
   inner scroll container is now scrolled explicitly instead of relying on `scrollIntoView()`.
3. **Right-click menus closed immediately** — Playwright's scroll-into-view fires a `scroll` event
   in the same tick as `contextmenu`, and the scroll listener hid the menu. A short open-guard was
   added on both context-menu implementations.

### Test fixes

1. `ApiAndMediaTest` — Spring Boot 4 uses Jackson 3 (`tools.jackson.*`); replaced the unavailable
   `com.fasterxml.jackson.databind.ObjectMapper` with Jayway JsonPath.
2. Corrected select option values (`spring` / `quarkus`), drawer filter option (`Failed`), native
   dialog button (`Confirm`), accordion item and transfer-list counts.
3. Scoped the tag-input remove locator to avoid a strict-mode collision with the static chip demo.
4. Drawers are moved off-screen with a CSS transform and remain "visible" to Playwright; assertions
   now check the semantic `aria-hidden` state.
5. Removed a race against the countdown's intermediate "Counting down" label.

---

## 4. How to run

```powershell
$env:JAVA_HOME = "C:\Program Files\Microsoft\jdk-21.0.2.13-hotspot"

# once: install the Chromium build matching Playwright 1.65.1
mvn exec:java -Dexec.args="install chromium"

# run the playground
mvn spring-boot:run
# → http://localhost:8080

# run the full Playwright suite
mvn test

# headed / slow-motion
mvn test -Dplaywright.headless=false -Dplaywright.slowmo=250

# one class or one method
mvn test -Dtest=FramesTest
mvn test -Dtest=DropdownsTest#contextMenu
```

Package and run the jar:

```powershell
mvn -DskipTests package
java -jar target\playwright-playground-1.0.0.jar --server.port=8080
```

---

## 5. Prompts captured from the terminal

### 5.1 Original project prompt — 2026-11-25 13:40

> I am planning a Playwright Java learning project, I need to prepare a sample Java project first, please create a Java Spring Boot UI prject which all the possible UI element possible to be shown on the layered page, and ensure complicated iFrame and dropdown on hover etc in the project. You can create all source code and resource, build file, maven file etc under this folder

### 5.2 Continuation prompts — 2026-11-25

14:53
> Please check the history of this session, and continue and work to build java app for the use of Playwright

14:55
> Please check the history of this session, and continue and work to build java app for the use of Playwright

14:56
> Please check the history of this session, and continue and work to build java app for the use of Playwright

19:08
> Please check the history of this session, and continue and work to build java app for the use of Playwright

19:09
> Please check the history of this session, and continue and work to build java app for the use of Playwright

19:45
> Please check the history of this session, and continue and work to build java app for the use of Playwright

19:46
> Please check the history of this session, and continue and work to build java app for the use of Playwright

19:48
> This is the folder where stored work of building Java Spring Boot app to build app containning all elements where PlayWright can detect, like iframe, modem dropdown etc.  Please check if the project is complete or not, if not, continue

20:07
> This is the folder where stored work of building Java Spring Boot app to build app containning all elements where PlayWright can detect, like iframe, modem dropdown etc.  Please check if the project is complete or not, if not, continue

20:14
> This is the folder where stored work of building Java Spring Boot app to build app containning all elements where PlayWright can detect, like iframe, modem dropdown etc.  Please check if the project is complete or not, if not, continue

### 5.3 Release-note request — 2026-11-27 15:05

> Please copy all the prompt in terminal to releasenote_V01

---

## 6. Terminal verification highlights

```
[INFO] Tests run: 85, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
```

Route check against the packaged jar:

```
200 /
200 /showcase
200 /dropdowns
200 /iframes
200 /frameset
200 /dialogs
200 /dynamic
200 /interactions
200 /tables
200 /media
200 /layers
200 /login
200 /session
200 /api/echo?message=ping
200 /api/items?page=1&size=3
```

---

## 7. Known notes

* Playwright Java is pinned to `1.65.1`; browser binaries must be installed for that version.
* The Playwright dependency is `test`-scoped, so the production jar stays small.
* Tests start their own application instance on a random port; an app already running on 8080 does
  not conflict with `mvn test`.
* Failure artifacts are written to `target/playwright-artifacts/` and can be opened with:

  ```powershell
  mvn exec:java -Dexec.args="show-trace target/playwright-artifacts/<name>-trace.zip"
  ```