package com.example.playground.learn;

import com.example.playground.e2e.support.PlaywrightTestBase;
import com.microsoft.playwright.options.AriaRole;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Lesson 15 - debugging. Read course/lessons/15-debugging.md.
 *
 * <p><b>Every test here is broken on purpose.</b> Remove {@code @Disabled}, run the class,
 * and fix each test using the tools from the lesson: the error's call log, the trace in
 * target/playwright-artifacts/, PWDEBUG=1 and headed mode. Don't guess. In each test,
 * add a comment naming the tool that showed you the cause.</p>
 */
@Disabled("Lesson 15: delete this line when you start the lesson")
@DisplayName("L15 Debugging (broken on purpose)")
class L15DebuggingTest extends PlaywrightTestBase {

    @Test
    @DisplayName("Bug 1: the locator is too broad")
    void bug1_strictMode() {
        open("/");
        page.getByRole(AriaRole.LINK).click();
        assertThat(page).hasURL(java.util.regex.Pattern.compile(".*/showcase"));
    }

    @Test
    @DisplayName("Bug 2: reads the page state too early")
    void bug2_timing() {
        open("/dynamic");
        testId("load-slow").click();
        assertTrue(testId("slow-result").isVisible(), "the delayed result should be shown");
    }

    @Test
    @DisplayName("Bug 3: the confirm dialog is not handled the way the test expects")
    void bug3_dialog() {
        open("/dialogs");
        testId("btn-confirm").click();
        assertThat(testId("native-dialog-result")).containsText("confirm → true");
    }

    @Test
    @DisplayName("Bug 4: looks for an element in the wrong frame")
    void bug4_wrongFrame() {
        page.setDefaultTimeout(3_000);   // fail fast instead of waiting 15 s
        open("/iframes");
        testId("frame1-input").fill("Ada");
        testId("frame1-button").click();
        assertThat(testId("frame1-output")).hasText("hello, Ada");
    }
}
