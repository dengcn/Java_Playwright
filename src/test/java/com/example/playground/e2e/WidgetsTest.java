package com.example.playground.e2e;

import com.example.playground.e2e.support.PlaywrightTestBase;
import com.microsoft.playwright.Locator;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.regex.Pattern;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

@DisplayName("Advanced widgets and showcase components")
class WidgetsTest extends PlaywrightTestBase {

    @Test
    @DisplayName("the static combobox filters and selects options")
    void staticCombobox() {
        open("/showcase");

        testId("combobox-input").click();
        assertThat(testId("combobox-list")).isVisible();

        testId("combobox-list").getByText("Canada").click();
        assertThat(testId("combobox-input")).hasValue("Canada");
    }

    @Test
    @DisplayName("tag input adds and removes chips")
    void tagInput() {
        open("/showcase");

        testId("tag-input-field").fill("playwright");
        testId("tag-input-field").press("Enter");
        testId("tag-input-field").fill("java");
        testId("tag-input-field").press("Enter");

        assertThat(page.getByTestId("tag")).hasCount(2);

        testId("tag-input").getByRole(com.microsoft.playwright.options.AriaRole.BUTTON,
                        new com.microsoft.playwright.Locator.GetByRoleOptions().setName("Remove playwright"))
                .click();

        assertThat(page.getByTestId("tag")).hasCount(1);
        assertThat(testId("tag-input")).containsText("java");
    }

    @Test
    @DisplayName("rating and stepper expose their values")
    void ratingAndStepper() {
        open("/showcase");

        testId("star-4").click();
        assertThat(testId("rating")).containsText("4.0");
        assertThat(testId("star-4")).hasClass(Pattern.compile("is-on"));

        testId("stepper-plus").click();
        testId("stepper-plus").click();
        assertThat(testId("stepper-input")).hasValue("5");

        testId("stepper-minus").click();
        assertThat(testId("stepper-input")).hasValue("4");
    }

    @Test
    @DisplayName("the transfer list moves options between panels")
    void transferList() {
        open("/showcase");

        testId("transfer-source").selectOption(new String[]{"Java", "SQL"});
        testId("transfer-add").click();

        // The target starts with "Playwright", so two moves make three.
        assertThat(testId("transfer-target").locator("option")).hasCount(3);
        assertThat(testId("transfer-target")).containsText("Java");

        testId("transfer-target").selectOption("Java");
        testId("transfer-remove").click();
        assertThat(testId("transfer-target").locator("option")).hasCount(2);
        assertThat(testId("transfer-source")).containsText("Java");
    }

    @Test
    @DisplayName("the calendar navigates months")
    void calendarNavigation() {
        open("/showcase");

        Locator title = page.locator("[data-cal-title]");
        String before = title.textContent();
        testId("cal-next").click();

        assertNotEquals(before, title.textContent());
        testId("cal-prev").click();
        assertEquals(before, title.textContent());
    }

    @Test
    @DisplayName("tabs switch panels")
    void tabs() {
        open("/showcase");

        assertThat(testId("panel-overview")).isVisible();

        testId("tab-billing").click();
        assertThat(testId("panel-billing")).isVisible();
        assertThat(testId("panel-overview")).isHidden();
        assertThat(testId("tab-billing")).hasAttribute("aria-selected", "true");
    }

    @Test
    @DisplayName("accordion and collapse expand")
    void accordionAndCollapse() {
        open("/showcase");

        testId("acc-summary-2").click();
        assertEquals(true, page.evaluate(
                "() => document.querySelector('[data-testid=\"acc-summary-2\"]').parentElement.open"));

        testId("collapse-toggle").click();
        assertThat(testId("collapse-body")).isVisible();
        assertThat(testId("collapse-toggle")).hasText("Hide advanced options");
    }

    @Test
    @DisplayName("pagination updates its status")
    void pagination() {
        open("/showcase");

        assertThat(testId("pagination-status")).hasText("Showing page 1 of 8");

        testId("page-2").click();
        assertThat(testId("pagination-status")).hasText("Showing page 2 of 8");

        testId("page-next").click();
        assertThat(testId("pagination-status")).hasText("Showing page 3 of 8");
    }
}
