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
 * Lesson 05 - Forms. Read course/lessons/05-forms.md first.
 * Reference answers: src/test/java/com/example/playground/e2e/
 */
@Disabled("Lesson 05: delete this line when you start the lesson")
@DisplayName("L05 Forms")
class L05FormsTest extends PlaywrightTestBase {

    @Test
    @DisplayName("Exercise 1: native inputs keep their values")
    void exercise1_happyPath() {
        open("/showcase");
        // TODO fill / check / selectOption, then assert each value
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 2: custom validation flow")
    void exercise2_customValidation() {
        open("/showcase");
        // TODO submit empty -> 4 errors; fix fields -> success + toast
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 3: HTML5 constraint validation")
    void exercise3_html5Validation() {
        open("/showcase");
        // TODO invalid zip/email -> result lists invalid fields; evaluate("el => el.validity.valid")
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 4: server-side POST echo")
    void exercise4_serverRoundTrip() {
        open("/showcase");
        // TODO submit the echo form, assert /form/echo shows your values
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 5: reset restores defaults")
    void exercise5_reset() {
        open("/showcase");
        // TODO change values, reset, assert defaults
        fail("Not implemented yet");
    }
}
