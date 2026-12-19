# Playwright for Java Developers — a hands-on course

You already know Java, JUnit and Maven. This course teaches **Playwright**:
how it drives a browser, how to find elements reliably, how to wait without
`Thread.sleep`, and how to build a test framework you would trust in a real
project.

Everything runs locally against the **Playground** app in this repo (Spring
Boot), so no lesson depends on an external website.

> 🧭 **New here?** Read [`STUDY-GUIDE.md`](STUDY-GUIDE.md) first: setup in IntelliJ,
> the daily routine, what to do when stuck, and where the code is for each lesson.

---

## How the course works

Each lesson has three parts:

| Part | Where | What you do |
|---|---|---|
| 📖 **Lesson** | `course/lessons/NN-*.md` | Read the concepts, Java examples and "Selenium habit to drop" notes |
| ✍️ **Exercise** | `src/test/java/com/example/playground/learn/LNN*Test.java` | Delete the `@Disabled` line, fill in the `// TODO`s, make it pass |
| ✅ **Reference** | `src/test/java/com/example/playground/e2e/*Test.java` | The existing 85-test suite, which serves as the answer key. Look only **after** you try. |

```bash
# Run only your current lesson
mvn test -Dtest=L05FormsTest

# Watch it in a real browser, slowed down
mvn test -Dtest=L05FormsTest -Dplaywright.headless=false -Dplaywright.slowmo=300

# The full reference suite should stay green: 85 tests
mvn test -Dtest='com.example.playground.e2e.*Test'
```

> The `learn` exercises are `@Disabled` until you start them, so `mvn test`
> stays green while you go.

---

## Syllabus

Plan on about **1–1.5 hours per lesson**, or about 4 weeks at one lesson a day.

### Module A — Foundations
| # | Lesson | You will be able to… | Reference |
|---|---|---|---|
| 00 | [Setup and tour](lessons/00-setup.md) | Run the app, the suite, headed mode and Codegen on your machine | — |
| 01 | [Your first script](lessons/01-first-script.md) | Explain Playwright → Browser → BrowserContext → Page, without any framework | `L01FirstScriptTest` (runs as-is) |
| 02 | [The test harness](lessons/02-test-harness.md) | Read `PlaywrightTestBase`; explain per-class browser and per-test context | `PlaywrightTestBase` |
| 03 | [Locators](lessons/03-locators.md) | Choose role, label, text or test-id locators; chain, filter and pick nth | `NavigationSmokeTest` |
| 04 | [Actions, assertions, auto-waiting](lessons/04-actions-assertions.md) | Write web-first assertions; never sleep | `FormsTest`, `WidgetsTest` |

### Module B — Real-world UI
| # | Lesson | You will be able to… | Reference |
|---|---|---|---|
| 05 | [Forms and validation](lessons/05-forms.md) | Fill, check, select and validate inputs; handle server POSTs | `FormsTest` |
| 06 | [Dropdowns, comboboxes, widgets](lessons/06-dropdowns-widgets.md) | Native and ARIA selects, autocomplete, tags, tabs, calendars | `DropdownsTest`, `WidgetsTest` |
| 07 | [Tables and lists](lessons/07-tables.md) | Assert on collections, sort, filter, paginate | `TablesTest` |
| 08 | [Dynamic content and waiting](lessons/08-dynamic-content.md) | Polling, SSE, delayed and transient content, custom timeouts | `DynamicContentTest` |
| 09 | [Frames and shadow DOM](lessons/09-frames-shadow.md) | Nested iframes, framesets, shadow roots | `FramesTest` |
| 10 | [Dialogs, modals, new tabs](lessons/10-dialogs-layers-tabs.md) | alert/confirm/prompt, stacked modals, popups and new pages | `DialogsTest`, `LayersTest` |
| 11 | [Mouse and keyboard](lessons/11-mouse-keyboard.md) | Hover, drag and drop, shortcuts, scrolling | `InteractionsTest` |

### Module C — Beyond clicking
| # | Lesson | You will be able to… | Reference |
|---|---|---|---|
| 12 | [Authentication and state](lessons/12-auth-state.md) | Log in once, reuse `storageState`, cookies, localStorage | `LoginSessionTest` |
| 13 | [Network and API testing](lessons/13-network-api.md) | API tests, **mocking with `route`**, waiting for responses | `ApiAndMediaTest` (+ new skills) |
| 14 | [Files, downloads, screenshots](lessons/14-files-media.md) | Uploads, downloads, screenshot and visual checks | `ApiAndMediaTest` |
| 15 | [Debugging like a pro](lessons/15-debugging.md) | Trace Viewer, Inspector, headed/slow-mo, failure artifacts | `L15DebuggingTest` (broken on purpose) |

### Module D — Building a real framework
| # | Lesson | You will be able to… | Reference |
|---|---|---|---|
| 16 | [Page Object Model](lessons/16-page-objects.md) | Design page objects and components that keep tests readable | `learn/pages/` |
| 17 | [Cross-browser, parallel, CI](lessons/17-crossbrowser-parallel-ci.md) | Run on Chromium, Firefox and WebKit; parallelise safely; GitHub Actions | — |
| 18 | [Capstone project](lessons/18-capstone.md) | Build a small framework and suite end to end | — |

---

## Progress tracker

Copy this into your own notes and tick items as you finish them.

```
[ ] 00 Setup        [ ] 05 Forms        [ ] 10 Dialogs/tabs  [ ] 15 Debugging
[ ] 01 First script [ ] 06 Dropdowns    [ ] 11 Mouse/keys    [ ] 16 Page objects
[ ] 02 Harness      [ ] 07 Tables       [ ] 12 Auth/state    [ ] 17 X-browser/CI
[ ] 03 Locators     [ ] 08 Dynamic      [ ] 13 Network/API   [ ] 18 Capstone
[ ] 04 Assertions   [ ] 09 Frames       [ ] 14 Files
```

## Three rules for the whole course
1. **Never use `Thread.sleep`.** Playwright waits for you; lesson 04 explains how.
2. **Prefer what the user sees.** Roles, labels and text come first; test IDs
   are the fallback; CSS and XPath are the last resort.
3. **Each test stands alone.** It gets a fresh browser context and must not
   depend on another test's leftovers.

## Official docs
- Playwright Java: https://playwright.dev/java/docs/intro
- API reference: https://playwright.dev/java/docs/api/class-playwright
