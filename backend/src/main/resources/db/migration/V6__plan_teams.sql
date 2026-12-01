CREATE TABLE plan_team (
    plan_id UUID NOT NULL REFERENCES plan(id) ON DELETE CASCADE,
    team_id UUID NOT NULL REFERENCES team(id),
    PRIMARY KEY (plan_id, team_id)
);
CREATE INDEX ix_plan_team_by_team ON plan_team (team_id, plan_id);

INSERT INTO plan_team (plan_id, team_id)
SELECT id, team_id FROM plan WHERE team_id IS NOT NULL;

CREATE FUNCTION attach_default_plan_team() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.team_id IS NOT NULL THEN
        INSERT INTO plan_team (plan_id, team_id) VALUES (NEW.id, NEW.team_id) ON CONFLICT DO NOTHING;
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER trg_plan_default_team AFTER INSERT OR UPDATE OF team_id ON plan
FOR EACH ROW EXECUTE FUNCTION attach_default_plan_team();

ALTER TABLE task ADD COLUMN team_id UUID,
    ADD FOREIGN KEY (plan_id, team_id) REFERENCES plan_team(plan_id, team_id);
ALTER TABLE incident ADD COLUMN team_id UUID,
    ADD FOREIGN KEY (plan_id, team_id) REFERENCES plan_team(plan_id, team_id);

UPDATE task t SET team_id = p.team_id FROM plan p WHERE p.id = t.plan_id AND p.team_id IS NOT NULL;
UPDATE incident i SET team_id = p.team_id FROM plan p WHERE p.id = i.plan_id AND p.team_id IS NOT NULL;
