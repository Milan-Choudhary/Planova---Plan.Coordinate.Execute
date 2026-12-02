package com.planova.planning;

import com.planova.common.Db;
import com.planova.notification.NotificationService;
import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@ConditionalOnProperty(name = "planova.scheduler.enabled", havingValue = "true", matchIfMissing = true)
public class TaskReminderService {

    private record Reminder(UUID assignee, String title, String key, boolean overdue) {}

    private final JdbcTemplate jdbc;
    private final NotificationService notifications;
    private final Clock clock;

    public TaskReminderService(JdbcTemplate jdbc, NotificationService notifications, Clock clock) {
        this.jdbc = jdbc;
        this.notifications = notifications;
        this.clock = clock;
    }

    @Scheduled(fixedDelayString = "${planova.scheduler.task-reminder-interval-ms:60000}")
    @Transactional
    public void remind() {
        Instant now = clock.instant();
        var due = jdbc.query("""
                SELECT t.assignee_id, t.title, reminder.key, reminder.overdue
                FROM task t JOIN plan p ON p.id = t.plan_id JOIN app_user u ON u.id = t.assignee_id
                CROSS JOIN LATERAL (
                    SELECT t.deadline <= ? AS overdue,
                        'TASK_DEADLINE:' || t.id || ':' || extract(epoch FROM t.deadline) || ':' ||
                        CASE WHEN t.deadline <= ? THEN 'OVERDUE' ELSE 'DUE_SOON' END AS key
                ) reminder
                WHERE t.status IN ('TODO', 'IN_PROGRESS') AND p.status <> 'ARCHIVED'
                  AND u.status = 'ACTIVE' AND u.role <> 'VIEWER' AND t.deadline <= ?
                  AND (u.role = 'ADMIN'
                       OR EXISTS (SELECT 1 FROM plan_member pm WHERE pm.plan_id = p.id AND pm.user_id = u.id)
                       OR EXISTS (SELECT 1 FROM team_membership tm WHERE tm.team_id = t.team_id AND tm.user_id = u.id))
                  AND NOT EXISTS (SELECT 1 FROM notification n WHERE n.recipient_id = u.id
                                  AND n.channel = 'IN_APP' AND n.dedupe_key = reminder.key)
                ORDER BY t.deadline, t.id LIMIT 50
                FOR UPDATE OF t SKIP LOCKED
                """, (rs, row) -> new Reminder(rs.getObject(1, UUID.class), rs.getString(2),
                rs.getString(3), rs.getBoolean(4)), Db.ts(now), Db.ts(now), Db.ts(now.plus(24, ChronoUnit.HOURS)));
        for (Reminder reminder : due) {
            notifications.enqueue(reminder.assignee(), null, "TASK_DEADLINE",
                    reminder.overdue() ? "Task overdue" : "Task due within 24 hours",
                    reminder.title(), reminder.key());
        }
    }
}
