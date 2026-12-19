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
 * Lesson 11 - Mouse and keyboard. Read course/lessons/11-mouse-keyboard.md first.
 * Reference answers: src/test/java/com/example/playground/e2e/
 */
@Disabled("Lesson 11: delete this line when you start the lesson")
@DisplayName("L11 Mouse and keyboard")
class L11MouseKeyboardTest extends PlaywrightTestBase {

    @Test
    @DisplayName("Exercise 1: click + double-click counters")
    void exercise1_clicks() {
        open("/interactions");
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 2: hover reveals details")
    void exercise2_hover() {
        open("/interactions");
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 3: drag a chip to the release zone")
    void exercise3_dragAndDrop() {
        open("/interactions");
        // TODO dragTo, then the low-level page.mouse() with setSteps
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 4: sortable list reorders")
    void exercise4_sortable() {
        open("/interactions");
        // TODO assert the order with hasText(String[])
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 5: ControlOrMeta+K command palette")
    void exercise5_commandPalette() {
        open("/interactions");
        // TODO open, filter, ArrowDown + Enter
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 6: mouse wheel scrolls a container")
    void exercise6_wheelScroll() {
        open("/interactions");
        // TODO page.mouse().wheel(0, 400); evaluate("el => el.scrollTop")
        fail("Not implemented yet");
    }
}
