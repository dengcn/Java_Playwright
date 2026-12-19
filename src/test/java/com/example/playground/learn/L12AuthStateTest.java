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
 * Lesson 12 - Authentication and state. Read course/lessons/12-auth-state.md first.
 * Reference answers: src/test/java/com/example/playground/e2e/
 */
@Disabled("Lesson 12: delete this line when you start the lesson")
@DisplayName("L12 Authentication and state")
class L12AuthStateTest extends PlaywrightTestBase {

    @Test
    @DisplayName("Exercise 1: wrong credentials stay on /login")
    void exercise1_invalidLogin() {
        open("/login");
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 2: demo / secret creates a session cookie")
    void exercise2_validLoginCookie() {
        open("/login");
        // TODO context.cookies()
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 3: logout clears the session")
    void exercise3_logout() {
        open("/login");
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 4: second context reuses storageState")
    void exercise4_storageStateReuse() {
        open("/login");
        // TODO context.storageState(new BrowserContext.StorageStateOptions().setPath(Path.of("target/auth.json")))
        // TODO the browser field is private in the base class: use context.browser().newContext(...setStorageStatePath(...))
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 5: localStorage / sessionStorage / cookies")
    void exercise5_browserStorage() {
        open("/session");
        // TODO evaluate(...) + context.addCookies(...)
        fail("Not implemented yet");
    }
}
