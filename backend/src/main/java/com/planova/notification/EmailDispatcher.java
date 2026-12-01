package com.planova.notification;

import com.planova.common.Db;
import com.planova.incident.IncidentSql;
import java.time.Clock;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@ConditionalOnProperty(name = {"planova.notifications.email-enabled", "planova.scheduler.enabled"}, havingValue = "true")
public class EmailDispatcher {

    private record PendingEmail(UUID id, String to, String status, String title, String body) {}

    private final JdbcTemplate jdbc;
    private final JavaMailSender mail;
    private final Clock clock;
    private final String from;
    private final int maxAttempts;

    public EmailDispatcher(JdbcTemplate jdbc, JavaMailSender mail, Clock clock,
                           @Value("${planova.notifications.email-from}") String from,
                           @Value("${planova.notifications.max-attempts:3}") int maxAttempts) {
        if (from.isBlank()) throw new IllegalArgumentException("MAIL_FROM is required for email notifications");
        this.jdbc = jdbc;
        this.mail = mail;
        this.clock = clock;
        this.from = from;
        this.maxAttempts = maxAttempts;
    }

    @Scheduled(fixedDelayString = "${planova.notifications.email-interval-ms:5000}")
    @Transactional
    public void dispatch() {
        var pending = jdbc.query(IncidentSql.EMAIL_TO_DELIVER, (rs, row) -> new PendingEmail(
                rs.getObject("id", UUID.class), rs.getString("email"), rs.getString("recipient_status"),
                rs.getString("title"), rs.getString("body")), maxAttempts);
        for (PendingEmail email : pending) {
            if (!"ACTIVE".equals(email.status())) {
                jdbc.update("UPDATE notification SET status = 'FAILED', attempts = ?, last_error = ? WHERE id = ?",
                        maxAttempts, "Recipient is inactive", email.id());
                continue;
            }
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(from);
            message.setTo(email.to());
            message.setSubject(email.title().replaceAll("[\\r\\n]", " "));
            message.setText(email.body() == null ? "" : email.body());
            try {
                mail.send(message);
            } catch (org.springframework.mail.MailException error) {
                jdbc.update(IncidentSql.MARK_NOTIFICATION_FAILED, error.getClass().getSimpleName(), email.id());
                continue;
            }
            jdbc.update(IncidentSql.MARK_NOTIFICATION_SENT, Db.ts(clock.instant()), email.id());
        }
    }
}
