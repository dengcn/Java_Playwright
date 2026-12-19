# Lesson 18 — Capstone project

**Goal:** prove you can build a small, professional Playwright Java suite on
your own.

## Brief
Create a new package `com.example.playground.capstone` that tests one
end-to-end **user journey** across several pages, using everything from the
course.

**Suggested journey: "QA lead triages items"**
1. Log in once (storageState), as in lesson 12.
2. Open `/tables`. Filter, sort and select items, then run a bulk action
   (lesson 07).
3. Check the remote table, with the API **mocked** to return an edge case
   (0 rows, 1 row, or a 500), as in lesson 13.
4. Open a related page in a **new tab** and verify it (lesson 10).
5. Download the report and verify its contents (lesson 14).
6. Confirm a destructive action through a modal (lesson 10).

## Requirements
- [ ] Page objects and components for every page used (lesson 16)
- [ ] No `Thread.sleep`, and no `textContent()`/`isVisible()` used as an assertion
- [ ] Locators: roles and labels first; test IDs only where needed; no XPath
- [ ] At least one API-level setup or check (lesson 13)
- [ ] At least one mocked edge case (lesson 13)
- [ ] Runs on Chromium **and** Firefox (lesson 17)
- [ ] Parallel-safe, with no shared state between tests
- [ ] Every test passes 10 times in a row:
      `for i in {1..10}; do mvn -q test -Dtest='capstone.*' || break; done`
- [ ] A short `capstone/README.md`: what's covered, how to run it, the design decisions

## Self-review checklist
- Could a new teammate read each test and know what it checks without opening
  the page objects?
- If a designer renames a CSS class, how many tests break? (The target is 0.)
- If one test fails on CI, can you explain why from the trace alone?

## What next
- Try Playwright's **Node.js test runner** for a week. You'll see built-in
  visual comparison, sharding and HTML reports, and you'll better understand
  what the Java binding leaves to JUnit and Maven.
- Apply the course to a real app at work, starting with one smoke journey.
