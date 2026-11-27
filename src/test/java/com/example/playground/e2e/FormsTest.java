package com.example.playground.e2e;

import com.example.playground.e2e.support.PlaywrightTestBase;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.regex.Pattern;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;

@DisplayName("Forms, inputs and validation")
class FormsTest extends PlaywrightTestBase {

    @Test
    @DisplayName("text, number, textarea and selection controls keep their values")
    void nativeInputsAcceptValues() {
        open("/showcase");

        testId("input-name").fill("Ada Lovelace");
        testId("input-email").fill("ada@example.com");
        testId("input-number").fill("42");
        testId("textarea-notes").fill("Line one\nLine two");
        testId("select-role").selectOption("qa");

        assertThat(testId("input-name")).hasValue("Ada Lovelace");
        assertThat(testId("input-email")).hasValue("ada@example.com");
        assertThat(testId("input-number")).hasValue("42");
        assertThat(testId("textarea-notes")).hasValue("Line one\nLine two");
        assertThat(testId("select-role")).hasValue("qa");

        testId("checkbox-pro").check();
        testId("radio-yearly").check();
        // The visual switch track covers the native checkbox, so force the state change.
        testId("switch-off").check(new com.microsoft.playwright.Locator.CheckOptions().setForce(true));

        assertThat(testId("checkbox-pro")).isChecked();
        assertThat(testId("radio-yearly")).isChecked();
        assertThat(testId("switch-off")).isChecked();
        assertThat(testId("input-readonly")).not().isEditable();
        assertThat(testId("input-disabled")).isDisabled();
    }

    @Test
    @DisplayName("custom validation blocks empty submits and then accepts a valid form")
    void customValidationFlow() {
        open("/showcase");

        testId("validation-submit").click();

        assertThat(testId("error-username")).isVisible();
        assertThat(testId("error-password")).isVisible();
        assertThat(testId("error-confirm")).isVisible();
        assertThat(testId("error-terms")).isVisible();
        assertThat(testId("validation-success")).isHidden();

        testId("validation-username").fill("grace");
        testId("validation-password").fill("compiler-1952");
        testId("validation-confirm").fill("compiler-1952");
        testId("validation-email").fill("grace@example.com");
        testId("validation-terms").check();
        testId("validation-submit").click();

        assertThat(testId("validation-success")).isVisible();
        assertThat(lastToast()).containsText("Account created");
    }

    @Test
    @DisplayName("HTML5 constraint validation reports every invalid field")
    void nativeConstraintValidation() {
        open("/showcase");

        testId("native-zip").fill("abc");
        testId("native-email").fill("not-an-email");
        testId("native-number").fill("11");
        testId("native-submit").click();

        assertThat(testId("native-result")).containsText("Invalid:");
        assertThat(testId("native-result")).containsText("zip");

        testId("native-zip").fill("12345");
        testId("native-email").fill("ada@example.com");
        testId("native-number").fill("5");
        testId("native-submit").click();

        assertThat(testId("native-result")).hasText("All native constraints passed.");
    }

    @Test
    @DisplayName("a server-side POST round-trips through Spring")
    void serverSideEchoForm() {
        open("/showcase");

        testId("server-project").fill("Apollo");
        testId("server-stack").selectOption("Spring Boot 4");
        testId("server-submit").click();

        assertThat(page).hasURL(Pattern.compile("/form/echo$"));
        assertThat(testId("form-result-page")).isVisible();
        assertThat(testId("result-row-project")).containsText("Apollo");
        assertThat(testId("result-value-stack-0")).hasText("Spring Boot 4");
        assertThat(testId("form-result-table")).containsText("tags");
    }

    @Test
    @DisplayName("reset restores the initial form state")
    void resetRestoresDefaults() {
        open("/showcase");

        testId("input-name").fill("Temporary");
        testId("form-reset").click();

        assertThat(testId("input-name")).hasValue("");
        assertThat(testId("input-number")).hasValue("32");
        assertThat(testId("checkbox-basic")).isChecked();
    }
}
