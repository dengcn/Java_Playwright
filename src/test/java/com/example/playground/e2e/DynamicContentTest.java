package com.example.playground.e2e;

import com.example.playground.e2e.support.PlaywrightTestBase;
import com.microsoft.playwright.FrameLocator;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.regex.Pattern;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;

@DisplayName("Async content, polling, shadow DOM and dynamic frames")
class DynamicContentTest extends PlaywrightTestBase {

    @Test
    @DisplayName("a delayed response becomes visible without a manual wait")
    void delayedContent() {
        open("/dynamic");

        testId("load-slow").click();

        assertThat(testId("slow-result")).isVisible();
        assertThat(testId("slow-result")).containsText("Served by");
        assertThat(lastToast()).containsText("Delayed content arrived");
    }

    @Test
    @DisplayName("countdown updates until it reaches zero")
    void countdown() {
        open("/dynamic");

        testId("start-countdown").click();
        // The countdown runs in the background; wait for the terminal state instead of
        // racing the intermediate "Counting down" label.
        assertThat(testId("countdown")).hasText("0");
        assertThat(testId("countdown-state")).hasText("Liftoff! Countdown finished.");
    }

    @Test
    @DisplayName("polling reaches the ready state")
    void polling() {
        open("/dynamic");

        testId("status-reset").click();
        testId("status-start").click();

        assertThat(testId("status-badge")).hasText("ready");
        assertThat(testId("status-output")).containsText("poll #");

        testId("status-stop").click();
        assertThat(testId("status-badge")).hasText("stopped");
    }

    @Test
    @DisplayName("server-sent events stream five ticks")
    void serverSentEvents() {
        open("/dynamic");

        testId("sse-start").click();

        assertThat(testId("sse-badge")).hasText("connected");
        assertThat(page.getByTestId("sse-event")).hasCount(5);
        assertThat(testId("sse-badge")).hasText("completed");
    }

    @Test
    @DisplayName("the feed appends pages and resets")
    void infiniteFeed() {
        open("/dynamic");

        assertThat(page.getByTestId("feed-item")).hasCount(5);
        assertThat(testId("feed-info")).containsText("Loaded 5 of 43");

        testId("feed-more").click();
        assertThat(page.getByTestId("feed-item")).hasCount(10);

        testId("feed-reset").click();
        assertThat(page.getByTestId("feed-item")).hasCount(5);
    }

    @Test
    @DisplayName("lazy images can be forced to load")
    void lazyImages() {
        open("/dynamic");

        testId("force-lazy").click();

        assertThat(testId("lazy-image-1")).hasAttribute("src", Pattern.compile("lazy-1\\.svg"));
        assertThat(testId("lazy-image-2")).hasAttribute("src", Pattern.compile("lazy-2\\.svg"));
        assertThat(testId("lazy-image-3")).hasAttribute("src", Pattern.compile("lazy-3\\.svg"));
    }

    @Test
    @DisplayName("shadow DOM controls are reachable with normal locators")
    void shadowDom() {
        open("/dynamic");

        testId("shadow-input").fill("shadow value");
        testId("shadow-button").click();

        assertThat(testId("shadow-output")).containsText("input: shadow value");
        assertThat(testId("shadow-output")).containsText("1 interaction(s)");
    }

    @Test
    @DisplayName("a transient node appears and is removed")
    void transientNode() {
        open("/dynamic");

        testId("spawn-transient").click();
        assertThat(testId("transient-node")).isVisible();

        assertThat(testId("transient-node")).isHidden();
        assertThat(testId("transient-area")).containsText("The transient node was removed.");
    }

    @Test
    @DisplayName("mutation nodes are added and cleared")
    void mutationArea() {
        open("/dynamic");

        testId("mutate-add").click();
        testId("mutate-add").click();
        assertThat(page.getByTestId("mutation-node")).hasCount(2);

        testId("mutate-clear").click();
        assertThat(page.getByTestId("mutation-node")).hasCount(0);
    }

    @Test
    @DisplayName("a runtime iframe can be injected, used and ejected")
    void runtimeFrame() {
        open("/dynamic");

        testId("inject-frame").click();
        FrameLocator runtime = page.frameLocator("[data-testid='runtime-frame']");
        runtime.getByTestId("editor-area").fill("Runtime editor");

        assertThat(runtime.getByTestId("editor-area")).containsText("Runtime editor");

        testId("eject-frame").click();
        assertThat(testId("runtime-frame")).hasCount(0);
    }
}
