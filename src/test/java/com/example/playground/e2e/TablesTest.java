package com.example.playground.e2e;

import com.example.playground.e2e.support.PlaywrightTestBase;
import com.microsoft.playwright.Locator;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;

@DisplayName("Tables, filtering, sorting and pagination")
class TablesTest extends PlaywrightTestBase {

    @Test
    @DisplayName("the filter hides rows that do not match")
    void filterRows() {
        open("/tables");

        testId("table-filter").fill("grace");

        assertThat(testId("person-row-2")).isVisible();
        assertThat(testId("person-row-1")).isHidden();
        assertThat(page.locator("[data-testid^='person-row-']")).hasCount(6);

        testId("table-filter").fill("");
        assertThat(testId("person-row-1")).isVisible();
    }

    @Test
    @DisplayName("sorting reorders rows and flips aria-sort")
    void sortRows() {
        open("/tables");

        testId("sort-points").click();
        Locator firstRow = page.locator("[data-testid='main-table'] tbody tr").first();
        assertThat(firstRow).hasAttribute("data-testid", "person-row-5");
        assertThat(page.locator("[data-testid='main-table'] th")
                .filter(new Locator.FilterOptions().setHasText("Points")))
                .hasAttribute("aria-sort", "ascending");

        testId("sort-points").click();
        assertThat(firstRow).hasAttribute("data-testid", "person-row-3");
    }

    @Test
    @DisplayName("select-all updates the counter and bulk action")
    void selectAllRows() {
        open("/tables");

        testId("all-people").check();
        assertThat(testId("people-selected")).hasText("6 selected");

        testId("bulk-archive").click();
        assertThat(lastToast()).containsText("Archived 6 row(s)");

        testId("person-check-1").uncheck();
        assertThat(testId("people-selected")).hasText("5 selected");
    }

    @Test
    @DisplayName("remote pagination loads the next page from the API")
    void remotePagination() {
        open("/tables");

        assertThat(page.getByTestId("remote-row")).hasCount(5);
        assertThat(testId("remote-page")).hasText("1");
        assertThat(testId("remote-table")).containsText("Item 01");

        testId("remote-next").click();

        assertThat(testId("remote-page")).hasText("2");
        assertThat(testId("remote-table")).containsText("Item 06");
        assertThat(testId("remote-prev")).isEnabled();

        testId("remote-prev").click();
        assertThat(testId("remote-page")).hasText("1");
    }

    @Test
    @DisplayName("editable cells, added rows and saved row counts")
    void editableTable() {
        open("/tables");

        testId("cell-task-1").fill("Write robust locators");
        testId("add-table-row").click();
        assertThat(testId("editable-row-new-1")).isVisible();

        testId("save-table").click();
        assertThat(lastToast()).containsText("Saved 3 row(s)");

        testId("remove-row-2").click();
        assertThat(testId("editable-row-2")).hasCount(0);

        testId("save-table").click();
        assertThat(lastToast()).containsText("Saved 2 row(s)");
    }

    @Test
    @DisplayName("empty state can be toggled on and off")
    void emptyState() {
        open("/tables");

        testId("toggle-empty").click();
        assertThat(testId("empty-table")).containsText("No queued runs");
        assertThat(testId("toggle-empty")).hasText("Show data");

        testId("toggle-empty").click();
        assertThat(testId("empty-table")).containsText("Nightly regression");
        assertThat(testId("toggle-empty")).hasText("Show empty state");
    }
}
