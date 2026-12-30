
package com.reminder.controller;

import com.reminder.entity.Reminder;
import com.reminder.service.ReminderService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reminders")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "https://bhulakkad.vercel.app"
})
public class ReminderController {

    private final ReminderService service;

    public ReminderController(ReminderService service) {
        this.service = service;
    }

    @PostMapping
    public Reminder create(@Valid @RequestBody Reminder reminder) {
        return service.create(reminder, "MANUAL");
    }

    @GetMapping
    public List<Reminder> getAll() {
        return service.getAll();
    }

    @PatchMapping("/{id}/complete")
    public Reminder complete(@PathVariable Long id) {
        return service.complete(id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
