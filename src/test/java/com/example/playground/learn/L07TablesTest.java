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
 * Lesson 07 - Tables and lists. Read course/lessons/07-tables.md first.
 * Reference answers: src/test/java/com/example/playground/e2e/
 */
@Disabled("Lesson 07: delete this line when you start the lesson")
@DisplayName("L07 Tables and lists")
class L07TablesTest extends PlaywrightTestBase {

    @Test
    @DisplayName("Exercise 1: filter rows")
    void exercise1_filter() {
        open("/tables");
        // TODO type a term; every remaining row contains it
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 2: sort a column")
    void exercise2_sort() {
        open("/tables");
        // TODO click header; assert aria-sort; snapshot + Java sort compare
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 3: select all + bulk action")
    void exercise3_selectAll() {
        open("/tables");
        // TODO select all; counter; bulk action enabled
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 4: remote pagination")
    void exercise4_remotePagination() {
        open("/tables");
        // TODO 5 rows, page "1"; next -> page "2" and "Item 06"
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 5: edit, add, remove rows")
    void exercise5_editAddRemove() {
        open("/tables");
        // TODO assert the row count after each change
        fail("Not implemented yet");
    }
}
