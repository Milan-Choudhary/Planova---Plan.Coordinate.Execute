package com.planova.notification;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.planova.FlowTestSupport;
import com.planova.identity.Role;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.MailSendException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.transaction.support.TransactionTemplate;

class EmailNotificationIntegrationTest extends FlowTestSupport {

    @Autowired NotificationDispatcher dispatcher;
    @Autowired TransactionTemplate transactions;

    @Test
    void smtpRetryDoesNotDuplicateInboxEntry() throws Exception {
        var recipient = user(Role.TEAM_MEMBER);
        var queue = new NotificationService(jdbc, clock, dispatcher, true);
        AtomicInteger attempts = new AtomicInteger();
        var sender = new JavaMailSenderImpl() {
            @Override
            public void send(SimpleMailMessage... messages) {
                assertThat(messages).hasSize(1);
                assertThat(messages[0].getTo()).containsExactly(recipient.getEmail());
                assertThat(messages[0].getSubject()).isEqualTo("Task update");
                if (attempts.incrementAndGet() == 1) throw new MailSendException("Test SMTP outage");
            }
        };
        var email = new EmailDispatcher(jdbc, sender, clock, "planova@example.test", 3);
        transactions.executeWithoutResult(status -> {
            assertThat(queue.enqueue(recipient.getId(), null, "TEST", "Task update", "Details", "test-key")).isTrue();
            assertThat(queue.enqueue(recipient.getId(), null, "TEST", "Task update", "Details", "test-key")).isFalse();
        });
        transactions.executeWithoutResult(status -> email.dispatch());
        assertThat(jdbc.queryForObject("SELECT status FROM notification WHERE recipient_id = ? AND channel = 'EMAIL'",
                String.class, recipient.getId())).isEqualTo("FAILED");
        transactions.executeWithoutResult(status -> email.dispatch());
        transactions.executeWithoutResult(status -> email.dispatch());
        assertThat(attempts.get()).isEqualTo(2);
        assertThat(jdbc.queryForObject("SELECT status FROM notification WHERE recipient_id = ? AND channel = 'EMAIL'",
                String.class, recipient.getId())).isEqualTo("SENT");
        get(recipient, "/api/v1/notifications").andExpect(status().isOk()).andExpect(jsonPath("$.totalItems").value(1));
    }
}
