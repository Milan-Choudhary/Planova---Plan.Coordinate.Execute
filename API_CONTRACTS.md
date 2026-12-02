# API CONTRACTS (Phases 2–6)

Base path `/api/v1`. JSON. Auth: `Authorization: Bearer <token>` unless noted.
This contract includes multi-team plans, event meetings and RSVP, and workflow editing. Email delivery is configured by deployment. AI severity suggestions are a future enhancement.
Backend DTOs: `identity/IdentityDtos.java`, `planning/PlanningDtos.java`, `incident/IncidentDtos.java` · Frontend types: `frontend/src/api/types.ts`. Change both together.

## Error shape (every failure)
```json
{ "timestamp": "...", "status": 400, "code": "VALIDATION_FAILED", "message": "Request validation failed",
  "path": "/api/v1/admin/users", "correlationId": "…",
  "fieldErrors": [ { "field": "email", "message": "must be a well-formed email address" } ] }
```
Clients switch on `code`. The `X-Correlation-Id` response header equals `correlationId`.

| HTTP | code | meaning |
|---|---|---|
| 400 | VALIDATION_FAILED / MALFORMED_REQUEST / INVALID_PARAMETER / EMPTY_UPDATE / PASSWORD_TOO_LONG / INVALID_MEETING_LINK / INVALID_RSVP / INVITEE_NOT_AVAILABLE | bad input |
| 401 | AUTHENTICATION_REQUIRED | missing/invalid/expired token, or user disabled |
| 401 | INVALID_CREDENTIALS | login failed (same message for every cause) |
| 403 | FORBIDDEN | authenticated but role not allowed |
| 404 | NOT_FOUND / USER_NOT_FOUND / PLAN_NOT_FOUND / INCIDENT_NOT_FOUND / TASK_NOT_FOUND / EVENT_NOT_FOUND / EVENT_INVITATION_NOT_FOUND / TEAM_NOT_FOUND | unreadable resources are 404, not 403 |
| 409 | EMAIL_TAKEN / CANNOT_MODIFY_SELF / LAST_ADMIN / STALE_VERSION / CONFLICT / INVALID_TRANSITION / NOT_CURRENT_ASSIGNEE / NO_NEXT_RESPONDER / ALREADY_ASSIGNED / PLAN_ARCHIVED / OPEN_INCIDENTS / EVENT_IN_USE / ORDER_TAKEN / TEAM_NAME_TAKEN / OWNER_FIXED | state conflict |
| 500 | INTERNAL_ERROR | quote correlationId |

## Endpoints
| Method & path | Role | Request | Success |
|---|---|---|---|
| `POST /auth/login` (public) | – | `{email, password}` | 200 `{accessToken, tokenType:"Bearer", expiresInSeconds, user}` |
| `POST /auth/register` (public) | – | `{name, email, password, role?}`. Choose `ORGANIZER` or `TEAM_MEMBER`. Omitting the role gives `VIEWER`. | 201 `User`. Sign in to obtain a JWT. |
| `GET /auth/me` | any | – | 200 `User` |
| `GET /admin/users?page=0&size=20` | ADMIN | size clamped 1–100 | 200 `{items, page, size, totalItems, totalPages}` |
| `POST /admin/users` | ADMIN | `{email, name, role, password(12–72)}` | 201 + `Location`, `User` |
| `PATCH /admin/users/{id}` | ADMIN | `{role?, status?}` (≥1) | 200 `User` |

`User = {id, email, name, role: ADMIN|ORGANIZER|TEAM_MEMBER|VIEWER, status: ACTIVE|DISABLED}`

Other: `GET /actuator/health` (public), Swagger UI `/swagger-ui.html`.

## Teams
| Method & path | Who | Notes |
|---|---|---|
| `GET /teams` | any | admins/organizers see all, others their own |
| `GET /teams/{id}` | any (members, organizers, admin) | members ordered by `escalationOrder` |
| `POST /teams` | ADMIN | `{name, description?}` → 201 |
| `POST /teams/{id}/members` | ADMIN | upsert `{userId, teamRole: LEAD|RESPONDER|MEMBER, available?, escalationOrder?}` |
| `DELETE /teams/{id}/members/{userId}` | ADMIN | |
| `PATCH /teams/{id}/members/{userId}/availability` | ADMIN or that member | `{available}` |

## Plans, members, events
| Method & path | Who | Notes |
|---|---|---|
| `POST /plans` | ADMIN, ORGANIZER | `{title, description?, teamId?, startDate?, endDate?, visibility?}` → 201; creator becomes OWNER |
| `GET /plans?status&q&page&size` | any | only plans the caller can read |
| `GET /plans/{id}` | readers | includes `myPlanRole, canEdit, canManage`, counts |
| `GET /plans/{id}/teams` | readers | team-only members see their own attached teams; returns `id, name, canManageWork` |
| `PUT /plans/{id}/teams/{teamId}` | owner/admin | attach a managed team without changing the default |
| `GET /plans/{id}/workers?teamId` | plan editors and leads for the selected team | eligible assignees for the selected team; omit for the default |
| `GET /plans/{id}/editor-candidates` | owner/admin | eligible organizers from explicit plan membership or any attached team |
| `PATCH /plans/{id}` | editors | partial; team change only by owner; optional `expectedVersion` |
| `POST /plans/{id}/status` | owner/admin | `{status: DRAFT|ACTIVE|ARCHIVED}`; archive blocked while incidents unresolved |
| `GET /plans/{id}/members`, `PUT …/members`, `DELETE …/members/{userId}` | readers / owner | `PUT {userId, planRole: EDITOR|VIEWER}` |
| `GET/POST /plans/{id}/events`, `PUT/DELETE /plans/{id}/events/{eventId}` | readers / editors | `endAt` must be after `startAt`; delete refused while referenced |
| `GET /plans/{id}/event-invitees` | editors | Active users who already can read the plan |
| `POST /plans/{id}/events/{eventId}/rsvp` | invited reader | `{status: ACCEPTED|DECLINED}`; only the invitee can respond |

Event create/update accepts the existing `{title, description?, startAt, endAt, location?, category?}` fields plus optional `meetingLink?` (absolute HTTP(S) URL) and `attendeeIds?` (up to 100 active plan readers). Existing requests remain valid. On update, omitting `attendeeIds` preserves the attendee list; supplying it synchronizes invitations. Omitting `meetingLink` preserves the existing link; send `clearMeetingLink: true` to remove it. Events return `meetingLink?` and `attendees[]` with `rsvpStatus: PENDING|ACCEPTED|DECLINED` and `respondedAt?`. New invitations and RSVP changes generate in-app notifications; no email or external calendar sync is performed.

## Tasks
| Method & path | Who | Notes |
|---|---|---|
| `POST /plans/{id}/tasks` | editors and owning team leads | `{title, description?, eventId?, assigneeId?, priority?, deadline?, teamId?}`; omitted team uses the plan default |
| `GET /plans/{id}/tasks?status&assigneeId` | readers | |
| `GET /tasks/mine?openOnly=true` | any | |
| `GET /tasks/{id}` | readers | |
| `PATCH /tasks/{id}` | editors (all fields) / assignee (`status` only) | transitions per STATE_MACHINES.md; `expectedVersion` optional |

## Incidents
| Method & path | Who | Notes |
|---|---|---|
| `POST /plans/{id}/incidents` | non-viewer plan readers with access to the selected team | optional `teamId` defaults to the plan default. Header `Idempotency-Key` (≤100 chars, optional). **201** new, **200** replay |
| `POST /incidents/{id}/escalate` | current assignee after acknowledgement or start | `{note, expectedVersion?}`; requires a nonblank reason and assigns the next responder or eligible plan owner |
| `GET /incidents?planId&status&assignedToMe&unresolvedOnly&page&size` | any | visible plans only |
| `GET /incidents/{id}` | readers | includes `allowedActions`, `ackOverdue`, `escalationLevel`, `version` |
| `GET /incidents/{id}/history` | readers | `{assignments[], audit[]}` |
| `POST /incidents/{id}/assign` | admin / plan editor | `{assigneeId, note?}` |
| `POST /incidents/{id}/acknowledge \| reject \| start \| resolve \| close \| reopen` | see STATE_MACHINES.md | optional body `{expectedVersion?, note?}` |

`allowedActions ⊆ {ACKNOWLEDGE, REJECT, START, RESOLVE, ASSIGN, CLOSE, REOPEN}`.

## Notifications, dashboard, audit, admin
| Method & path | Who | Notes |
|---|---|---|
| `GET /notifications?unreadOnly&page&size`, `GET /notifications/unread-count`, `POST /notifications/{id}/read`, `POST /notifications/read-all` | owner of the inbox | always scoped to the caller |
| `GET /dashboard` | any | `{plans, openIncidents, myAssignedIncidents, overdueAcknowledgements, myOpenTasks, myOverdueTasks, upcomingEvents, unreadNotifications}` |
| `GET /plans/{id}/audit?action&page&size` | explicit plan members and admins | newest first; team-only members can see history per incident they can read |
| `GET /admin/audit?action&page&size` | ADMIN | everything |
| `GET /admin/workflow` | ADMIN | active definition with `definitionId, definitionJson, version` |
| `PUT /admin/workflow` | ADMIN | `{expectedVersion, config: {ackTimeoutMinutes, maxEscalationLevel, notifyReporter?}}`; publish a new version for future runs |
