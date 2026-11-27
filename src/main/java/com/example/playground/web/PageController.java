package com.example.playground.web;

import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@Controller
public class PageController {

    public record Section(String id, String title, String blurb, String deepLink) {
    }

    public record Module(String key, String title, String icon, String blurb, String accent,
                         List<Section> sections) {
    }

    private final List<Module> modules = List.of(
            new Module("forms", "Forms & Inputs", "⌨️",
                    "Every native input type, validation states, custom pickers and submit round-trips.",
                    "indigo",
                    List.of(
                            new Section("form-basics", "Text & native inputs",
                                    "text, email, password, number, search, url, tel, textarea, date/time, color, range and file.",
                                    "/showcase#form-basics"),
                            new Section("form-selection", "Checkboxes, radios & switches",
                                    "Native and custom selection controls, including grouped and disabled states.",
                                    "/showcase#form-selection"),
                            new Section("form-selects", "Selects, datalist & combobox",
                                    "Single select, multi select, size-based list boxes and a fully custom ARIA combobox.",
                                    "/dropdowns"),
                            new Section("form-advanced", "Advanced widgets",
                                    "Custom date picker, tag input, rating, stepper and transfer list.",
                                    "/showcase#widgets-advanced"),
                            new Section("form-validation", "Validation & submit",
                                    "HTML5 validation, custom errors, disabled controls and a server-side echo form.",
                                    "/showcase#form-validation"))),
            new Module("widgets", "Widgets & Overlays", "🧩",
                    "Cards, tabs, accordions, tooltips, popovers, modals, drawers, alerts and data tables.",
                    "violet",
                    List.of(
                            new Section("tabs-accordion", "Tabs, accordion & collapse",
                                    "Keyboard-friendly tabs, details/summary and animated collapses.",
                                    "/showcase#tabs-accordion"),
                            new Section("overlays", "Tooltips, popovers, modals & drawers",
                                    "Hover and click overlays with z-index stacking plus nested dialogs.",
                                    "/layers"),
                            new Section("alerts-progress", "Alerts, badges, progress & toasts",
                                    "Static and dismissible alerts, meters, spinners and stacked toast notifications.",
                                    "/showcase#alerts-progress"),
                            new Section("tables", "Tables & data grids",
                                    "Sortable, selectable, editable, expandable and paginated tables.",
                                    "/tables"),
                            new Section("widgets-advanced", "Advanced widgets",
                                    "Combobox, tag input, rating, stepper, transfer list and tree view.",
                                    "/showcase#widgets-advanced"))),
            new Module("frames", "Frames & Embeds", "🪟",
                    "Single, nested and dynamic iframes, sandboxed documents, legacy framesets and media embeds.",
                    "sky",
                    List.of(
                            new Section("frames-iframes", "iFrames",
                                    "Same-origin, sandboxed, srcdoc and dynamically injected frames.",
                                    "/iframes"),
                            new Section("frames-nested", "Nested frames (3 levels)",
                                    "Frame switching practice: level one → level two → level three → editor.",
                                    "/iframes#nested"),
                            new Section("frames-frameset", "Legacy frameset",
                                    "A real <frameset> document for exercising frame locators.",
                                    "/frameset"),
                            new Section("embeds", "Embeds & media",
                                    "video, audio, SVG, canvas, picture and object elements.",
                                    "/media"))),
            new Module("behavior", "Behavior & Layers", "⚡",
                    "Hover menus, drag & drop, shadow DOM, async content, storage, scrolling and z-index layers.",
                    "amber",
                    List.of(
                            new Section("behavior-dynamic", "Async & dynamic DOM",
                                    "Delayed elements, polling, infinite scroll, lazy loading and removed nodes.",
                                    "/dynamic"),
                            new Section("behavior-drag", "Mouse, drag & keyboard",
                                    "Drag and drop, sortable lists, resizable panes, context menus and hotkeys.",
                                    "/interactions"),
                            new Section("behavior-shadow", "Shadow DOM",
                                    "Open and nested shadow roots, slots and shadow-scoped styling.",
                                    "/dynamic#shadow"),
                            new Section("behavior-layers", "Layered UI & z-index",
                                    "Stacked panels, nested modals, drawers and a live layer inspector.",
                                    "/layers"),
                            new Section("media-graphics", "Graphics & downloads",
                                    "SVG charts, canvas drawing, file upload/download and clipboard.",
                                    "/media"))));

    // ------------------------------------------------------------------ pages

    @GetMapping("/")
    public String home(Model model) {
        model.addAttribute("title", "Home");
        model.addAttribute("modules", modules);
        return "index";
    }

    @GetMapping("/level-1")
    public String levelOne(Model model) {
        model.addAttribute("title", "Level 1 · Modules");
        model.addAttribute("modules", modules);
        return "level1";
    }

    @GetMapping("/level-2")
    public String levelTwo(@RequestParam(defaultValue = "forms") String module, Model model) {
        Module current = modules.stream()
                .filter(m -> m.key().equals(module))
                .findFirst()
                .orElse(modules.get(0));
        model.addAttribute("title", "Level 2 · " + current.title());
        model.addAttribute("modules", modules);
        model.addAttribute("current", current);
        return "level2";
    }

    /** Level 3 is the mega showcase; this route keeps three-level deep links working. */
    @GetMapping("/level-3")
    public String levelThree(@RequestParam(defaultValue = "form-basics") String section) {
        return "redirect:/showcase#" + section;
    }

    @GetMapping("/showcase")
    public String showcase(Model model) {
        model.addAttribute("title", "Level 3 · Showcase");
        model.addAttribute("modules", modules);
        return "showcase";
    }

    @GetMapping("/dropdowns")
    public String dropdowns(Model model) {
        model.addAttribute("title", "Dropdowns & menus");
        return "dropdowns";
    }

    @GetMapping("/iframes")
    public String iframes(Model model) {
        model.addAttribute("title", "iFrames");
        return "iframes";
    }

    @GetMapping("/frames/basic")
    public String frameBasic(Model model) {
        model.addAttribute("title", "Frame level 1");
        return "frames/basic";
    }

    @GetMapping("/frames/second")
    public String frameSecond(Model model) {
        model.addAttribute("title", "Frame level 2");
        return "frames/second";
    }

    @GetMapping("/frames/third")
    public String frameThird(Model model) {
        model.addAttribute("title", "Frame level 3");
        return "frames/third";
    }

    @GetMapping("/frames/editor")
    public String frameEditor(Model model) {
        model.addAttribute("title", "Frame editor");
        return "frames/editor";
    }

    @GetMapping("/frames/form")
    public String frameForm(Model model) {
        model.addAttribute("title", "Frame form");
        return "frames/form";
    }

    @GetMapping("/frameset")
    public String frameset(Model model) {
        model.addAttribute("title", "Legacy frameset");
        return "frameset";
    }

    @GetMapping("/tables")
    public String tables(Model model) {
        model.addAttribute("title", "Tables");
        return "tables";
    }

    @GetMapping("/interactions")
    public String interactions(Model model) {
        model.addAttribute("title", "Interactions");
        return "interactions";
    }

    @GetMapping("/dialogs")
    public String dialogs(Model model) {
        model.addAttribute("title", "Dialogs");
        return "dialogs";
    }

    @GetMapping("/dynamic")
    public String dynamic(Model model) {
        model.addAttribute("title", "Dynamic content");
        return "dynamic";
    }

    @GetMapping("/media")
    public String media(Model model) {
        model.addAttribute("title", "Media & files");
        return "media";
    }

    @GetMapping("/layers")
    public String layers(Model model) {
        model.addAttribute("title", "Layered UI");
        return "layers";
    }

    @GetMapping("/session")
    public String sessionPage(HttpSession session, Model model) {
        model.addAttribute("title", "Session & storage");
        model.addAttribute("sessionId", session.getId());
        model.addAttribute("user", session.getAttribute("user"));
        model.addAttribute("loginCount", session.getAttribute("loginCount"));
        return "session";
    }

    // ------------------------------------------------------------ login / auth

    @GetMapping("/login")
    public String loginPage(Model model) {
        model.addAttribute("title", "Sign in");
        return "login";
    }

    @PostMapping("/login")
    public String login(@RequestParam String username,
                        @RequestParam String password,
                        HttpSession session,
                        Model model) {
        if ("demo".equals(username) && ("demo".equals(password) || "secret".equals(password))) {
            session.setAttribute("user", username);
            Integer count = (Integer) session.getAttribute("loginCount");
            session.setAttribute("loginCount", count == null ? 1 : count + 1);
            return "redirect:/session";
        }
        model.addAttribute("title", "Sign in");
        model.addAttribute("error", "Invalid credentials — try demo / demo.");
        return "login";
    }

    @GetMapping("/logout")
    public String logout(HttpSession session) {
        session.invalidate();
        return "redirect:/login?logout";
    }
}
