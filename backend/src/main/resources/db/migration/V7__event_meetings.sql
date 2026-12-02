ALTER TABLE plan_event
    ADD COLUMN meeting_link VARCHAR(2048);

CREATE TABLE plan_event_attendee (
    event_id       UUID        NOT NULL,
    plan_id        UUID        NOT NULL,
    user_id        UUID        NOT NULL REFERENCES app_user (id),
    rsvp_status    VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    responded_at   TIMESTAMPTZ,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (event_id, user_id),
    CONSTRAINT fk_event_attendee_event FOREIGN KEY (event_id, plan_id)
        REFERENCES plan_event (id, plan_id) ON DELETE CASCADE,
    CONSTRAINT ck_event_attendee_rsvp CHECK (
        (rsvp_status = 'PENDING' AND responded_at IS NULL)
        OR (rsvp_status IN ('ACCEPTED', 'DECLINED') AND responded_at IS NOT NULL)
    )
);

CREATE INDEX ix_event_attendee_user ON plan_event_attendee (user_id, event_id);

ALTER TABLE notification
    ADD COLUMN event_id UUID REFERENCES plan_event (id) ON DELETE SET NULL,
    ADD COLUMN plan_id UUID REFERENCES plan (id) ON DELETE SET NULL;

CREATE INDEX ix_notification_event ON notification (event_id) WHERE event_id IS NOT NULL;
