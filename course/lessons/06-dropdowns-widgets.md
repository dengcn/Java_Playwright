# Lesson 06 — Dropdowns, comboboxes and widgets

**Goal:** handle native controls *and* JavaScript widgets that only look like them.

## Native or custom?
| You see | DOM is | How to drive it |
|---|---|---|
| Native `<select>` | `<select><option>` | `selectOption(...)` |
| "Select" built with divs | `role="combobox"` / `role="listbox"` / `role="option"` | Click the trigger, then click `getByRole(AriaRole.OPTION, name)` |
| Autocomplete | input plus a popup list fed by an API | `pressSequentially`, then wait for the options with an assertion |
| Menu | `role="menu"` / `menuitem` / `menuitemcheckbox` | Click, then assert `aria-checked` |

```java
page.getByRole(AriaRole.COMBOBOX, new Page.GetByRoleOptions().setName("Country")).click();
page.getByRole(AriaRole.OPTION, new Page.GetByRoleOptions().setName("Canada")).click();
assertThat(trigger).hasAttribute("aria-expanded", "false");
```
**Tip:** for custom widgets, assert **ARIA state** (`aria-expanded`,
`aria-selected`, `aria-checked`). It's what assistive technology reads, and
it's stable.

## Keyboard-driven widgets
`listbox.focus(); page.keyboard().press("ArrowDown"); page.keyboard().press("Enter");`

## Exercise — `learn/L06DropdownsWidgetsTest.java`
1. `/dropdowns`: select one value in the native single select and two in the
   multi-select; assert both.
2. `/dropdowns`: open the custom ARIA select **using roles**, pick an option,
   and assert the visible label and `aria-expanded`.
3. `/dropdowns`: type in the remote autocomplete, assert that options appear
   (they come from `/api/autocomplete`), and pick one.
4. `/dropdowns`: drive the listbox using only the keyboard.
5. `/showcase`: tag input. Add 3 tags, remove 1, and assert the count with `hasCount`.
6. `/showcase`: tabs. Switch tabs and assert that the right panel is visible
   and the others are hidden.

Reference: `DropdownsTest`, `WidgetsTest`.
