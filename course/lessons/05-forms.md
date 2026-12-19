# Lesson 05 — Forms and validation

**Goal:** drive every kind of input and check both client-side and server-side validation.

## Toolkit
```java
field.fill("text");                 // clears the field, then types (fast: sets the value)
field.pressSequentially("abc", new Locator.PressSequentiallyOptions().setDelay(50)); // real keystrokes
field.clear();
checkbox.check(); checkbox.uncheck(); checkbox.setChecked(true);
select.selectOption("qa");                         // by value
select.selectOption(new SelectOption().setLabel("QA Engineer"));
select.selectOption(new String[]{"a", "b"});       // multi-select
assertThat(field).hasValue("x");  assertThat(box).isChecked();
assertThat(field).isEditable();   assertThat(field).isDisabled();
```
- **`fill` or `pressSequentially`?** Use `fill` by default. Use
  `pressSequentially` when the page reacts to each keystroke, such as
  autocomplete or input masks.
- **HTML5 validation:** you can read the browser's validity state with
  `field.evaluate("el => el.validity.valid")`, which returns a `Boolean`.
- **Custom switches** often hide the real `<input>`. `check(new Locator.CheckOptions().setForce(true))`
  is acceptable there; add a comment saying why.

## Exercise — `learn/L05FormsTest.java` (page `/showcase`)
1. **Happy path:** fill name, email, number and notes; pick a role; check a
   checkbox and a radio. Assert every value.
2. **Validation:** submit the custom-validation form empty, assert that 4
   errors are visible, fix the fields one by one, and assert the success
   message and toast.
3. **HTML5 validation:** enter an invalid zip or email, submit, and assert the
   result lists the invalid fields. Also assert `el.validity.valid` is `false`
   using `evaluate`.
4. **Server round trip:** submit the echo form and assert that the
   server-rendered result page shows your values (`/form/echo`).
5. **Reset:** change values, click reset, and assert the defaults are back.

Find the IDs with the "test IDs" toggle or Codegen. Reference: `FormsTest`
(one method per exercise).
