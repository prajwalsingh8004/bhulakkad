
package com.reminder.service;

import com.reminder.entity.Reminder;
import com.reminder.repository.ReminderRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class ReminderScheduler {

    private final ReminderRepository repository;
    private final JavaMailSender mailSender;

    @Value("${app.mail.sender}")
    private String senderEmail;

    @Value("${app.reminders.email-enabled:false}")
    private boolean emailEnabled;

    public ReminderScheduler(
            ReminderRepository repository,
            JavaMailSender mailSender) {

        this.repository = repository;
        this.mailSender = mailSender;
    }

    @Scheduled(fixedDelay = 10000)
    public void checkReminders() {

        if (!emailEnabled) {
            return;
        }

        List<Reminder> dueReminders =
                repository
                        .findByNotifiedFalseAndCompletedFalseAndReminderTimeLessThanEqual(
                                LocalDateTime.now()
                        );

        for (Reminder reminder : dueReminders) {

            try {

                SimpleMailMessage mail = new SimpleMailMessage();

                mail.setFrom(senderEmail);
                mail.setTo(reminder.getRecipientEmail());

                mail.setSubject(
                        "Reminder: " + reminder.getTitle()
                );

                mail.setText(
                        "Hello!\n\n" +
                                "Your reminder is due.\n\n" +
                                "Title: " + reminder.getTitle() + "\n" +
                                "Description: " + reminder.getDescription() + "\n" +
                                "Scheduled time: " + reminder.getReminderTime() +
                                "\n\nBhulakkad"
                );

                mailSender.send(mail);

                reminder.setNotified(true);
                repository.save(reminder);

                System.out.println(
                        "Reminder email sent: " + reminder.getTitle()
                );

            } catch (Exception e) {

                System.err.println(
                        "Email failed for reminder " +
                                reminder.getId() + ": " + e.getMessage()
                );
            }
        }
    }
}
