
package com.reminder.dto;

import com.reminder.entity.Reminder;

public record ChatResponse(
        String reply,
        boolean created,
        Reminder reminder
) {}
