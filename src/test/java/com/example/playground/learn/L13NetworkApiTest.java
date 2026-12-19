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
 * Lesson 13 - Network and API. Read course/lessons/13-network-api.md first.
 * Reference answers: src/test/java/com/example/playground/e2e/
 */
@Disabled("Lesson 13: delete this line when you start the lesson")
@DisplayName("L13 Network and API")
class L13NetworkApiTest extends PlaywrightTestBase {

    @Test
    @DisplayName("Exercise 1: GET + POST /api/echo")
    void exercise1_echoApi() {
        open("/");
        // TODO APIRequestContext api = context.request(); api.get(baseUrl + "/api/echo?message=hi")
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 2: /api/fail returns 500")
    void exercise2_failApi() {
        open("/");
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 3: NEW: mock /api/items with one row")
    void exercise3_mockOneRow() {
        open("/tables");
        // TODO register page.route(...) BEFORE open("/tables") - move the open() call below it
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 4: NEW: route.abort() shows \"Failed to load\"")
    void exercise4_mockNetworkFailure() {
        open("/tables");
        // TODO register the route before open()
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 5: NEW: /api/slow -> 500 shows slow-error")
    void exercise5_mockServerError() {
        open("/dynamic");
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 6: NEW: waitForResponse on /api/slow")
    void exercise6_waitForResponse() {
        open("/dynamic");
        // TODO Response r = page.waitForResponse("**/api/slow**", () -> testId("load-slow").click());
        fail("Not implemented yet");
    }
}
