package com.example.playground.e2e;

import com.example.playground.e2e.support.PlaywrightTestBase;
import com.microsoft.playwright.Locator;
import com.microsoft.playwright.options.MouseButton;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;

@DisplayName("Mouse, keyboard, drag and drop, scrolling")
class InteractionsTest extends PlaywrightTestBase {

    @Test
    @DisplayName("click and double-click counters update")
    void clickAndDoubleClick() {
        open("/interactions");

        testId("click-pad").click();
        assertThat(testId("click-title")).hasText("1 click");
        assertThat(testId("click-detail")).containsText("x=");

        testId("click-pad").dblclick();
        assertThat(testId("click-title")).hasText("Double-clicked!");
        assertThat(testId("dbl-state")).hasText("double-click: registered");

        testId("reset-clicks").click();
        assertThat(testId("click-title")).hasText("Click me");
        assertThat(testId("dbl-state")).hasText("double-click: idle");
    }

    @Test
    @DisplayName("hover reveals delayed details")
    void hoverCard() {
        open("/interactions");

        testId("hover-card").hover();
        assertThat(testId("hover-card-state")).hasText("state: hovered (details loaded)");

        testId("reset-clicks").hover();
        assertThat(testId("hover-card-state")).hasText("state: idle");
    }

    @Test
    @DisplayName("the context menu on a board performs actions")
    void boardContextMenu() {
        open("/interactions");

        testId("context-board").click(new Locator.ClickOptions().setButton(MouseButton.RIGHT));
        assertThat(testId("context-menu-board")).isVisible();
        testId("board-copy").click();

        assertThat(testId("board-result")).hasText("Board action: copy");
        assertThat(testId("context-menu-board")).isHidden();
    }

    @Test
    @DisplayName("drag and drop moves a chip into the release zone")
    void dragChipToDropzone() {
        open("/interactions");

        testId("chip-feature-a").dragTo(testId("release-dropzone"));

        assertThat(page.getByTestId("dropped-item")).hasCount(1);
        assertThat(testId("release-dropzone")).containsText("feature-a");
    }

    @Test
    @DisplayName("sortable list reorders with drag and drop")
    void sortableList() {
        open("/interactions");

        Locator deploy = page.locator("#backlog li[data-id='deploy']");
        Locator design = page.locator("#backlog li[data-id='design']");
        deploy.dragTo(design);

        assertThat(testId("backlog-order")).hasText("Order: deploy → design → build → test");
    }

    @Test
    @DisplayName("the splitter responds to the keyboard")
    void keyboardSplitter() {
        open("/interactions");

        testId("split-handle").focus();
        page.keyboard().press("ArrowRight");
        page.keyboard().press("ArrowRight");

        assertThat(testId("split-width")).not().hasText("left: 50%");

        testId("split-reset").click();
        assertThat(testId("split-width")).hasText("left: 50%");
    }

    @Test
    @DisplayName("Enter submits the keyboard input")
    void keyboardInput() {
        open("/interactions");

        testId("key-input").fill("playwright");
        testId("key-input").press("Enter");

        assertThat(testId("key-output")).hasText("Submitted value: playwright");
        assertThat(testId("last-key")).hasText("last key: Enter");
        assertThat(lastToast()).containsText("Submitted: playwright");
    }

    @Test
    @DisplayName("Ctrl+K opens the command palette and filters commands")
    void commandPalette() {
        open("/interactions");

        page.keyboard().press("Control+k");
        assertThat(testId("command-palette")).isVisible();

        testId("palette-input").fill("smoke");
        testId("palette-list").getByText("Run smoke tests").click();

        assertThat(testId("command-palette")).isHidden();
        assertThat(lastToast()).containsText("Command: Run smoke tests");
    }

    @Test
    @DisplayName("scroll buttons move the scroll container")
    void scrolling() {
        open("/interactions");

        testId("scroll-bottom").click();
        assertThat(testId("scroll-state")).hasText("bottom");

        testId("scroll-top").click();
        assertThat(testId("scroll-state")).hasText("top");

        testId("scroll-row-15-button").click();
        assertThat(testId("scroll-row-15")).isInViewport();
    }
}
