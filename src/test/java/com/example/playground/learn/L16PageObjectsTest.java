package com.example.playground.learn;

import com.example.playground.e2e.support.PlaywrightTestBase;
import com.example.playground.learn.pages.LoginPage;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.regex.Pattern;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;
import static org.junit.jupiter.api.Assertions.fail;

/** Lesson 16 - Page Object Model. Read course/lessons/16-page-objects.md. */
@Disabled("Lesson 16: delete this line when you start the lesson")
@DisplayName("L16 Page objects")
class L16PageObjectsTest extends PlaywrightTestBase {

    @Test
    @DisplayName("Example: sign in through the LoginPage object")
    void signInWithPageObject() {
        new LoginPage(page).open(baseUrl).signInAs("demo", "secret");
        assertThat(page).not().hasURL(Pattern.compile(".*/login.*"));
    }

    @Test
    @DisplayName("Exercise 1: wrong password shows the error (add LoginPage.error())")
    void exercise1_wrongPassword() {
        // TODO new LoginPage(page).open(baseUrl).signInAs("demo", "wrong");
        //      assertThat(login.error()).isVisible();
        fail("Not implemented yet");
    }

    @Test
    @DisplayName("Exercise 2: sort the table through a DataTable component")
    void exercise2_tablesPage() {
        // TODO create pages/TablesPage and pages/DataTable, then rewrite a lesson 07 test with them
        fail("Not implemented yet");
    }
}
