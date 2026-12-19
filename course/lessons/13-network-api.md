# Lesson 13 — Network: API testing, mocking, waiting for responses

**Goal:** go below the UI. Test the API directly, **mock** the server to force
edge cases, and synchronise on network traffic.

The reference suite covers direct API calls. **Mocking and `waitForResponse`
are new skills; this lesson has no answer key.**

## 1. API testing with `APIRequestContext`
```java
APIRequestContext api = context.request();                 // shares the context's cookies
APIResponse res = api.get(baseUrl + "/api/items?page=1&size=5");
assertThat(res).isOK();                                         // PlaywrightAssertions
List<?> items = JsonPath.read(res.text(), "$.items");   // com.jayway.jsonpath, from spring-boot-starter-test
assertEquals(5, items.size());
```
The reference suite uses JsonPath too, because Spring Boot 4's Jackson 3
changed its package names.
`context.request()` and `page.request()` share the browser context's
**cookies**, which is useful for calling the API as the logged-in user. For a
standalone API client with its own base URL and headers, use
`playwright.request().newContext(new APIRequest.NewContextOptions().setBaseURL(baseUrl))`
and call `dispose()` when done. That needs the `Playwright` instance, which is
`private` in the base class; exposing it is a lesson 17 refactor.

## 2. Mocking with `page.route`
Intercept requests **before** the page makes them, so register the route
before `open(...)`:
```java
page.route("**/api/items**", route -> route.fulfill(new Route.FulfillOptions()
        .setStatus(200)
        .setContentType("application/json")
        .setBody("""
            {"page":0,"total":1,"hasNext":false,
             "items":[{"id":"M-1","name":"Mocked item","owner":"QA","status":"active","amount":42}]}
            """)));
open("/tables");
assertThat(page.getByTestId("remote-row")).hasCount(1);
```
| Goal | Call |
|---|---|
| Fake a response | `route.fulfill(...)` |
| Simulate a network failure | `route.abort()` |
| Return an HTTP error | `route.fulfill(new Route.FulfillOptions().setStatus(500))` |
| Modify the real response | `APIResponse r = route.fetch(); route.fulfill(new Route.FulfillOptions().setResponse(r).setBody(...))` |
| Let it through | `route.resume()` (or `route.fallback()` to the next handler) |
| Block images or analytics | `page.route("**/*.{png,jpg}", Route::abort)` |

## 3. Waiting on the network
```java
Response r = page.waitForResponse("**/api/slow**", () -> page.getByTestId("load-slow").click());
assertEquals(200, r.status());
Request req = page.waitForRequest("**/api/upload", () -> uploadButton.click());
page.onRequest(rq -> System.out.println(">> " + rq.method() + " " + rq.url()));   // logging
```

## Exercise — `learn/L13NetworkApiTest.java`
1. API: `GET /api/echo?message=hi` → assert the JSON. `POST /api/echo` with a
   JSON body (`RequestOptions.create().setData(map)`).
2. API: `/api/fail` returns 500; assert `res.status()` and the error JSON.
3. **Mock:** make `/tables` show exactly 1 mocked row (the snippet above). Assert
   the info text says "1 of 1 rows" and that "next" is disabled.
4. **Mock a failure:** `route.abort()` on `/api/items` → assert the table
   shows "Failed to load" and the danger toast.
5. **Mock an error:** `/dynamic` delayed demo; fulfill `/api/slow` with status
   500 → assert `slow-error` is visible.
6. **Speed up:** fulfill `/api/slow` instantly and use `waitForResponse` to
   prove the response arrived. Compare run times with and without the mock.
