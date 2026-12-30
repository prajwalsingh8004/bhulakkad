
package com.reminder.controller;

import com.reminder.dto.ChatRequest;
import com.reminder.dto.ChatResponse;
import com.reminder.service.GeminiService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "https://bhulakkad.vercel.app"
})
public class ChatController {

    private final GeminiService geminiService;

    public ChatController(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    @PostMapping
    public ChatResponse chat(@RequestBody ChatRequest request) {

        return geminiService.process(
                request.message(),
                request.recipientEmail()
        );
    }
}
