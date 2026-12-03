# Planova AI — Smart Event & Operations Management Platform

Planova is a B.Tech CSE final-year project at GLA University. It helps organizers coordinate the work before an event and manage issues while the event is running. A single plan brings together teams, meetings, tasks, and incident reports so participants can see what needs attention and who is responsible.

## Features

| Feature | What it does |
| --- | --- |
| Multi-team plans | Organizers can create a plan with a default team and attach additional teams. Team leads manage their own team’s work, while an explicit Plan Editor grant allows editing across the plan. |
| Meetings and RSVP | Organizers can schedule events with start and end times, a location, and an optional meeting link. Invited participants who have plan access can accept or decline. |
| Tasks and reminders | Tasks can be assigned to eligible team members with a deadline. When scheduling is enabled, open tasks trigger a due-soon reminder and a separate overdue reminder. |
| Incident response | Participants can report incidents with a description, severity, and optional event. Planova assigns an eligible responder and supports acknowledgement, escalation, and resolution. |
| Notifications and audit history | Participants receive updates in the app, with optional email delivery through SMTP. Each incident has a timeline of assignments and actions. |

## Technology stack

| Layer | Technologies | Purpose |
| --- | --- | --- |
| Frontend | React, TypeScript, Vite | Provides the screens for plans, meetings, tasks, and incidents. |
| Backend | Java 21, Spring Boot, Maven | Provides the API, checks permissions, and runs assignment, escalation, and reminder workflows. |
| Database | PostgreSQL 16, Flyway | Stores application records and applies versioned database migrations. |
| Local development | Docker, Docker Compose | Runs PostgreSQL on its own or starts the full application stack. |
| Testing | Testcontainers, PostgreSQL integration tests, frontend tests | Verifies database-backed workflows and user interface behavior. |

## How the application works

The React frontend calls the Spring Boot API. The backend is a modular monolith, with planning, access control, incident response, notifications, and auditing organized into modules within one application. PostgreSQL stores the records and their history.

For example, if a microphone fails during an event, the organizer can submit an incident from the plan screen. The backend checks access, records the report, and assigns an eligible responder. The responder receives a notification and can acknowledge the issue. If another person needs to take over, the incident can move through the team’s escalation order. The incident timeline shows who handled it and what happened.

## Repository structure

```text
backend/
  pom.xml                              Maven build and dependencies
  src/main/java/com/planova/           API endpoints and backend feature modules
  src/main/resources/db/migration/     Versioned Flyway database migrations
  src/test/java/com/planova/           Backend unit and integration tests

frontend/
  src/api/                             API client and request/response types
  src/auth/                            Session handling and protected routes
  src/components/                      Shared interface components
  src/pages/                           Plan, task, incident, and admin screens
  src/test/                            Shared frontend test utilities

docs/                                  Requirements, architecture, data model, and test plan
scripts/                               Database migration and incident SQL checks
docker-compose.yml                     Local database and application containers
.env.example                           Template for local configuration
```

For a walkthrough that connects an actual frontend screen to its backend controller and service, see the [project structure guide](PROJECT_STRUCTURE.md).

## Run locally with Docker

Start Docker with Compose v2 available. Open PowerShell in the repository root, where `docker-compose.yml` is located.

1. On the first run, create your local configuration file.

   ```powershell
   Copy-Item .env.example .env
   ```

2. Open `.env` and replace the placeholders. Set `POSTGRES_PASSWORD`, a `JWT_SECRET` of at least 32 characters, and a `SEED_PASSWORD` of at least 12 characters. Keep `.env` local.

3. Build and start the application.

   ```powershell
   docker compose --profile app up -d --build
   ```

4. Open [Planova in your browser](http://localhost:3000).

For demo accounts, email configuration, or instructions to run the frontend and backend separately, see the [setup guide](SETUP.md).

## Project status

V6 introduced multi-team plans. V7 added meeting invitations and RSVP tracking. The roadmap lists configurable reminder schedules, scoped team communication, and external calendar integration as future work.

| Documentation | What you’ll find |
| --- | --- |
| [Progress](PROGRESS.md) | Implemented features and recorded verification results |
| [API contracts](API_CONTRACTS.md) | Requests and responses exchanged between the frontend and backend |
| [Design decisions](DECISIONS.md) | Reasons behind technical choices |
| [Data model](docs/DATA_MODEL.md) | Database entities and their relationships |
| [State machines](docs/STATE_MACHINES.md) | Workflow states and allowed transitions |
| [Test plan](docs/TEST_PLAN.md) | Scenarios for checking application behavior |
| [Upcoming work](UPCOMING_WORK.md) | Proposed improvements and remaining implementation work |