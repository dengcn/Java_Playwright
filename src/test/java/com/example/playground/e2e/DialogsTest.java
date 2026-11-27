package com.example.playground.e2e;

import com.example.playground.e2e.support.PlaywrightTestBase;
import com.microsoft.playwright.options.AriaRole;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.regex.Pattern;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertEquals;

@DisplayName("Dialogs, toasts and drawers")
class DialogsTest extends PlaywrightTestBase {

    @Test
    @DisplayName("native alert, confirm and prompt are handled through page.onDialog")
    void nativeJavaScriptDialogs() {
        open("/dialogs");

        page.onceDialog(dialog -> {
            assertEquals("alert", dialog.type());
            dialog.accept();
        });
        testId("btn-alert").click();
        assertThat(testId("native-dialog-result")).containsText("alert dismissed");

        page.onceDialog(dialog -> {
            assertEquals("confirm", dialog.type());
            dialog.accept();
        });
        testId("btn-confirm").click();
        assertThat(testId("native-dialog-result")).containsText("confirm → true");

        page.onceDialog(dialog -> {
            assertEquals("prompt", dialog.type());
            dialog.accept("Ada");
        });
        testId("btn-prompt").click();
        assertThat(testId("native-dialog-result")).containsText("prompt → Ada");
    }

    @Test
    @DisplayName("the native <dialog> element opens and closes with a return value")
    void nativeDialogElement() {
        open("/dialogs");

        testId("open-native-dialog").click();
        assertThat(testId("native-dialog")).isVisible();

        testId("native-dialog")
                .getByRole(AriaRole.BUTTON, new com.microsoft.playwright.Locator.GetByRoleOptions().setName("Confirm"))
                .click();

        assertThat(testId("native-dialog")).isHidden();
        assertThat(testId("native-dialog-result")).containsText("native <dialog> closed");
    }

    @Test
    @DisplayName("a custom confirmation modal validates typed text")
    void deleteConfirmationModal() {
        open("/dialogs");

        testId("delete-account").click();
        assertThat(testId("modal-delete")).isVisible();

        testId("delete-confirm-input").fill("delete");
        testId("delete-confirm-yes").click();
        assertThat(lastToast()).containsText("Type DELETE to confirm");
        assertThat(testId("modal-delete")).isVisible();

        testId("delete-confirm-input").fill("DELETE");
        testId("delete-confirm-yes").click();

        assertThat(testId("modal-delete")).isHidden();
        assertThat(testId("account-status")).containsText("Account deleted");
        assertThat(lastToast()).containsText("Account deleted");
    }

    @Test
    @DisplayName("toasts can be raised and cleared")
    void toasts() {
        open("/dialogs");

        testId("toast-ok").click();
        assertThat(lastToast()).containsText("Everything saved successfully");

        testId("toast-persistent").click();
        assertThat(testId("toast-persistent-item")).isVisible();

        testId("toast-stack-clear").click();
        assertThat(page.getByTestId("toast")).hasCount(0);
    }

    @Test
    @DisplayName("drawers open, report state and close")
    void drawers() {
        open("/dialogs");

        testId("open-drawer").click();
        assertThat(testId("drawer-details")).isVisible();
        assertThat(testId("drawer-details")).hasAttribute("aria-hidden", "false");
        assertThat(testId("drawer-status")).hasText("drawer: open");

        testId("close-details").click();
        // The drawer slides off-screen with a transform, so Playwright still reports it as
        // "visible"; aria-hidden is the semantic state to assert instead.
        assertThat(testId("drawer-details")).hasAttribute("aria-hidden", "true");
        assertThat(testId("drawer-status")).hasText("drawer: closed");
    }

    @Test
    @DisplayName("the filters drawer submits its values")
    void filtersDrawer() {
        open("/dialogs");

        testId("open-filters-drawer").click();
        assertThat(testId("drawer-filters")).isVisible();

        testId("filter-status").selectOption("Failed");
        testId("filter-search").fill("login");
        testId("apply-filters").click();

        assertThat(testId("drawer-filters")).hasAttribute("aria-hidden", "true");
        assertThat(lastToast()).containsText("Filters applied: Failed");
        assertThat(lastToast()).containsText("login");
    }

    @Test
    @DisplayName("a modal form still posts to the server")
    void modalFormSubmits() {
        open("/dialogs");

        testId("open-profile-modal").click();
        assertThat(testId("modal-profile")).isVisible();

        testId("profile-name").fill("Grace Hopper");
        testId("profile-save").click();

        assertThat(page).hasURL(Pattern.compile("/form/echo$"));
        assertThat(testId("result-row-displayName")).containsText("Grace Hopper");
    }
}
