# Lesson 00 — Setup and tour (macOS)

**Goal:** run the app, the tests, a headed browser and Codegen on your Mac.

## 1. Check the tools
```bash
mvn -v        # Maven 3.9+ and the JDK it uses (must be 21 or newer)
```
On this Mac, Maven uses Homebrew's OpenJDK 26, which compiles this Java 21
project fine. macOS's own `java` command does not find it, though, and your
IDE needs a JDK. Choose one of these:
- **IntelliJ IDEA:** *File → Project Structure → SDK → Add SDK → Download JDK →
  21*. This is the simplest option.
- **Terminal and IDE:** `brew install openjdk@21`, then follow the
  `sudo ln -sfn …` line that brew prints, so `/usr/libexec/java_home` can find it.

## 2. Install browsers (once per Playwright version)
```bash
cd /Users/leideng/cs/git_dengcn/Java_Playwright
mvn exec:java -Dexec.args="install chromium"     # already done on this Mac
mvn exec:java -Dexec.args="install firefox"      # needed for lesson 17
mvn exec:java -Dexec.args="install webkit"       # needed for lesson 17 (Safari's engine)
```
Browsers are stored in `~/Library/Caches/ms-playwright/`. Each Playwright
version is pinned to specific browser builds, so if you change
`playwright.version` in `pom.xml`, run `install` again.

## 3. Run the playground
```bash
mvn spring-boot:run          # → http://localhost:8080
```
Click around: Showcase, Dropdowns, Iframes, Dialogs, Dynamic, Tables. Turn on
**"test IDs"** in the header to see the `data-testid` hooks outlined. Stop the
app with Ctrl+C.

## 4. Run the reference suite
```bash
mvn test -Dtest='com.example.playground.e2e.*Test'                  # 85 tests, ~1–2 min
mvn test -Dtest=NavigationSmokeTest -Dplaywright.headless=false \
         -Dplaywright.slowmo=500                                    # watch it work
```
The tests start their **own** app on a random port, so you don't need
`spring-boot:run` running.

## 5. Meet Codegen, your locator explorer
With the app running in another terminal:
```bash
mvn exec:java -Dexec.args="codegen --target java http://localhost:8080"
```
Two windows open: a browser and the Inspector. Every click is recorded as
Java code. Use it to **discover locators**, then write tests by hand. Don't
paste whole recordings into the suite.

## 6. IDE setup (recommended)
- Open the folder in IntelliJ IDEA as a Maven project, and set the SDK to 21.
- Run a test with the green ▶ in the gutter. To pass `-Dplaywright.headless=false`,
  add it to the run configuration's VM options.

## ✅ Done when
- [ ] `mvn test -Dtest=NavigationSmokeTest` passes
- [ ] You watched a headed run
- [ ] Codegen recorded at least one click on `/showcase`
