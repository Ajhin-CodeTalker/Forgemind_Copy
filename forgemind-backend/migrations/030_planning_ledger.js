exports.shorthands = undefined;
exports.up = pgm => pgm.sql(`
  CREATE TABLE planning_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    project_id UUID NULL REFERENCES projects(project_id) ON DELETE SET NULL,
    currency VARCHAR(3) NOT NULL,
    budget_total BIGINT NOT NULL CHECK (budget_total >= 0),
    contingency BIGINT NOT NULL CHECK (contingency >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  CREATE INDEX planning_plans_owner_idx ON planning_plans(owner_user_id);
  CREATE TABLE planning_ledger (
    plan_id UUID NOT NULL REFERENCES planning_plans(id) ON DELETE CASCADE,
    version BIGINT NOT NULL CHECK (version > 0),
    kind TEXT NOT NULL CHECK (kind IN ('create','spend','plan_edit','rebalance_accept','raise_total','accept_overspend','undo')),
    before_state JSONB NULL,
    after_state JSONB NOT NULL,
    reason TEXT NOT NULL,
    actor_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (plan_id, version),
    CHECK ((kind = 'create' AND version = 1 AND before_state IS NULL) OR
           (kind <> 'create' AND version > 1 AND before_state IS NOT NULL))
  );
`);
exports.down = pgm => pgm.sql(`
  DROP TABLE IF EXISTS planning_ledger;
  DROP TABLE IF EXISTS planning_plans;
`);
