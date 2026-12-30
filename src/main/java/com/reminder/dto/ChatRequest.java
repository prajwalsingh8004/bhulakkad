
package com.reminder.dto;

public record ChatRequest(
        String message,
        String recipientEmail
) {}
