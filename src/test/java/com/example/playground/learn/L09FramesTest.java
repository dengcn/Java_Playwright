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
 * Lesson 09 - Frames. Read course/lessons/09-frames-shadow.md first.
 * Reference answers: src/test/java/com/example/playground/e2e/
 */
@Disabled("Lesson 09: delete this line when you start the lesson")
@DisplayName("L09 Frames")
class L09FramesTest extends PlaywrightTestBase {

    @Test
    @DisplayName("Exercise 1: basic iframe")
    void exercise1_basicFrame() {
        open("/iframes");
        // TODO page.frameLocator("[data-testid='frame-level-1-iframe']") ...
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 2: four nested levels")
    void exercise2_nestedFourLevels() {
        open("/iframes");
        // TODO chain frameLocator four times
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 3: srcdoc + sandboxed frames")
    void exercise3_srcdocAndSandbox() {
        open("/iframes");
        // TODO prove they are scriptable
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 4: form inside a frame navigates only the frame")
    void exercise4_formInsideFrame() {
        open("/iframes");
        // TODO the top page URL stays the same
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 5: injected frame")
    void exercise5_dynamicFrame() {
        open("/iframes");
        // TODO inject it, then use it
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 6: legacy frameset")
    void exercise6_legacyFrameset() {
        open("/frameset");
        // TODO page.frame("left-pane"), page.frame("right-pane")
        fail("Not implemented yet");
    }
}
