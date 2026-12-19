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
 * Lesson 08 - Dynamic content. Read course/lessons/08-dynamic-content.md first.
 * Reference answers: src/test/java/com/example/playground/e2e/
 */
@Disabled("Lesson 08: delete this line when you start the lesson")
@DisplayName("L08 Dynamic content")
class L08DynamicContentTest extends PlaywrightTestBase {

    @Test
    @DisplayName("Exercise 1: delayed content")
    void exercise1_delayed() {
        open("/dynamic");
        // TODO result + toast, no sleep
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 2: countdown reaches zero")
    void exercise2_countdown() {
        open("/dynamic");
        // TODO needs a longer assertion timeout - why?
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 3: polling reaches ready")
    void exercise3_polling() {
        open("/dynamic");
        // TODO state becomes "ready"
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 4: server-sent events")
    void exercise4_sse() {
        open("/dynamic");
        // TODO 5 ticks arrive
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 5: transient node")
    void exercise5_transient() {
        open("/dynamic");
        // TODO isVisible() then isHidden()
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 6: shadow DOM")
    void exercise6_shadowDom() {
        open("/dynamic");
        // TODO normal locators pierce open shadow roots
        fail("Not implemented yet");
    }
}
