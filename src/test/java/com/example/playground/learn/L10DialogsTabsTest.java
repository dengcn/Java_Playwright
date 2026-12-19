package com.example.playground.learn;

import com.example.playground.e2e.support.PlaywrightTestBase;
import com.microsoft.playwright.*;
import com.microsoft.playwright.options.*;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.nio.file.Path;
import java.util.List;
import java.util.regex.Pattern;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;
import static org.junit.jupiter.api.Assertions.*;

/**
 * Lesson 10 - Dialogs, modals and new tabs. Read course/lessons/10-dialogs-layers-tabs.md first.
 * Reference answers: src/test/java/com/example/playground/e2e/
 */
@Disabled("Lesson 10: delete this line when you start the lesson")
@DisplayName("L10 Dialogs, modals and new tabs")
class L10DialogsTabsTest extends PlaywrightTestBase {

    @Test
    @DisplayName("Exercise 1: alert, confirm, prompt")
    void exercise1_nativeDialogs() {
        open("/dialogs");
        // TODO register page.onceDialog(...) BEFORE each click
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 2: native <dialog> with return value")
    void exercise2_dialogElement() {
        open("/dialogs");
        // TODO open, close, assert the return value
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 3: delete confirmation needs typed text")
    void exercise3_typedConfirmation() {
        open("/dialogs");
        // TODO the button is enabled only after typing
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 4: 3 nested modals close with Escape")
    void exercise4_nestedModalsEscape() {
        open("/layers");
        // TODO assert the stack after each Escape
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 5: NEW: link opens a new tab")
    void exercise5_newTabPopup() {
        open("/showcase");
        // TODO Page popup = page.waitForPopup(() -> testId("link-blank").click());
        // TODO assertThat(popup).hasURL(Pattern.compile(".*/media"));
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 6: NEW: frameset opened in a new tab")
    void exercise6_framesetInNewTab() {
        open("/iframes");
        // TODO waitForPopup on testId("open-frameset"); then popup.frame("left-pane")
        fail("Not implemented yet");
    }
}
