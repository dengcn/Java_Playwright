package com.example.playground.e2e;

import com.example.playground.e2e.support.PlaywrightTestBase;
import com.microsoft.playwright.Browser;
import com.microsoft.playwright.BrowserContext;
import com.microsoft.playwright.Page;
import com.microsoft.playwright.options.Cookie;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.regex.Pattern;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DisplayName("Login, cookies and browser storage")
class LoginSessionTest extends PlaywrightTestBase {

    @Test
    @DisplayName("invalid credentials keep the user on the login page")
    void invalidCredentialsShowError() {
        open("/login");
        testId("login-username").fill("demo");
        testId("login-password").fill("not-the-password");
        testId("login-submit").click();

        assertThat(page).hasURL(Pattern.compile("/login$"));
        assertThat(testId("login-error")).isVisible();
        assertThat(testId("login-error")).containsText("Invalid credentials");
        assertThat(testId("server-user")).hasCount(0);
    }

    @Test
    @DisplayName("demo / secret signs in and creates an HTTP session")
    void validCredentialsCreateSession() {
        open("/login");
        page.getByLabel("Username").fill("demo");
        page.getByLabel("Password").fill("secret");
        testId("login-submit").click();

        assertThat(page).hasURL(Pattern.compile("/session$"));
        assertThat(testId("server-user")).hasText("demo");
        assertThat(testId("server-login-count")).hasText("1");
        assertThat(testId("server-auth-state")).hasText("authenticated");
        assertThat(testId("server-session-id")).not().hasText("—");

        Cookie sessionCookie = context.cookies().stream()
                .filter(cookie -> "JSESSIONID".equals(cookie.name))
                .findFirst()
                .orElseThrow(() -> new AssertionError("JSESSIONID cookie was not created"));
        assertTrue(sessionCookie.httpOnly, "the session cookie should be HttpOnly");
    }

    @Test
    @DisplayName("logout invalidates the server-side session")
    void logoutInvalidatesSession() {
        open("/login");
        testId("login-username").fill("demo");
        testId("login-password").fill("demo");
        testId("login-submit").click();
        assertThat(testId("server-user")).hasText("demo");

        testId("session-logout-link").click();

        assertThat(page).hasURL(Pattern.compile("/login\\?logout$"));
        assertThat(testId("logout-banner")).isVisible();
        assertThat(testId("logout-banner")).containsText("Signed out");
    }

    @Test
    @DisplayName("storageState can be reused by a second browser context")
    void storageStateIsReusable() {
        open("/login");
        testId("login-username").fill("demo");
        testId("login-password").fill("secret");
        testId("login-submit").click();
        assertThat(testId("server-user")).hasText("demo");

        String state = context.storageState();

        BrowserContext authenticated = context.browser().newContext(
                new Browser.NewContextOptions().setStorageState(state));
        try {
            Page secondPage = authenticated.newPage();
            secondPage.navigate(baseUrl + "/session");
            assertThat(secondPage.getByTestId("server-user")).hasText("demo");
            assertThat(secondPage.getByTestId("server-auth-state")).hasText("authenticated");
        } finally {
            authenticated.close();
        }
    }

    @Test
    @DisplayName("localStorage and sessionStorage round-trip through the UI")
    void browserStorageRoundTrips() {
        open("/session");

        testId("local-key").fill("theme");
        testId("local-value").fill("midnight");
        testId("local-save").click();
        assertThat(testId("local-status")).hasText("Saved theme");
        assertThat(testId("local-dump")).containsText("theme = midnight");
        assertEquals("midnight", page.evaluate("() => localStorage.getItem('theme')"));

        page.reload();
        assertEquals("midnight", page.evaluate("() => localStorage.getItem('theme')"));
        assertThat(testId("local-dump")).containsText("theme = midnight");

        testId("session-key").fill("draft");
        testId("session-value").fill("step-2");
        testId("session-save").click();
        assertThat(testId("session-status")).hasText("Saved draft");
        assertEquals("step-2", page.evaluate("() => sessionStorage.getItem('draft')"));
    }

    @Test
    @DisplayName("a cookie set in the page is visible to Playwright")
    void cookieSetFromPage() {
        open("/session");

        testId("cookie-name").fill("flavour");
        testId("cookie-value").fill("oatmeal");
        testId("cookie-set").click();

        assertThat(testId("cookie-status")).hasText("Cookie set: flavour");
        assertThat(testId("cookie-dump")).containsText("flavour=oatmeal");

        boolean found = context.cookies().stream()
                .anyMatch(cookie -> "flavour".equals(cookie.name) && "oatmeal".equals(cookie.value));
        assertTrue(found, "Playwright should see the cookie created by document.cookie");
    }
}
