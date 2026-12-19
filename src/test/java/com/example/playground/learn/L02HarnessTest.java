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
 * Lesson 02 - Test harness. Read course/lessons/02-test-harness.md first.
 * Reference answers: src/test/java/com/example/playground/e2e/
 */
@Disabled("Lesson 02: delete this line when you start the lesson")
@DisplayName("L02 Test harness")
class L02HarnessTest extends PlaywrightTestBase {

    @Test
    @DisplayName("Exercise 1: home page has the expected title")
    void exercise1_titleOfHome() {
        open("/");
        // TODO assertThat(page).hasTitle(Pattern.compile(...))
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 2: url() starts with baseUrl")
    void exercise2_baseUrlAndPort() {
        open("/");
        // TODO System.out.println(baseUrl + " on port " + port);
        // TODO assert url() starts with baseUrl
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 3: a helper in your own class")
    void exercise3_ownHelper() {
        open("/");
        // TODO add a heading() helper to this class and use it here
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 4: fail on purpose, then read target/playwright-artifacts/")
    void exercise4_failOnPurpose() {
        open("/");
        // TODO make this fail, inspect the screenshot and trace, then fix it
        fail("Not implemented yet");
    }
}
