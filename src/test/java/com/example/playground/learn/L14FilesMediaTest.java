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
 * Lesson 14 - Files and media. Read course/lessons/14-files-media.md first.
 * Reference answers: src/test/java/com/example/playground/e2e/
 */
@Disabled("Lesson 14: delete this line when you start the lesson")
@DisplayName("L14 Files and media")
class L14FilesMediaTest extends PlaywrightTestBase {

    @Test
    @DisplayName("Exercise 1: single + multiple file inputs")
    void exercise1_uploads() {
        open("/showcase");
        // TODO create files in a JUnit @TempDir
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 2: media dropzone upload")
    void exercise2_dropzoneUpload() {
        open("/media");
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 3: direct + blob downloads")
    void exercise3_downloads() {
        open("/media");
        // TODO page.waitForDownload(...)
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 4: canvas changes after drawing")
    void exercise4_canvasScreenshot() {
        open("/media");
        // TODO compare locator.screenshot() before and after
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 5: video plays")
    void exercise5_videoPlays() {
        open("/media");
        // TODO evaluate("v => v.play()"); hasJSProperty("paused", false)
        fail("Not implemented yet");
    }
}
