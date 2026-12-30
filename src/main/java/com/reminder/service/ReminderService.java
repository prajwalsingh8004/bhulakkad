
package com.reminder.service;

import com.reminder.entity.Reminder;
import com.reminder.repository.ReminderRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReminderService {

    private final ReminderRepository repository;

    public ReminderService(ReminderRepository repository) {
        this.repository = repository;
    }

    public Reminder create(Reminder reminder, String source) {

        if (reminder.getTitle() == null ||
                reminder.getTitle().isBlank()) {
            throw new IllegalArgumentException("Title is required");
        }

        if (reminder.getReminderTime() == null ||
                !reminder.getReminderTime().isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException(
                    "Please select a future reminder time"
            );
        }

        if (reminder.getRecipientEmail() == null ||
                !reminder.getRecipientEmail()
                        .matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$")) {
            throw new IllegalArgumentException(
                    "A valid recipient email is required"
            );
        }

        reminder.setCompleted(false);
        reminder.setNotified(false);
        reminder.setSource(source);

        return repository.save(reminder);
    }

    public List<Reminder> getAll() {
        return repository.findAll()
                .stream()
                .sorted((a, b) ->
                        a.getReminderTime().compareTo(b.getReminderTime()))
                .toList();
    }

    public Reminder complete(Long id) {

        Reminder reminder = repository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Reminder not found"));

        reminder.setCompleted(true);

        return repository.save(reminder);
    }

    public void delete(Long id) {

        if (!repository.existsById(id)) {
            throw new IllegalArgumentException("Reminder not found");
        }

        repository.deleteById(id);
    }
}
