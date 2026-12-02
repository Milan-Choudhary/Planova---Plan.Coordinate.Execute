package com.planova.planning;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.planova.FlowTestSupport;
import com.planova.identity.Role;
import com.planova.identity.User;
import com.planova.notification.NotificationService;
import java.time.Duration;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.support.TransactionTemplate;

/** Plans, events, tasks and their permissions. STATUS: written but NOT YET EXECUTED (needs Maven + Docker). */
class PlanningIntegrationTest extends FlowTestSupport {

    @Autowired NotificationService notifications;
    @Autowired TransactionTemplate transactions;

    @Test
    void sendsOneReminderPerAssigneeDeadlineAndWindow() throws Exception {
        User owner = user(Role.ORGANIZER);
        User assignee = user(Role.TEAM_MEMBER);
        UUID plan = plan(owner, team(assignee));
        String deadline = clock.instant().plus(Duration.ofHours(1)).toString();
        post(owner, "/api/v1/plans/" + plan + "/tasks", """
                {"title":"Venue lighting","assigneeId":"%s","deadline":"%s"}
                """.formatted(assignee.getId(), deadline)).andExpect(status().isCreated());
        var reminders = new TaskReminderService(jdbc, notifications, clock);
        transactions.executeWithoutResult(status -> reminders.remind());
        transactions.executeWithoutResult(status -> reminders.remind());
        clock.advance(Duration.ofHours(2));
        transactions.executeWithoutResult(status -> reminders.remind());
        transactions.executeWithoutResult(status -> reminders.remind());
        assertThat(jdbc.queryForList("""
                SELECT title FROM notification WHERE recipient_id = ? AND type = 'TASK_DEADLINE'
                ORDER BY title
                """, String.class, assignee.getId())).containsExactly("Task due within 24 hours", "Task overdue");
    }

    @Test
    @DisplayName("organizer creates a plan, an event and a task assigned to a team member")
    void organizerPlansAnEvent() throws Exception {
        User organizer = user(Role.ORGANIZER);
        User member = user(Role.TEAM_MEMBER);
        UUID team = team(member);
        jdbc.update("UPDATE team SET created_by = ? WHERE id = ?", organizer.getId(), team);

        String planId = id(post(organizer, "/api/v1/plans", "{\"title\":\"Summer Fest\",\"teamId\":\"%s\"}".formatted(team))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.myPlanRole").value("OWNER")));
        post(organizer, "/api/v1/plans/" + planId + "/events",
                "{\"title\":\"Opening\",\"startAt\":\"2030-06-01T10:00:00Z\",\"endAt\":\"2030-06-01T12:00:00Z\"}")
                .andExpect(status().isCreated());
        String taskId = id(post(organizer, "/api/v1/plans/" + planId + "/tasks",
                "{\"title\":\"Set up stage\",\"assigneeId\":\"%s\"}".formatted(member.getId()))
                .andExpect(status().isCreated()));

        get(member, "/api/v1/tasks/mine").andExpect(status().isOk()).andExpect(jsonPath("$.totalItems").value(1));
        assertThat(jdbc.queryForObject("SELECT count(*) FROM notification WHERE recipient_id = ? AND type = 'TASK_ASSIGNED'",
                Integer.class, member.getId())).isEqualTo(1);
        assertThat(taskId).isNotBlank();
    }

    @Test
    void organizerCannotReadOrAttachAnotherOrganizersTeam() throws Exception {
        User owner = user(Role.ORGANIZER);
        User other = user(Role.ORGANIZER);
        User admin = user(Role.ADMIN);
        String team = id(post(owner, "/api/v1/teams", "{\"name\":\"Ceremony-" + UUID.randomUUID() + "\"}")
                .andExpect(status().isCreated()));
        get(other, "/api/v1/teams/" + team).andExpect(status().isNotFound());
        post(other, "/api/v1/plans", "{\"title\":\"Wedding\",\"teamId\":\"%s\"}".formatted(team))
                .andExpect(status().isNotFound());
        get(owner, "/api/v1/teams/" + team).andExpect(status().isOk());
        get(admin, "/api/v1/teams/" + team).andExpect(status().isOk());
    }

    @Test
    void teamLeadCanEditOnlyWhileExplicitlyDelegated() throws Exception {
        User owner = user(Role.ORGANIZER);
        User lead = user(Role.ORGANIZER);
        UUID team = team(lead);
        jdbc.update("UPDATE team_membership SET team_role = 'LEAD' WHERE team_id = ? AND user_id = ?",
                team, lead.getId());
        String path = "/api/v1/plans/" + plan(owner, team);
        String grant = "{\"userId\":\"%s\",\"planRole\":\"EDITOR\"}".formatted(lead.getId());
        String task = id(post(owner, path + "/tasks",
                "{\"title\":\"Venue check\",\"assigneeId\":\"%s\"}".formatted(lead.getId()))
                .andExpect(status().isCreated()));

        get(lead, path).andExpect(status().isOk()).andExpect(jsonPath("$.canEdit").value(false));
        patch(lead, path, "{\"title\":\"Before delegation\"}").andExpect(status().isForbidden());
        mvc.perform(put(path + "/members").header("Authorization", bearer(lead))
                .contentType("application/json").content(grant)).andExpect(status().isForbidden());

        mvc.perform(put(path + "/members").header("Authorization", bearer(owner))
                .contentType("application/json").content(grant)).andExpect(status().isOk());
        get(lead, path).andExpect(status().isOk()).andExpect(jsonPath("$.myPlanRole").value("EDITOR"))
                .andExpect(jsonPath("$.canManage").value(false));
        patch(lead, path, "{\"title\":\"During delegation\"}").andExpect(status().isOk());

        mvc.perform(delete(path + "/members/" + lead.getId()).header("Authorization", bearer(owner)))
                .andExpect(status().isOk());
        get(lead, path).andExpect(status().isOk()).andExpect(jsonPath("$.canEdit").value(false));
        patch(lead, path, "{\"title\":\"After revocation\"}").andExpect(status().isForbidden());
        patch(lead, "/api/v1/tasks/" + task, "{\"status\":\"IN_PROGRESS\"}").andExpect(status().isOk());
    }

    @Test
    void teamLeadsManageOnlyTheirTeamsWorkOnTheSamePlan() throws Exception {
        User owner = user(Role.ORGANIZER);
        User venueLead = user(Role.ORGANIZER);
        User cateringLead = user(Role.ORGANIZER);
        UUID venue = team(venueLead);
        UUID catering = team(cateringLead);
        jdbc.update("UPDATE team SET created_by = ? WHERE id IN (?, ?)", owner.getId(), venue, catering);
        jdbc.update("UPDATE team_membership SET team_role = 'LEAD' WHERE team_id IN (?, ?)", venue, catering);
        String path = "/api/v1/plans/" + plan(owner, venue);

        mvc.perform(put(path + "/teams/" + catering).header("Authorization", bearer(venueLead)))
                .andExpect(status().isForbidden());
        mvc.perform(put(path + "/teams/" + catering).header("Authorization", bearer(owner)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(2));
        get(cateringLead, path + "/teams").andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
        get(owner, path + "/editor-candidates").andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(2));

        String venueTask = id(post(venueLead, path + "/tasks", "{\"title\":\"Venue check\"}")
                .andExpect(status().isCreated()));
        String cateringTask = id(post(cateringLead, path + "/tasks",
                "{\"title\":\"Catering check\",\"teamId\":\"%s\"}".formatted(catering))
                .andExpect(status().isCreated()));
        get(owner, path + "/tasks").andExpect(status().isOk()).andExpect(jsonPath("$.totalItems").value(2));
        get(venueLead, path + "/tasks").andExpect(status().isOk()).andExpect(jsonPath("$.totalItems").value(1));
        patch(venueLead, "/api/v1/tasks/" + venueTask, "{\"title\":\"Venue lights\"}").andExpect(status().isOk());
        patch(venueLead, "/api/v1/tasks/" + cateringTask, "{\"title\":\"Out of scope\"}")
                .andExpect(status().isNotFound());
        String incident = id(post(cateringLead, path + "/incidents",
                "{\"title\":\"Kitchen outage\",\"description\":\"No power\",\"teamId\":\"%s\"}".formatted(catering))
                .andExpect(status().isCreated()));
        String incidentPath = "/api/v1/incidents/" + incident;
        get(venueLead, incidentPath).andExpect(status().isNotFound());
        get(venueLead, incidentPath + "/history").andExpect(status().isNotFound());
        get(owner, incidentPath).andExpect(status().isOk())
                .andExpect(jsonPath("$.assigneeId").value(cateringLead.getId().toString()));
        get(venueLead, path + "/audit").andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("viewers cannot create plans; strangers get 404 for a plan they cannot read")
    void permissions() throws Exception {
        User organizer = user(Role.ORGANIZER);
        User viewer = user(Role.VIEWER);
        User stranger = user(Role.TEAM_MEMBER);
        String planId = id(post(organizer, "/api/v1/plans", "{\"title\":\"Private\"}").andExpect(status().isCreated()));

        post(viewer, "/api/v1/plans", "{\"title\":\"nope\"}").andExpect(status().isForbidden());
        get(stranger, "/api/v1/plans/" + planId).andExpect(status().isNotFound());
        get(stranger, "/api/v1/plans/" + planId + "/tasks").andExpect(status().isNotFound());
        post(stranger, "/api/v1/plans/" + planId + "/tasks", "{\"title\":\"x\"}").andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("an assignee may change only the status of their task; illegal transitions are 409")
    void taskPermissionsAndStateMachine() throws Exception {
        User organizer = user(Role.ORGANIZER);
        User member = user(Role.TEAM_MEMBER);
        UUID plan = plan(organizer, team(member));
        String taskId = id(post(organizer, "/api/v1/plans/" + plan + "/tasks",
                "{\"title\":\"Lights\",\"assigneeId\":\"%s\"}".formatted(member.getId())).andExpect(status().isCreated()));

        patch(member, "/api/v1/tasks/" + taskId, "{\"title\":\"renamed\"}").andExpect(status().isForbidden());
        patch(member, "/api/v1/tasks/" + taskId, "{\"status\":\"DONE\"}")            // TODO -> DONE is not allowed
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("INVALID_TRANSITION"));
        patch(member, "/api/v1/tasks/" + taskId, "{\"status\":\"IN_PROGRESS\"}").andExpect(status().isOk());
        patch(member, "/api/v1/tasks/" + taskId, "{\"status\":\"DONE\"}").andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DONE"));
    }

    @Test
    @DisplayName("tasks cannot be assigned to ineligible users; events must have end after start")
    void validation() throws Exception {
        User organizer = user(Role.ORGANIZER);
        User outsider = user(Role.TEAM_MEMBER);
        UUID plan = plan(organizer, team());

        post(organizer, "/api/v1/plans/" + plan + "/tasks",
                "{\"title\":\"x\",\"assigneeId\":\"%s\"}".formatted(outsider.getId()))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INELIGIBLE_ASSIGNEE"));
        post(organizer, "/api/v1/plans/" + plan + "/events",
                "{\"title\":\"bad\",\"startAt\":\"2030-06-01T12:00:00Z\",\"endAt\":\"2030-06-01T10:00:00Z\"}")
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_TIMES"));
        post(organizer, "/api/v1/plans/" + plan + "/events",
                "{\"title\":\"bad link\",\"startAt\":\"2030-06-01T10:00:00Z\","
                        + "\"endAt\":\"2030-06-01T11:00:00Z\",\"meetingLink\":\"javascript:alert(1)\"}")
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_MEETING_LINK"));
    }

    @Test
    @DisplayName("events invite existing plan readers and allow invitees to RSVP")
    void eventInvitationsAndRsvp() throws Exception {
        User organizer = user(Role.ORGANIZER);
        User invitee = user(Role.TEAM_MEMBER);
        User outsider = user(Role.TEAM_MEMBER);
        UUID plan = plan(organizer, team());
        UUID secondTeam = team(invitee);
        jdbc.update("UPDATE team SET created_by = ? WHERE id = ?", organizer.getId(), secondTeam);
        mvc.perform(put("/api/v1/plans/" + plan + "/teams/" + secondTeam)
                .header("Authorization", bearer(organizer))).andExpect(status().isOk());
        get(organizer, "/api/v1/plans/" + plan + "/event-invitees")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.userId == '%s')]".formatted(invitee.getId())).isNotEmpty());
        String path = "/api/v1/plans/" + plan + "/events";
        post(organizer, path, """
                {"title":"Private invite","startAt":"2030-06-01T10:00:00Z",
                 "endAt":"2030-06-01T11:00:00Z","attendeeIds":["%s"]}
                """.formatted(outsider.getId()))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVITEE_NOT_AVAILABLE"));
        String eventId = id(post(organizer, path, """
                {"title":"Planning meeting","startAt":"2030-06-01T10:00:00Z",
                 "endAt":"2030-06-01T11:00:00Z","location":"Room 2",
                 "meetingLink":"https://meet.example.test/plan",
                 "attendeeIds":["%s"]}
                """.formatted(invitee.getId()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.meetingLink").value("https://meet.example.test/plan"))
                .andExpect(jsonPath("$.attendees[0].rsvpStatus").value("PENDING")));
        get(invitee, "/api/v1/notifications").andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].eventId").value(eventId));

        mvc.perform(put(path + "/" + eventId).header("Authorization", bearer(organizer))
                        .contentType("application/json")
                        .content("""
                                {"title":"Updated meeting","startAt":"2030-06-01T10:00:00Z",
                                 "endAt":"2030-06-01T11:00:00Z"}
                                """))
                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.meetingLink").value("https://meet.example.test/plan"))
                .andExpect(jsonPath("$.attendees[0].userId").value(invitee.getId().toString()));

        post(invitee, path + "/" + eventId + "/rsvp", "{\"status\":\"ACCEPTED\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.attendees[0].rsvpStatus").value("ACCEPTED"));
        post(outsider, path + "/" + eventId + "/rsvp", "{\"status\":\"ACCEPTED\"}")
                .andExpect(status().isNotFound());

        assertThat(jdbc.queryForObject("""
                SELECT count(*) FROM notification
                WHERE recipient_id = ? AND event_id = ? AND type = 'EVENT_INVITATION'
                """, Integer.class, invitee.getId(), UUID.fromString(eventId))).isEqualTo(1);
        assertThat(jdbc.queryForObject("""
                SELECT count(*) FROM notification
                WHERE recipient_id = ? AND event_id = ? AND type = 'EVENT_RSVP'
                """, Integer.class, organizer.getId(), UUID.fromString(eventId))).isEqualTo(1);
    }

    @Test
    @DisplayName("a plan with unresolved incidents cannot be archived; once resolved it can")
    void archiveGuard() throws Exception {
        User organizer = user(Role.ORGANIZER);
        User responder = user(Role.TEAM_MEMBER);
        UUID plan = plan(organizer, team(responder));
        String incident = id(post(organizer, "/api/v1/plans/" + plan + "/incidents", reportJson("Open one"))
                .andExpect(status().isCreated()));

        post(organizer, "/api/v1/plans/" + plan + "/status", "{\"status\":\"ARCHIVED\"}")
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("OPEN_INCIDENTS"));

        post(responder, "/api/v1/incidents/" + incident + "/acknowledge", "{}").andExpect(status().isOk());
        post(responder, "/api/v1/incidents/" + incident + "/resolve", "{}").andExpect(status().isOk());
        post(organizer, "/api/v1/plans/" + plan + "/status", "{\"status\":\"ARCHIVED\"}").andExpect(status().isOk());
        post(organizer, "/api/v1/plans/" + plan + "/tasks", "{\"title\":\"late\"}")
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("PLAN_ARCHIVED"));
    }
}
