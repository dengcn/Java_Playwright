package com.example.playground.e2e;

import com.example.playground.e2e.support.PlaywrightTestBase;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.regex.Pattern;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;

@DisplayName("Navigation and smoke checks")
class NavigationSmokeTest extends PlaywrightTestBase {

    @Test
    @DisplayName("home page renders the module catalogue")
    void homeRendersModules() {
        open("/");

        assertThat(page).hasTitle(Pattern.compile("Home .* Playwright Playground"));
        assertThat(testId("home-page")).isVisible();
        assertThat(testId("primary-nav")).isVisible();
        assertThat(page.getByTestId("module-card")).hasCount(4);
        assertThat(testId("site-footer")).containsText("Playwright Playground");
    }

    @Test
    @DisplayName("primary navigation moves between showcase and home")
    void primaryNavigationWorks() {
        open("/");

        testId("nav-showcase").click();
        assertThat(page).hasURL(Pattern.compile("/showcase$"));
        assertThat(testId("showcase-page")).isVisible();

        testId("nav-home").click();
        assertThat(page).hasURL(Pattern.compile("/$"));
        assertThat(testId("home-page")).isVisible();
    }

    @Test
    @DisplayName("three-level navigation keeps the module in the query string")
    void threeLevelNavigation() {
        open("/level-1");
        assertThat(testId("level-1-page")).isVisible();
        assertThat(testId("module-grid")).isVisible();

        testId("module-forms").click();
        assertThat(page).hasURL(Pattern.compile("/level-2\\?module=forms$"));
        assertThat(testId("level-2-page")).isVisible();
        assertThat(testId("section-list")).isVisible();

        testId("level2-showcase-link").click();
        assertThat(page).hasURL(Pattern.compile("/showcase$"));
        assertThat(testId("showcase-page")).isVisible();
    }

    @Test
    @DisplayName("the More menu exposes the deep-dive pages")
    void moreMenuExposesDeepDives() {
        open("/");

        testId("nav-more-trigger").click();
        assertThat(testId("nav-more-menu")).isVisible();
        assertThat(testId("more-session")).isVisible();
        assertThat(testId("more-dialogs")).isVisible();

        testId("more-session").click();
        assertThat(page).hasURL(Pattern.compile("/session$"));
        assertThat(testId("session-page")).isVisible();
    }

    @Test
    @DisplayName("unknown route returns the Spring Boot error page")
    void unknownRouteShowsError() {
        page.navigate(baseUrl + "/this-route-does-not-exist");

        assertThat(page.locator("body")).containsText("This application has no explicit mapping");
    }
}
