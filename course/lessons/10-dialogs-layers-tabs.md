# Lesson 10 — Dialogs, modals and new tabs

**Goal:** handle the three kinds of "popup": native JavaScript dialogs, HTML
modals, and new browser tabs.

## 1. Native dialogs: `alert`, `confirm`, `prompt`
These block the page, so **register the handler before** the click:
```java
page.onceDialog(dialog -> {
    assertEquals("confirm", dialog.type());
    dialog.accept();             // or dialog.dismiss(); for a prompt: dialog.accept("answer")
});
page.getByTestId("btn-confirm").click();
```
`onDialog` handles every dialog; `onceDialog` handles only the next one.
By default, Playwright **dismisses** dialogs if no handler is registered.

## 2. HTML modals and drawers
They're just DOM, so use normal locators and assertions. For stacked modals,
assert the **top** one with `getByRole(AriaRole.DIALOG)` and its name, then
press `Escape` and assert that only the top layer closed.

## 3. New tabs and popups (not covered by the reference suite; new skill)
```java
Page popup = page.waitForPopup(() -> page.getByTestId("link-blank").click());
popup.waitForLoadState();
assertThat(popup).hasURL(Pattern.compile(".*/media"));
popup.close();
```
For tabs opened by other means, use `context.waitForPage(() -> …)`.
`context.pages()` lists all open tabs.

## Exercise — `learn/L10DialogsTabsTest.java`
1. `/dialogs`: accept an `alert`, dismiss a `confirm`, and answer a `prompt`.
   Assert the page shows each result.
2. `/dialogs`: open the native `<dialog>` element and close it with a return
   value.
3. `/dialogs`: in the delete-confirmation modal, the button is enabled only
   after you type the confirmation text.
4. `/layers`: open 3 nested modals, then press Escape 3 times, asserting the
   stack after each press.
5. **New:** `/showcase`, the "Opens a new tab ↗" link (`link-blank`). Capture
   the popup and assert its URL and heading. Then do the same for the
   "Open frameset in a new tab" link on `/iframes` (`open-frameset`), and use
   `popup.frame("left-pane")`.

Reference: `DialogsTest`, `LayersTest`. Exercise 5 has no reference; you're
writing it fresh.
