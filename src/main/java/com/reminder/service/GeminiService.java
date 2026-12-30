
package com.reminder.service;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import com.reminder.dto.ChatResponse;
import com.reminder.entity.Reminder;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.api.model:gemini-3.5-flash-lite}")
    private String model;

    private final RestClient restClient;
    private final ObjectMapper mapper;
    private final ReminderService reminderService;

    public GeminiService(ReminderService reminderService) {
        this.reminderService = reminderService;
        this.mapper = new ObjectMapper();

        this.restClient = RestClient.builder()
                .baseUrl("https://generativelanguage.googleapis.com")
                .build();
    }

    public ChatResponse process(String message, String recipientEmail) {

        if (message == null || message.isBlank()) {
            throw new IllegalArgumentException("Message cannot be empty");
        }

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                    "Gemini API key is not configured"
            );
        }

        String prompt = """
                You are Bhulakkad, a Smart Reminder Assistant.

                Current date and time: %s
                Timezone: Asia/Kolkata

                Understand the user's request.

                Return ONLY valid JSON with this exact structure:

                {
                  "action": "CREATE" or "CHAT",
                  "title": "reminder title or empty",
                  "description": "description",
                  "reminderTime": "yyyy-MM-ddTHH:mm:ss or empty",
                  "reply": "friendly response",
                  "needsClarification": true or false
                }

                Rules:

                1. CREATE means the user wants to create a reminder.
                2. CHAT means ordinary conversation or a question.
                3. Never invent a date or time.
                4. If time or date is ambiguous, set needsClarification true.
                5. Interpret relative dates using the supplied current date.
                6. Interpret times in Asia/Kolkata.
                7. For example, '4 PM tomorrow' must become
                   an appropriate ISO local date-time.
                8. Do not create reminders in the past.
                9. If the user asks to create recurring reminders,
                   explain that recurring reminders are not supported yet.
                10. Never claim a reminder was created yourself.

                User message:
                %s
                """.formatted(LocalDateTime.now(), message);

        try {

            Map<String, Object> body = Map.of(
                    "contents", List.of(
                            Map.of(
                                    "parts", List.of(
                                            Map.of("text", prompt)
                                    )
                            )
                    ),
                    "generationConfig", Map.of(
                            "responseMimeType", "application/json",
                            "temperature", 0.2
                    )
            );

            JsonNode response = restClient.post()
                    .uri("/v1beta/models/{model}:generateContent", model)
                    .header("x-goog-api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);

            if (response == null) {
                throw new IllegalStateException(
                        "Gemini returned an empty response"
                );
            }

            JsonNode parts = response.path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts");

            if (!parts.isArray() || parts.isEmpty()) {
                throw new IllegalStateException(
                        "Gemini returned an empty response"
                );
            }

            String json = parts.get(0).path("text").asText();

            JsonNode result = mapper.readTree(json);

            String reply = result.path("reply").asText(
                    "How can I help you?"
            );

            if (result.path("needsClarification").asBoolean()) {
                return new ChatResponse(reply, false, null);
            }

            if (!"CREATE".equalsIgnoreCase(
                    result.path("action").asText())) {
                return new ChatResponse(reply, false, null);
            }

            String title = result.path("title").asText();
            String time = result.path("reminderTime").asText();

            if (title.isBlank() || time.isBlank()) {
                return new ChatResponse(
                        "Please tell me the reminder title and time.",
                        false,
                        null
                );
            }

            LocalDateTime reminderTime = LocalDateTime.parse(time);

            if (!reminderTime.isAfter(LocalDateTime.now())) {
                return new ChatResponse(
                        "That time is in the past. Please choose a future time.",
                        false,
                        null
                );
            }

            Reminder reminder = new Reminder();

            reminder.setTitle(title);
            reminder.setDescription(
                    result.path("description").asText("")
            );
            reminder.setReminderTime(reminderTime);
            reminder.setRecipientEmail(recipientEmail);

            Reminder saved = reminderService.create(reminder, "AI");

            return new ChatResponse(
                    "Your reminder has been successfully created!",
                    true,
                    saved
            );

        } catch (Exception e) {

            throw new RuntimeException(
                    "Unable to process your request: " + e.getMessage(),
                    e
            );
        }
    }
}
