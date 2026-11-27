package com.example.playground.web;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import org.springframework.scheduling.annotation.Async;

import java.io.IOException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

@RestController
@RequestMapping("/api")
public class ApiController {

    private static final List<String> COUNTRIES = List.of(
            "Argentina", "Australia", "Austria", "Belgium", "Brazil", "Canada",
            "Chile", "China", "Colombia", "Croatia", "Czechia", "Denmark",
            "Egypt", "Estonia", "Finland", "France", "Germany", "Greece",
            "Hungary", "Iceland", "India", "Indonesia", "Ireland", "Israel",
            "Italy", "Japan", "Kenya", "Latvia", "Lithuania", "Mexico",
            "Netherlands", "New Zealand", "Norway", "Peru", "Poland", "Portugal",
            "Romania", "Singapore", "Slovakia", "Slovenia", "South Africa",
            "South Korea", "Spain", "Sweden", "Switzerland", "Thailand",
            "Turkey", "Ukraine", "United Kingdom", "United States", "Vietnam");

    private final AtomicInteger status = new AtomicInteger(0);
    private final AtomicInteger counter = new AtomicInteger(0);

    @GetMapping("/echo")
    public Map<String, Object> echo(@RequestParam(defaultValue = "hello") String message) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("message", message);
        body.put("length", message.length());
        body.put("timestamp", Instant.now().toString());
        return body;
    }

    @PostMapping(value = "/echo", consumes = MediaType.APPLICATION_JSON_VALUE)
    public Map<String, Object> echoJson(@RequestBody(required = false) Map<String, Object> payload) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("received", payload == null ? Map.of() : payload);
        body.put("timestamp", Instant.now().toString());
        return body;
    }

    @GetMapping("/autocomplete")
    public List<Map<String, String>> autocomplete(@RequestParam(defaultValue = "") String q) {
        return COUNTRIES.stream()
                .filter(c -> c.toLowerCase().contains(q.toLowerCase()))
                .limit(8)
                .map(c -> Map.of("value", c, "label", c, "code", c.substring(0, 2).toUpperCase()))
                .toList();
    }

    @GetMapping("/items")
    public Map<String, Object> items(@RequestParam(defaultValue = "0") int page,
                                     @RequestParam(defaultValue = "5") int size) {
        int safeSize = Math.max(1, Math.min(size, 25));
        int total = 43;
        List<Map<String, Object>> rows = new ArrayList<>();
        int start = Math.max(0, page) * safeSize;
        for (int i = start; i < Math.min(total, start + safeSize); i++) {
            rows.add(Map.of(
                    "id", i + 1,
                    "name", "Item " + String.format("%02d", i + 1),
                    "owner", List.of("Ada", "Grace", "Alan", "Linus", "Margaret").get(i % 5),
                    "status", List.of("active", "paused", "done").get(i % 3),
                    "amount", (i + 1) * 125));
        }
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("page", page);
        body.put("size", safeSize);
        body.put("total", total);
        body.put("hasNext", start + safeSize < total);
        body.put("items", rows);
        return body;
    }

    @GetMapping("/slow")
    public Map<String, Object> slow(@RequestParam(defaultValue = "1500") long ms) throws InterruptedException {
        Thread.sleep(Math.min(Math.max(ms, 0), 10_000));
        return Map.of("ok", true, "waitedMs", ms, "timestamp", Instant.now().toString());
    }

    @GetMapping("/status")
    public Map<String, Object> getStatus() {
        return Map.of("state", status.get() == 0 ? "queued" : "ready",
                "polls", counter.get(),
                "timestamp", Instant.now().toString());
    }

    @PostMapping("/status/next")
    public Map<String, Object> nextStatus() {
        int value = status.incrementAndGet();
        counter.incrementAndGet();
        return Map.of("state", value >= 2 ? "ready" : "processing", "polls", counter.get());
    }

    @PostMapping("/status/reset")
    public Map<String, Object> resetStatus() {
        status.set(0);
        counter.set(0);
        return Map.of("state", "queued", "polls", 0);
    }

    @GetMapping("/fail")
    public ResponseEntity<Map<String, Object>> fail() {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "boom", "message", "Deliberate 500 for negative-path tests"));
    }

    @GetMapping("/random")
    public Map<String, Object> random() {
        return Map.of("value", (int) (Math.random() * 1000));
    }

    @PostMapping("/upload")
    public Map<String, Object> upload(@RequestParam("file") List<MultipartFile> files) {
        List<Map<String, Object>> uploaded = files.stream().map(f -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("name", f.getOriginalFilename());
            item.put("size", f.getSize());
            item.put("type", f.getContentType());
            item.put("empty", f.isEmpty());
            return item;
        }).toList();
        return Map.of("count", uploaded.size(), "files", uploaded);
    }

    @GetMapping("/download")
    public ResponseEntity<String> download() {
        String content = """
                Playwright download playground
                ==============================
                generated: %s
                line 1: hello
                line 2: world
                """.formatted(Instant.now());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"playground-report.txt\"")
                .contentType(MediaType.TEXT_PLAIN)
                .body(content);
    }

    @GetMapping(value = "/events", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter events() {
        SseEmitter emitter = new SseEmitter(15_000L);
        Thread t = new Thread(() -> {
            try {
                String[] messages = {"connected", "warming up", "half way", "almost there", "finished"};
                for (int i = 0; i < messages.length; i++) {
                    emitter.send(SseEmitter.event()
                            .id(String.valueOf(i))
                            .name("tick")
                            .data(Map.of("step", i, "message", messages[i])));
                    Thread.sleep(700);
                }
                emitter.complete();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                emitter.completeWithError(e);
            } catch (IOException e) {
                emitter.completeWithError(e);
            }
        }, "sse-playground");
        t.setDaemon(true);
        t.start();
        return emitter;
    }

    @GetMapping("/time")
    public Map<String, Object> time() {
        return Map.of("time", java.time.LocalTime.now().toString());
    }
}
