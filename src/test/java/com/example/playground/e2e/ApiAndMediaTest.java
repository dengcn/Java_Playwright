package com.example.playground.e2e;

import com.example.playground.e2e.support.PlaywrightTestBase;
import com.microsoft.playwright.APIRequestContext;
import com.microsoft.playwright.APIResponse;
import com.microsoft.playwright.Download;
import com.jayway.jsonpath.JsonPath;
import com.microsoft.playwright.options.RequestOptions;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;
import static org.junit.jupiter.api.Assertions.*;

@DisplayName("JSON API, uploads, downloads and media")
class ApiAndMediaTest extends PlaywrightTestBase {

    @TempDir
    Path tempDir;

    /** Parses a JSON response body with JsonPath (Jackson 3 package names changed in Spring Boot 4). */
    private static Map<String, Object> body(APIResponse response) {
        return JsonPath.read(response.text(), "$");
    }

    // ------------------------------------------------------------------- API

    @Test
    @DisplayName("GET and POST /api/echo return JSON")
    @SuppressWarnings("unchecked")
    void echoApi() {
        APIRequestContext api = context.request();

        APIResponse get = api.get(baseUrl + "/api/echo?message=ping");
        assertEquals(200, get.status());
        Map<String, Object> body = body(get);
        assertEquals("ping", body.get("message"));
        assertEquals(4, body.get("length"));

        APIResponse post = api.post(baseUrl + "/api/echo",
                RequestOptions.create().setData(Map.of("hello", "world")));
        assertEquals(200, post.status());
        Map<String, Object> echoed = body(post);
        assertEquals(Map.of("hello", "world"), echoed.get("received"));
    }

    @Test
    @DisplayName("/api/items paginates deterministically")
    @SuppressWarnings("unchecked")
    void itemsApi() {
        APIRequestContext api = context.request();

        APIResponse response = api.get(baseUrl + "/api/items?page=2&size=5");
        assertEquals(200, response.status());

        Map<String, Object> body = body(response);
        assertEquals(43, body.get("total"));
        assertEquals(true, body.get("hasNext"));

        List<Map<String, Object>> items = (List<Map<String, Object>>) body.get("items");
        assertEquals(5, items.size());
        assertEquals(11, items.get(0).get("id"));
        assertEquals("Item 11", items.get(0).get("name"));
    }

    @Test
    @DisplayName("/api/fail returns a deliberate 500")
    void failureApi() {
        APIRequestContext api = context.request();

        APIResponse response = api.get(baseUrl + "/api/fail");
        assertEquals(500, response.status());
        assertEquals("boom", body(response).get("error"));
    }

    // -------------------------------------------------------------- downloads

    @Test
    @DisplayName("a direct download link produces a real file")
    void directDownload() throws IOException {
        open("/media");

        Download download = page.waitForDownload(() -> testId("direct-download").click());

        assertEquals("playground-report.txt", download.suggestedFilename());
        Path file = download.path();
        assertNotNull(file);
        assertTrue(Files.size(file) > 0);
        assertTrue(Files.readString(file).contains("Playwright download playground"));
    }

    @Test
    @DisplayName("a blob download is generated in the page")
    void blobDownload() throws IOException {
        open("/media");

        Download download = page.waitForDownload(() -> testId("blob-download").click());

        assertEquals("playground-report.txt", download.suggestedFilename());
        assertTrue(Files.readString(download.path()).contains("line 2: world"));
        assertThat(testId("download-status")).containsText("downloaded");
    }

    // ---------------------------------------------------------------- uploads

    @Test
    @DisplayName("single and multiple file inputs accept local files")
    void fileInputs() throws IOException {
        Path note = Files.writeString(tempDir.resolve("note.txt"), "playwright upload");
        Path svg = Files.writeString(tempDir.resolve("pixel.svg"),
                "<svg xmlns='http://www.w3.org/2000/svg' width='10' height='10'><rect width='10' height='10' fill='#4f46e5'/></svg>");

        open("/showcase");

        testId("input-file-single").setInputFiles(note);
        assertThat(page.locator("#single-file-name")).hasText("note.txt");

        testId("input-file-multiple").setInputFiles(new Path[]{note, svg});
        assertEquals(2, page.evaluate("() => document.getElementById('multi-file').files.length"));
    }

    @Test
    @DisplayName("the media page previews an image and uploads multiple files")
    void mediaUploads() throws IOException {
        Path svg = Files.writeString(tempDir.resolve("pixel.svg"),
                "<svg xmlns='http://www.w3.org/2000/svg' width='10' height='10'><rect width='10' height='10' fill='#4f46e5'/></svg>");
        Path note = Files.writeString(tempDir.resolve("note.txt"), "upload me");

        open("/media");

        testId("media-image-input").setInputFiles(svg);
        assertThat(testId("image-input-name")).containsText("pixel.svg");
        assertThat(testId("image-preview-wrap")).isVisible();
        assertThat(testId("image-preview")).isVisible();

        testId("media-dropzone-input").setInputFiles(new Path[]{note, svg});
        assertThat(page.getByTestId("uploaded-file")).hasCount(2);
        assertThat(testId("upload-label")).hasText("Uploaded 2 file(s)");
        assertThat(testId("upload-result")).containsText("note.txt");
    }

    // ------------------------------------------------------------------ media

    @Test
    @DisplayName("the canvas draws and can be screenshotted")
    void canvasDrawing() {
        open("/media");

        testId("media-draw").click();

        Object length = page.evaluate("() => document.getElementById('media-canvas').toDataURL('image/png').length");
        assertTrue(((Number) length).intValue() > 1000, "the canvas should contain a rendered chart");

        byte[] screenshot = testId("media-canvas").screenshot();
        assertTrue(screenshot.length > 1000);
    }

    @Test
    @DisplayName("video and audio controls expose state")
    void mediaPlayers() {
        open("/media");

        testId("video-mute").click();
        assertThat(testId("video-mute")).hasText("Unmute");
        assertThat(testId("video-state")).containsText("muted");

        testId("audio-volume").evaluate("el => { el.value = '0.3'; el.dispatchEvent(new Event('input', { bubbles: true })); }");
        assertEquals(0.3, ((Number) page.evaluate("() => document.getElementById('media-audio').volume")).doubleValue(), 0.001);
        assertThat(testId("audio-state")).hasText("paused");
    }

    @Test
    @DisplayName("clipboard copy and paste round-trip with permissions")
    void clipboard() {
        context.grantPermissions(List.of("clipboard-read", "clipboard-write"));
        open("/media");

        testId("copy-button").click();
        assertThat(testId("copy-status")).hasText("copied");

        testId("paste-button").click();
        assertThat(testId("paste-target")).hasValue("playwright-java-21");
        assertThat(testId("paste-status")).containsText("Pasted: playwright-java-21");
    }
}
