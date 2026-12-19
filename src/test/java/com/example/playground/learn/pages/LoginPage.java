package com.example.playground.learn.pages;

import com.microsoft.playwright.Locator;
import com.microsoft.playwright.Page;
import com.microsoft.playwright.options.AriaRole;

/**
 * Lesson 16 - a starter page object for /login. Read course/lessons/16-page-objects.md.
 *
 * <p>Rules: expose intent methods, return Locators (so tests keep web-first assertions),
 * and keep assertions in the tests.</p>
 */
public class LoginPage {

    private final Page page;
    private final Locator username;
    private final Locator password;
    private final Locator submit;

    public LoginPage(Page page) {
        this.page = page;
        // Locators are lazy queries, so creating them in the constructor is safe.
        this.username = page.getByLabel("Username");
        this.password = page.getByLabel("Password");
        this.submit = page.getByRole(AriaRole.BUTTON, new Page.GetByRoleOptions().setName("Sign in"));
    }

    public LoginPage open(String baseUrl) {
        page.navigate(baseUrl + "/login");
        return this;
    }

    public void signInAs(String user, String pass) {
        username.fill(user);
        password.fill(pass);
        submit.click();
    }

    // TODO lesson 16: add an error() method that returns the error-message Locator
    //      (find it with Codegen or in LoginSessionTest), and make signInAs return the
    //      next page object (SessionPage) on success.
}
