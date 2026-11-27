package com.example.playground.e2e;

import com.example.playground.e2e.support.PlaywrightTestBase;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.regex.Pattern;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;

@DisplayName("Layered UI and z-index stack")
class LayersTest extends PlaywrightTestBase {

    @Test
    @DisplayName("three nested modals close one layer at a time with Escape")
    void nestedModalsCloseInOrder() {
        open("/layers");

        testId("open-layer-modal-1").click();
        assertThat(testId("layer-modal-1")).isVisible();

        testId("open-layer-2").click();
        assertThat(testId("layer-modal-2")).isVisible();

        testId("open-layer-3").click();
        assertThat(testId("layer-modal-3")).isVisible();

        page.keyboard().press("Escape");
        assertThat(testId("layer-modal-3")).isHidden();
        assertThat(testId("layer-modal-2")).isVisible();

        page.keyboard().press("Escape");
        assertThat(testId("layer-modal-2")).isHidden();
        assertThat(testId("layer-modal-1")).isVisible();

        page.keyboard().press("Escape");
        assertThat(testId("layer-modal-1")).isHidden();
    }

    @Test
    @DisplayName("stage layers can be hidden, raised and reset")
    void stageLayerControls() {
        open("/layers");

        testId("stage-layer-card").click();
        assertThat(testId("stage-selected")).hasText("selected: card");

        testId("hide-layer").click();
        assertThat(testId("stage-layer-card")).isHidden();

        testId("reset-layers").click();
        assertThat(testId("stage-layer-card")).isVisible();
        assertThat(testId("stage-selected")).hasText("selected: floating");
    }

    @Test
    @DisplayName("the layer inspector lists the stacking order")
    void layerInspector() {
        open("/layers");

        testId("inspect-layers").click();
        assertThat(testId("layer-table")).isVisible();
        assertThat(page.getByTestId("layer-inspector-row")).hasCount(5);
        assertThat(testId("layer-table")).containsText("floating");
    }

    @Test
    @DisplayName("a form inside a modal posts normally")
    void modalFormPosts() {
        open("/layers");

        testId("open-layer-modal-form").click();
        assertThat(testId("layer-modal-form")).isVisible();

        testId("layer-form-name").fill("Grace");
        testId("layer-form-role").selectOption("QA");
        testId("layer-form-submit").click();

        assertThat(page).hasURL(Pattern.compile("/form/echo$"));
        assertThat(testId("result-row-layerName")).containsText("Grace");
        assertThat(testId("result-value-layerRole-0")).hasText("QA");
    }
}
