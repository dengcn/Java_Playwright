package com.example.playground.e2e;

import com.example.playground.e2e.support.PlaywrightTestBase;
import com.microsoft.playwright.Frame;
import com.microsoft.playwright.FrameLocator;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertNotNull;

@DisplayName("Frames, iframes and framesets")
class FramesTest extends PlaywrightTestBase {

    @Test
    @DisplayName("a frame can be located by its test id")
    void basicIframe() {
        open("/iframes");

        FrameLocator levelOne = page.frameLocator("[data-testid='frame-level-1-iframe']");
        levelOne.getByTestId("frame1-input").fill("Ada");
        levelOne.getByTestId("frame1-button").click();

        assertThat(levelOne.getByTestId("frame1-output")).hasText("hello, Ada");
        assertThat(levelOne.getByTestId("frame1-token")).hasValue("frame-1-token");
    }

    @Test
    @DisplayName("nested frame locators reach four levels deep")
    void nestedFrames() {
        open("/iframes");

        FrameLocator levelOne = page.frameLocator("[data-testid='frame-level-1-iframe']");
        FrameLocator levelTwo = levelOne.frameLocator("[data-testid='frame-level-2-iframe']");
        FrameLocator levelThree = levelTwo.frameLocator("[data-testid='frame-level-3-iframe']");
        FrameLocator editor = levelThree.frameLocator("[data-testid='frame-editor-iframe']");

        levelTwo.getByTestId("frame2-input").fill("two");
        levelTwo.getByTestId("frame2-button").click();
        assertThat(levelTwo.getByTestId("frame2-output")).hasText("echo: two");

        levelThree.getByTestId("frame3-input").fill("abc");
        levelThree.getByTestId("frame3-button").click();
        assertThat(levelThree.getByTestId("frame3-output")).hasText("cba");

        editor.getByTestId("editor-area").fill("Edited through four frames");
        editor.getByTestId("editor-note").fill("nested note");
        editor.getByTestId("editor-save").click();

        assertThat(editor.getByTestId("editor-status")).containsText("saved at");
    }

    @Test
    @DisplayName("srcdoc and sandboxed frames are still scriptable")
    void srcdocAndSandbox() {
        open("/iframes");

        FrameLocator srcdoc = page.frameLocator("iframe[title='srcdoc frame']");
        srcdoc.getByTestId("srcdoc-input").fill("inline");
        srcdoc.getByTestId("srcdoc-button").click();
        assertThat(srcdoc.getByTestId("srcdoc-button")).hasText("clicked");

        FrameLocator sandbox = page.frameLocator("[data-testid='sandbox-iframe']");
        sandbox.getByTestId("frame-name").fill("Sandboxed Ada");
        assertThat(sandbox.getByTestId("frame-name")).hasValue("Sandboxed Ada");
    }

    @Test
    @DisplayName("a form submitted inside an iframe stays inside the frame")
    void formInsideIframe() {
        open("/iframes");

        FrameLocator form = page.frameLocator("[data-testid='form-iframe']");
        form.getByTestId("frame-name").fill("Grace");
        form.getByTestId("frame-role").selectOption("qa");
        form.getByTestId("frame-terms").check();
        form.getByTestId("frame-submit").click();

        assertThat(form.getByTestId("frame-form-result")).isVisible();
        assertThat(form.getByTestId("frame-result-frameName")).containsText("Grace");
        assertThat(page).hasURL(java.util.regex.Pattern.compile("/iframes$"));
    }

    @Test
    @DisplayName("dynamically injected frames can be awaited and used")
    void dynamicFrame() {
        open("/iframes");

        testId("add-dynamic-frame").click();
        FrameLocator injected = page.frameLocator("[data-testid='injected-frame']");
        injected.getByTestId("editor-area").fill("Dynamically injected");
        assertThat(injected.getByTestId("editor-area")).containsText("Dynamically injected");

        testId("remove-dynamic-frame").click();
        assertThat(testId("injected-frame")).hasCount(0);
    }

    @Test
    @DisplayName("frame locators pierce an open shadow root")
    void frameInsideShadowRoot() {
        open("/iframes");

        FrameLocator shadowFrame = page.frameLocator("[data-testid='shadow-embedded-frame']");
        shadowFrame.getByTestId("editor-note").fill("from shadow DOM");
        assertThat(shadowFrame.getByTestId("editor-note")).hasValue("from shadow DOM");
    }

    @Test
    @DisplayName("legacy framesets are reached with page.frame(name)")
    void legacyFrameset() {
        open("/frameset");

        Frame left = page.frame("left-pane");
        Frame right = page.frame("right-pane");
        assertNotNull(left, "left-pane frame should exist");
        assertNotNull(right, "right-pane frame should exist");

        left.getByTestId("editor-area").fill("frameset editor");
        right.getByTestId("frame-name").fill("Frameset Ada");
        right.getByTestId("frame-role").selectOption("pm");
        right.getByTestId("frame-terms").check();
        right.getByTestId("frame-submit").click();

        assertThat(right.getByTestId("frame-form-result")).isVisible();
        assertThat(right.getByTestId("frame-result-frameName")).containsText("Frameset Ada");
    }
}
