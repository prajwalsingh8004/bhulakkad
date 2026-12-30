
package com.reminder;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class SmartReminderAssistantApplication {

    public static void main(String[] args) {
        SpringApplication.run(
                SmartReminderAssistantApplication.class, args
        );
    }
}
