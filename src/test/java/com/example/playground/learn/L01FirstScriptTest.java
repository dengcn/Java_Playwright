package com.example.playground.learn;

import com.microsoft.playwright.Browser;
import com.microsoft.playwright.BrowserContext;
import com.microsoft.playwright.BrowserType;
import com.microsoft.playwright.Page;
import com.microsoft.playwright.Playwright;
import com.microsoft.playwright.options.AriaRole;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;

/**
 * Lesson 01 - your first Playwright script. Read course/lessons/01-first-script.md.
 *
 * <p>No Spring, no base class: just the four core objects
 * Playwright -> Browser -> BrowserContext -> Page. This class runs as-is:</p>
 * <pre>
 *   mvn test -Dtest=L01FirstScriptTest
 *   mvn test -Dtest=L01FirstScriptTest -Dplaywright.headless=false -Dplaywright.slowmo=800
 * </pre>
 */
@DisplayName("L01 First script")
class L01FirstScriptTest {

    @Test
    @DisplayName("the four core objects, an in-memory page, a click and two assertions")
    void firstScript() {
        boolean headless = Boolean.parseBoolean(System.getProperty("playwright.headless", "true"));
        double slowMo = Double.parseDouble(System.getProperty("playwright.slowmo", "0"));

        // All four objects are AutoCloseable, so try-with-resources closes them in reverse order.
        try (Playwright playwright = Playwright.create();
             Browser browser = playwright.chromium().launch(new BrowserType.LaunchOptions()
                     .setHeadless(headless)
                     .setSlowMo(slowMo));
             BrowserContext context = browser.newContext()) {

            Page page = context.newPage();

            // No server needed: give the page its HTML directly.
            page.setContent("""
                    <h1>Hello Playwright</h1>
                    <button onclick="document.getElementById('out').textContent = 'Clicked!'">
                        Click me
                    </button>
                    <p id="out"></p>
                    """);

            assertThat(page.getByRole(AriaRole.HEADING)).hasText("Hello Playwright");

            page.getByRole(AriaRole.BUTTON, new Page.GetByRoleOptions().setName("Click me")).click();

            // A web-first assertion: it retries until the text appears (lesson 04).
            assertThat(page.locator("#out")).hasText("Clicked!");

            // TODO exercise 1: add <input placeholder="Your name"> to the HTML,
            //      fill it with page.getByPlaceholder("Your name").fill("Ada"), assert hasValue("Ada").
            // TODO exercise 2: create a second BrowserContext; set localStorage in one
            //      (page.evaluate("localStorage.setItem('k','v')")) and show the other can't see it.
            //      Note: localStorage needs a real origin, so navigate both pages to the same URL first
            //      (for example, start the app with mvn spring-boot:run and use http://localhost:8080).
            // TODO exercise 3: switch chromium() to firefox(); install it first with
            //      mvn exec:java -Dexec.args="install firefox"
        }
    }
}
