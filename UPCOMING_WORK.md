# Upcoming Work

This document tracks the next implementation steps for Planova. It separates
features already present from work that is still needed; items below are
proposed work, not claims about the current implementation.

## Current baseline

- Plans, plan events with start/end times, tasks, team membership, and plan
  membership are implemented.
- Events support location, optional HTTP(S) meeting links, invitations to active
  users who already can read the plan, and PENDING/ACCEPTED/DECLINED RSVPs.
- Invitees can respond in the plan event view; invitations and RSVP updates use
  the existing in-app notification channel.
- Tasks can be assigned to eligible users. Incidents are automatically assigned
  to eligible responders and can escalate through the configured team chain.
- Incident reports support a title, description, severity, and optional event.
- The notification feature currently delivers in-app notifications.
- There is no persistent reminder workflow, team chat, calendar integration, or
  dedicated security-vulnerability report workflow.

See [PROGRESS.md](./PROGRESS.md), [REQUIREMENTS.md](./docs/REQUIREMENTS.md),
and [API_CONTRACTS.md](./API_CONTRACTS.md) for the current source snapshot.

## Proposed implementation order

### 1. Close the known authorization gap

- Change plan edit authorization so team-lead status does not implicitly grant
  the plan role `EDITOR`, unless that is an intentional, documented policy.
- Add a regression test proving an organizer who is only a team lead cannot edit
  a plan without explicit plan ownership or editor membership.
- Reconcile the backend test status in `docs/TEST_PLAN.md` with the latest
  verification results in `PROGRESS.md`.

**Done when:** authorization behavior matches the role policy in
`docs/REQUIREMENTS.md`, and the focused backend tests pass.

### 2. Add meeting details and RSVP (implemented)

- Existing event requests remain valid; attendee IDs are optional, and omitted
  attendee IDs on update preserve the current invitation list.
- Invitees must already have plan read access; invitations do not grant plan
  access. Only the invitee can change their RSVP.
- External calendar synchronization remains deferred until a provider and sync
  rules are selected.

**Done:** organizers can create and update meeting details and authorized
participants can view invitations and RSVP.

### 3. Add persistent reminders

- Define reminder types, recipients, due times, and whether reminders repeat.
- Store reminder state and delivery attempts in PostgreSQL.
- Add a scheduler that delivers due reminders through the existing in-app
  notification system, with deduplication and bounded retries.
- Consider email as a later delivery channel rather than reporting email as
  sent before it is implemented.

**Done when:** reminders survive backend restarts, are delivered to the
intended recipients, and retries do not create duplicate notifications.

### 4. Formalize role-aware work assignment

- Specify which global roles, plan roles, and team roles may create, assign, and
  update each type of work.
- Keep task assignment eligibility and incident responder selection explicit;
  validate eligibility on the server, not only in the UI.
- Explain assignment outcomes and allow authorized users to reassign work.

**Done when:** positive and negative permission tests cover organizers,
editors, team members, responders, and viewers for each assignment operation.

### 5. Add dedicated security-vulnerability reporting

- Define a private report workflow and authorized security responders before
  making vulnerability details visible to plan members.
- Add report fields such as affected component/version, impact, severity,
  reproduction details, and remediation notes.
- Define statuses and transitions for submission, triage, assignment,
  remediation, and closure.
- Add scoped notifications and an audit trail while limiting access to
  sensitive report details.

**Done when:** reports can be submitted and tracked end to end, and users
without explicit authorization cannot read their sensitive details.

### 6. Add scoped team communication

- Start with message threads attached to a plan, task, or security report
  instead of unrestricted global chat.
- Enforce membership and report-specific access rules for every read and write.
- Add message history and notification behavior; decide separately whether
  read receipts or attachments are needed.

**Done when:** authorized participants can communicate in context and
unauthorized users cannot access the thread.

### 7. Verify the complete workflows

- Add backend integration tests using PostgreSQL for permissions, reminders,
  assignment, vulnerability-report privacy, and communication access.
- Add frontend tests for the new forms, loading/error states, and allowed
  actions.
- Update API contracts, requirements, data model, state-machine documentation,
  and setup instructions with each implemented feature.
- Run the manual acceptance flow from `docs/TEST_PLAN.md` against the complete
  stack.

**Done when:** documented behavior, backend enforcement, frontend behavior, and
database constraints agree and the relevant test suites pass.
