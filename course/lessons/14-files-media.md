# Lesson 14 — Files, downloads and screenshots

**Goal:** test uploads, downloads, media elements and visual output.

## Uploads
```java
input.setInputFiles(Path.of("src/test/resources/sample.txt"));
input.setInputFiles(new Path[]{a, b});                 // multiple
input.setInputFiles(new FilePayload("hello.txt", "text/plain", "hi".getBytes())); // in memory
input.setInputFiles(new Path[0]);                      // clear
// When there is no <input> to target (a custom dropzone opens a chooser):
FileChooser chooser = page.waitForFileChooser(() -> dropzone.click());
chooser.setFiles(Path.of("…"));
```
JUnit 5's `@TempDir Path tmp` gives you a clean folder for test files.

## Downloads
```java
Download d = page.waitForDownload(() -> page.getByTestId("download-link").click());
assertEquals("report.txt", d.suggestedFilename());
Path saved = tmp.resolve(d.suggestedFilename());
d.saveAs(saved);
assertTrue(Files.readString(saved).contains("…"));
```

## Screenshots
```java
page.screenshot(new Page.ScreenshotOptions().setPath(Path.of("target/full.png")).setFullPage(true));
byte[] png = locator.screenshot();             // just one element
```
Playwright **Java** has no built-in `toHaveScreenshot` visual comparison (the
Node.js test runner does). For visual checks you can:
- compare an element screenshot against a stored baseline using a small image
  diff in Java (try `java.awt.image` pixel comparison as the exercise), or
- add a visual testing service later.

## Media
Video and audio are DOM elements, so drive them with `evaluate`:
```java
video.evaluate("v => v.play()");
assertThat(video).hasJSProperty("paused", false);
```

## Exercise — `learn/L14FilesMediaTest.java`
1. `/showcase`: upload a single file and then multiple files (create them in `@TempDir`).
2. `/media`: upload images through the dropzone and assert the previews and
   server response count.
3. Download the direct link and the generated blob; assert the file names and contents.
4. `/media`: draw on the canvas, take an element screenshot, and assert it's
   not blank (it should differ from a screenshot taken before drawing).
5. Play the video, then assert `paused` is false and `currentTime` is above 0.

Reference: `ApiAndMediaTest`.
