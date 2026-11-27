package com.example.playground.web;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
public class FormController {

    @PostMapping("/form/echo")
    public String echo(@RequestParam MultiValueMap<String, String> params, Model model) {
        model.addAttribute("title", "Submitted form");
        model.addAttribute("params", params);
        model.addAttribute("fieldCount", params.size());
        model.addAttribute("names", params.keySet());
        return params.containsKey("frame") ? "frames/form-result" : "form-result";
    }
}
