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
 * Lesson 06 - Dropdowns and widgets. Read course/lessons/06-dropdowns-widgets.md first.
 * Reference answers: src/test/java/com/example/playground/e2e/
 */
@Disabled("Lesson 06: delete this line when you start the lesson")
@DisplayName("L06 Dropdowns and widgets")
class L06DropdownsWidgetsTest extends PlaywrightTestBase {

    @Test
    @DisplayName("Exercise 1: native single + multi select")
    void exercise1_nativeSelects() {
        open("/dropdowns");
        // TODO selectOption(...) / selectOption(new String[]{...})
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 2: custom ARIA select via roles")
    void exercise2_ariaSelectByRole() {
        open("/dropdowns");
        // TODO click the combobox, pick an OPTION by name, assert label + aria-expanded
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 3: remote autocomplete")
    void exercise3_remoteAutocomplete() {
        open("/dropdowns");
        // TODO pressSequentially, wait for options, pick one
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 4: listbox with keyboard only")
    void exercise4_listboxKeyboard() {
        open("/dropdowns");
        // TODO focus, ArrowDown, Enter
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 5: tag input add/remove")
    void exercise5_tagInput() {
        open("/showcase");
        // TODO add 3, remove 1, assert hasCount
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 6: tabs switch panels")
    void exercise6_tabs() {
        open("/showcase");
        // TODO click a tab, assert its panel is visible and the others are hidden
        fail("Not implemented yet");
    }
}
