# Lesson 09 — Frames and shadow DOM

**Goal:** reach into iframes (even 4 levels deep) and legacy framesets.

## FrameLocator: no switching
```java
FrameLocator frame = page.frameLocator("[data-testid='frame-level-1-iframe']");
frame.getByTestId("frame1-input").fill("Ada");

// Nested: chain them (these IDs are illustrative; find the real ones with Codegen)
page.frameLocator("#level1").frameLocator("#level2").frameLocator("#level3")
    .getByRole(AriaRole.BUTTON, new FrameLocator.GetByRoleOptions().setName("Go")).click();

// From a Locator of the <iframe> element itself:
page.getByTestId("frame-level-1-iframe").contentFrame().getByTestId("frame1-input");
```
**🚫 Selenium habit to drop:** there's no `driver.switchTo().frame()` and no
need to switch back. Each locator carries its own frame path.

## Frame objects, for framesets and named frames
```java
Frame left = page.frame("left-pane");          // by name attribute
assertThat(left.locator("h1")).isVisible();       // see FramesTest#legacyFrameset for the real text
page.frames();                                  // every frame, for debugging
```

## Dynamic frames
An iframe that is injected later is fine: the `FrameLocator` waits for the
frame *and* for the element inside it.

## Exercise — `learn/L09FramesTest.java`
1. `/iframes`: fill the input in the basic iframe and assert its echo.
2. `/iframes`: reach the deepest nested frame (4 levels) and assert its text.
3. `/iframes`: `srcdoc` and sandboxed frames are still scriptable. Prove it.
4. `/iframes`: submit the form inside an iframe, and assert that the **frame**
   navigated while the top page URL did not change.
5. `/iframes`: inject the dynamic frame, then use it.
6. `/frameset`: use `page.frame("left-pane")` and `page.frame("right-pane")`.

Reference: `FramesTest`.
