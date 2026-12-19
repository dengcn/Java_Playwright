# Lesson 07 — Tables and lists

**Goal:** assert on collections without loops that race the page.

## Collections, the Playwright way
```java
Locator rows = page.getByTestId("data-row");
assertThat(rows).hasCount(10);                                   // retries
assertThat(rows).hasText(new String[]{"Alpha", "Beta", "Gamma"}); // retries; exact order
assertThat(rows.first()).containsText("Alpha");
List<String> names = rows.allTextContents();   // snapshot, for your own logic (no retry)
```
**Find a row, then a cell inside it:**
```java
Locator row = rows.filter(new Locator.FilterOptions().setHasText("Item 07"));
row.getByRole(AriaRole.CHECKBOX).check();
assertThat(row.locator("td").nth(3)).hasText("active");
```
**Checking that sorting worked:** read a snapshot with `allTextContents()`,
copy and sort it in Java, then compare. First wait for the UI to finish, for
example with `assertThat(header).hasAttribute("aria-sort", "ascending")`.

**🚫 Selenium habit to drop:** don't loop over `findElements` and index into
them while the table is still re-rendering. Wait for a stable state with an
assertion, then take the snapshot.

## Exercise — `learn/L07TablesTest.java` (page `/tables`)
1. Filter: type a term and assert that every remaining row contains it.
2. Sort: click a column header and assert `aria-sort`, then assert the column
   is sorted (snapshot plus a Java sort).
3. Selection: select all, then assert the counter and that the bulk action is
   enabled.
4. Remote pagination: assert 5 rows and page "1", click next, and assert page "2"
   and "Item 06". (The data comes from `/api/items`; lesson 13 mocks it.)
5. Edit a cell, add a row, remove a row, and assert the row count each time.

Reference: `TablesTest`.
