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
 * Lesson 04 - Actions and web-first assertions. Read course/lessons/04-actions-assertions.md first.
 * Reference answers: src/test/java/com/example/playground/e2e/
 */
@Disabled("Lesson 04: delete this line when you start the lesson")
@DisplayName("L04 Actions and web-first assertions")
class L04ActionsAssertionsTest extends PlaywrightTestBase {

    @Test
    @DisplayName("Exercise 1: Primary button raises a toast")
    void exercise1_primaryButtonToast() {
        open("/showcase");
        // TODO click Primary (by role); assert lastToast() contains "Primary button clicked"
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 2: delayed content without sleep")
    void exercise2_delayedWithoutSleep() {
        open("/dynamic");
        // TODO click load-slow; assert slow-result is visible - no Thread.sleep
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 3: rewrite a flaky sleep + isVisible snippet")
    void exercise3_rewriteFlakySnippet() {
        open("/showcase");
        // TODO see lesson 04 exercise 3
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 4: not() / isHidden after closing something")
    void exercise4_assertHidden() {
        open("/showcase");
        // TODO open something closable, close it, assert it is hidden
        fail("Not implemented yet");
    }
}
