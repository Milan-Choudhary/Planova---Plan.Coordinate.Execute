# SMTP notification delivery

## Why we added it

Planova originally delivered notifications through its in-app inbox. Responders and task assignees needed a way to receive updates when the app was closed. SMTP adds optional outbound email using the same events that already create notifications, including incident assignments, escalation, and task reminders.

## What changed

1. When an eligible notification is queued, `NotificationService` creates an in-app entry and, if email is enabled and the recipient is active, a separate `EMAIL` row in the same transaction.
2. After commit, the regular dispatcher processes the in-app queue. The scheduled `EmailDispatcher` claims one email row at a time with `FOR UPDATE SKIP LOCKED`, checks the recipient is still active, and sends it through Spring's `JavaMailSender`.
3. A successful relay call marks the email `SENT`. A failed call records the error and lets the scheduler retry up to the configured limit, which defaults to three attempts.
4. Inbox queries, unread counts, and read actions filter to `IN_APP`. The email row has its own delivery status and uses the existing database uniqueness key of recipient, channel, and deduplication key.

## Issues and fixes

| Issue | Resolution |
| --- | --- |
| A failed email needs to retry independently of the in-app notification. | Use separate queue rows and channel-specific delivery queries. Each channel has its own retry state. |
| Queries that included both channels could show duplicate notifications or inflate the unread count. | Filter inbox queries, read actions, and the dashboard unread count to `IN_APP`. |
| Adding Spring Mail registered a mail health check. Without an SMTP relay, the first integration run returned HTTP 503 from `/actuator/health` and failed `healthIsPublic`. | Disabled the Actuator mail health indicator in `application.yml`. SMTP delivery failures remain recorded on each email queue row. The backend health check passed on the final run. |
| A slow or unavailable relay could hold up delivery. | Configure connection, read, and write timeouts. Run the email sender on the scheduler with a bounded retry limit. |

## Files added or updated

| File | SMTP-related change |
| --- | --- |
| [EmailDispatcher.java](../../backend/src/main/java/com/planova/notification/EmailDispatcher.java) | **Added.** Scheduled SMTP delivery, active-recipient check, and delivery result handling. |
| [NotificationService.java](../../backend/src/main/java/com/planova/notification/NotificationService.java) | **Updated.** Queues a separate email entry when the deployment enables email. |
| [IncidentSql.java](../../backend/src/main/java/com/planova/incident/IncidentSql.java) | **Updated.** Inserts email rows, claims queued email, and filters the in-app delivery query. |
| [NotificationController.java](../../backend/src/main/java/com/planova/notification/NotificationController.java) | **Updated.** Keeps inbox lists, counts, and mark-read actions scoped to the in-app channel. |
| [DashboardController.java](../../backend/src/main/java/com/planova/dashboard/DashboardController.java) | **Updated.** Counts only unread in-app notifications. |
| [TaskReminderService.java](../../backend/src/main/java/com/planova/planning/TaskReminderService.java) | **Added in the same milestone.** Sends task deadline reminders through the shared notification service. |
| [pom.xml](../../backend/pom.xml) | **Updated.** Adds `spring-boot-starter-mail`. |
| [application.yml](../../backend/src/main/resources/application.yml) | **Updated.** Maps SMTP settings, configures timeouts, and disables the Actuator mail health indicator. |
| [.env.example](../../.env.example) and [docker-compose.yml](../../docker-compose.yml) | **Updated.** Document and pass SMTP settings to the backend. Email defaults to off. Real credentials belong in the local `.env`. |
| [EmailNotificationIntegrationTest.java](../../backend/src/test/java/com/planova/notification/EmailNotificationIntegrationTest.java) | **Added.** Simulates a failed send followed by success and verifies there is still one in-app entry. |
| [SETUP.md](../../SETUP.md) and [PROGRESS.md](../../PROGRESS.md) | **Updated.** Record setup instructions, feature status, and test results. |

The existing [V4 migration](../../backend/src/main/resources/db/migration/V4__automation.sql) already defines the `EMAIL` channel and a per-channel uniqueness constraint, so SMTP required no new migration.

## Verification and remaining checks

The final backend run passed all **82 tests**. The SMTP case used PostgreSQL and a simulated mail sender. It verified queuing, retry, and inbox isolation. Real delivery through an SMTP relay and receipt in a mailbox still need an end-to-end check. The current feature sends outbound notifications. Replies and inbound email-to-incident processing are outside its scope.
