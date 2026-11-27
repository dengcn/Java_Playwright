package com.example.playground.e2e;

import com.example.playground.e2e.support.PlaywrightTestBase;
import com.microsoft.playwright.Locator;
import com.microsoft.playwright.options.MouseButton;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.regex.Pattern;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;

@DisplayName("Dropdowns, menus and comboboxes")
class DropdownsTest extends PlaywrightTestBase {

    @Test
    @DisplayName("native single and multiple selects report their state")
    void nativeSelects() {
        open("/dropdowns");

        testId("select-language").selectOption("kotlin");
        assertThat(testId("language-state")).hasText("Selected: kotlin");

        testId("select-frameworks").selectOption(new String[]{"spring", "quarkus"});
        assertThat(testId("frameworks-state")).hasText("2 option(s) selected");
    }

    @Test
    @DisplayName("custom ARIA select updates label, hidden value and state")
    void customSelect() {
        open("/dropdowns");

        testId("custom-select-trigger").click();
        assertThat(testId("custom-select-menu")).isVisible();
        testId("custom-option-team").click();

        assertThat(testId("custom-select-trigger")).containsText("Team");
        assertThat(testId("custom-select-state")).hasText("Selected: team");
        assertThat(page.locator("[data-select-value]")).hasValue("team");
    }

    @Test
    @DisplayName("listbox can be driven with the keyboard")
    void listboxKeyboardSelection() {
        open("/showcase");

        testId("listbox-trigger").click();
        assertThat(testId("listbox-menu")).isVisible();

        testId("listbox-option-staging").focus();
        page.keyboard().press("Enter");

        assertThat(testId("listbox-trigger")).containsText("Staging");
        assertThat(testId("listbox-state")).hasText("Selected: staging");
        assertThat(testId("listbox-option-staging")).hasAttribute("aria-selected", "true");
    }

    @Test
    @DisplayName("remote combobox debounces and renders API results")
    void remoteCombobox() {
        open("/dropdowns");

        testId("dropdown-combobox-input").fill("ger");
        // Options are rendered asynchronously; getByText auto-waits for the API response.
        assertThat(testId("dropdown-combobox-list")).isVisible();
        testId("dropdown-combobox-list").getByText("Germany").click();

        assertThat(testId("dropdown-combobox-input")).hasValue("Germany");
    }

    @Test
    @DisplayName("checkable and radio menus update aria state")
    void checkableAndRadioMenus() {
        open("/dropdowns");

        testId("checkable-trigger").click();
        assertThat(testId("checkable-menu")).isVisible();
        testId("check-column-owner").click();

        assertThat(testId("check-column-owner")).hasAttribute("aria-checked", "true");
        assertThat(testId("checkable-state")).hasText("3 of 3 columns visible");

        testId("density-trigger").click();
        testId("density-compact").click();
        assertThat(testId("density-trigger")).containsText("Compact");
        assertThat(testId("density-compact")).hasAttribute("aria-checked", "true");
    }

    @Test
    @DisplayName("hover menus, mega menu and profile menu open and close")
    void menusAndHover() {
        open("/dropdowns");

        testId("hover-menu-file").hover();
        assertThat(testId("hover-new")).isVisible();

        testId("mega-trigger").click();
        assertThat(testId("mega-menu")).isVisible();

        testId("profile-trigger").click();
        assertThat(testId("profile-menu")).isVisible();
        testId("profile-account").click();
        assertThat(testId("profile-menu")).isHidden();
    }

    @Test
    @DisplayName("right-click context menu performs an action")
    void contextMenu() {
        open("/dropdowns");

        testId("context-area").click(new Locator.ClickOptions().setButton(MouseButton.RIGHT));
        assertThat(testId("context-menu-list")).isVisible();
        testId("context-delete").click();

        assertThat(testId("context-result")).hasText("Context action: delete");
        assertThat(lastToast()).containsText("Context action: delete");
        assertThat(testId("context-menu-list")).isHidden();
    }

    @Test
    @DisplayName("deep links with a hash scroll to the section")
    void hashDeepLink() {
        open("/showcase#form-validation");

        assertThat(testId("section-form-validation")).isVisible();
        assertThat(page).hasURL(Pattern.compile("/showcase#form-validation$"));
    }
}
