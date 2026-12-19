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
 * Lesson 03 - Locators. Read course/lessons/03-locators.md first.
 * Reference answers: src/test/java/com/example/playground/e2e/
 */
@DisplayName("L03 Locators")
class L03LocatorsTest extends PlaywrightTestBase {

    @Test
    @DisplayName("Exercise 1: sign in with getByLabel + getByRole")
    void exercise1_loginWithLabelsAndRoles() {
        open("/login");

        // getByLabel finds an input through its <label for="...">, the way a user reads the form.
        page.getByLabel("Username").fill("demo");
        page.getByLabel("Password").fill("demo");

        // getByRole finds the button by its role and its accessible name (the visible text "Sign in").
        // A plain getByRole(BUTTON) would match "Sign in" and "Reset" -> strict-mode violation.
        page.getByRole(AriaRole.BUTTON, new Page.GetByRoleOptions().setName("Sign in")).click();

        // A good login redirects to /session. hasURL retries until the redirect has happened.
        assertThat(page).not().hasURL(Pattern.compile("/login"));
        assertThat(page).hasURL(Pattern.compile("/session$"));
    }

    @Test
    @DisplayName("Exercise 2: scope getByLabel(\"Email\") to the Form basics section")
    void exercise2_scopeToResolveStrictness() {
        open("/showcase");
        // TODO fill Full name; try getByLabel("Email") -> strict violation; fix by scoping
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 3: 4 module cards")
    void exercise3_countModuleCards() {
        open("/");
        // TODO assertThat(page.locator("article.card")).hasCount(4)
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 4: filter links to \"Nested iframes\" and click")
    void exercise4_filterAndClick() {
        open("/");
        // TODO getByRole(LINK) filtered by hasText "Nested iframes" -> click; assert hasURL .*/iframes
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 5: trigger and fix a strict-mode violation")
    void exercise5_strictModeOnPurpose() {
        open("/");
        // TODO page.getByRole(AriaRole.LINK).click() -> read the error, then fix
        fail("Not implemented yet");
    }
}
