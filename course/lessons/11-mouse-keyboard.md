# Lesson 11 — Mouse and keyboard

**Goal:** perform realistic interactions: hover, drag and drop, shortcuts and scrolling.

## High-level, preferred
```java
loc.hover();
loc.dblclick();
loc.click(new Locator.ClickOptions().setButton(MouseButton.RIGHT));   // context menu
chip.dragTo(dropzone);
input.press("Enter");  input.press("Control+A");  page.keyboard().press("Meta+K"); // macOS ⌘
loc.scrollIntoViewIfNeeded();
```

## Low-level, for when high-level isn't enough
```java
BoundingBox box = handle.boundingBox();
page.mouse().move(box.x + box.width / 2, box.y + box.height / 2);
page.mouse().down();
page.mouse().move(box.x + 200, box.y, new Mouse.MoveOptions().setSteps(10)); // fires intermediate mousemove
page.mouse().up();
page.mouse().wheel(0, 400);   // scroll
page.keyboard().type("hello"); page.keyboard().down("Shift"); page.keyboard().up("Shift");
```
`setSteps` matters for sortable lists and splitters that only react to a
stream of `mousemove` events. If `dragTo` "does nothing", try the low-level
version.

**Cross-platform shortcuts:** use `ControlOrMeta+K`, which means ⌘ on macOS
and Ctrl elsewhere.

## Exercise — `learn/L11MouseKeyboardTest.java` (page `/interactions`)
1. Click and double-click counters.
2. Hover: the card shows details after a delay.
3. Drag a chip into the release zone, first with `dragTo` and then with the
   low-level mouse API.
4. Sortable list: reorder items and assert the new order with `hasText(String[])`.
5. Command palette: open it with `ControlOrMeta+K`, type to filter, and pick
   a command with the arrow keys and Enter.
6. Scroll a container with `mouse().wheel` and assert its scroll position
   using `evaluate("el => el.scrollTop")`.

Reference: `InteractionsTest`.
