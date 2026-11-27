package com.example.playground.e2e.support;

import com.microsoft.playwright.Browser;
import com.microsoft.playwright.BrowserContext;
import com.microsoft.playwright.BrowserType;
import com.microsoft.playwright.Locator;
import com.microsoft.playwright.Page;
import com.microsoft.playwright.Playwright;
import com.microsoft.playwright.PlaywrightException;
import com.microsoft.playwright.Tracing;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.TestInstance;
import org.junit.jupiter.api.extension.AfterEachCallback;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.extension.ExtensionContext;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

/**
 * Base class for every Playwright test.
 *
 * <p>Starts the real Spring Boot application on a random port, launches one Chromium
 * browser per test class and gives each test a fresh browser context (so cookies and
 * storage never leak between tests). Failed tests leave a screenshot, the page HTML and
 * a Playwright trace under {@code target/playwright-artifacts/}.</p>
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
@ExtendWith(PlaywrightTestBase.Artifacts.class)
public abstract class PlaywrightTestBase {

    private static final Path ARTIFACTS = Path.of("target", "playwright-artifacts");

    private static Playwright playwright;
    private static Browser browser;

    @LocalServerPort
    protected int port;

    protected BrowserContext context;
    protected Page page;
    protected String baseUrl;

    @BeforeAll
    void launchBrowser() {
        playwright = Playwright.create();

        boolean headless = Boolean.parseBoolean(System.getProperty("playwright.headless", "true"));
        double slowMo = Double.parseDouble(System.getProperty("playwright.slowmo", "0"));

        try {
            browser = playwright.chromium().launch(new BrowserType.LaunchOptions()
                    .setHeadless(headless)
                    .setSlowMo(slowMo));
        } catch (PlaywrightException exception) {
            throw new IllegalStateException(
                    "Chromium could not be launched. Install it once with: "
                            + "mvn exec:java -Dexec.args=\"install chromium\"", exception);
        }
    }

    @BeforeEach
    void openBrowserContext() {
        baseUrl = "http://127.0.0.1:" + port;
        context = browser.newContext(new Browser.NewContextOptions()
                .setViewportSize(1440, 1000)
                .setLocale("en-US"));
        context.tracing().start(new Tracing.StartOptions()
                .setScreenshots(true)
                .setSnapshots(true)
                .setSources(false));
        page = context.newPage();
        page.setDefaultTimeout(15_000);
        page.setDefaultNavigationTimeout(20_000);
    }

    @AfterAll
    void closeBrowser() {
        if (browser != null) {
            browser.close();
        }
        if (playwright != null) {
            playwright.close();
        }
    }

    // ------------------------------------------------------------------ helpers

    /** Navigate to an application path such as {@code "/showcase"}. */
    protected void open(String path) {
        page.navigate(baseUrl + path);
    }

    /** Shortcut for {@code page.getByTestId(id)} (the app uses {@code data-testid}). */
    protected Locator testId(String id) {
        return page.getByTestId(id);
    }

    /** The most recent toast notification. */
    protected Locator lastToast() {
        return page.getByTestId("toast").last();
    }

    protected String url() {
        return page.url();
    }

    // ---------------------------------------------------------------- artifacts

    /**
     * Captures diagnostics after a failing test and always closes the browser context.
     * Runs after {@code @AfterEach} methods, so the page is still open here.
     */
    public static class Artifacts implements AfterEachCallback {

        @Override
        public void afterEach(ExtensionContext extensionContext) {
            PlaywrightTestBase test = (PlaywrightTestBase) extensionContext.getRequiredTestInstance();
            if (test.context == null) {
                return;
            }

            boolean failed = extensionContext.getExecutionException().isPresent();
            String name = extensionContext.getRequiredTestClass().getSimpleName()
                    + "-" + extensionContext.getRequiredTestMethod().getName();

            try {
                if (failed) {
                    Files.createDirectories(ARTIFACTS);
                    if (test.page != null && !test.page.isClosed()) {
                        test.page.screenshot(new Page.ScreenshotOptions()
                                .setPath(ARTIFACTS.resolve(name + ".png"))
                                .setFullPage(true));
                        Files.writeString(ARTIFACTS.resolve(name + ".html"), test.page.content());
                    }
                    test.context.tracing().stop(new Tracing.StopOptions()
                            .setPath(ARTIFACTS.resolve(name + "-trace.zip")));
                } else {
                    test.context.tracing().stop();
                }
            } catch (IOException | PlaywrightException ignored) {
                // Diagnostics must never hide the original test failure.
            } finally {
                test.context.close();
                test.context = null;
                test.page = null;
            }
        }
    }
}
