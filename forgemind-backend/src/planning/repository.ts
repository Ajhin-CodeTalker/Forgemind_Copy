import type { PoolClient } from 'pg';
import { validateState, type ProjectPlanState } from './engine';
import {assertProjectNotDeleted} from './projectDeletion';

export class PlanningError extends Error {
  constructor(public status: number, public code: string) { super(code); }
}
export type DbClient = Pick<PoolClient, 'query'>;
export type Transaction = <T>(fn: (client: DbClient) => Promise<T>) => Promise<T>;
export type Kind = 'create' | 'spend' | 'plan_edit' | 'rebalance_accept' | 'raise_total' | 'accept_overspend' | 'undo';
export interface Entry { plan_id: string; version: number; kind: Kind; before_state: ProjectPlanState | null; after_state: ProjectPlanState; reason: string; actor_user_id: string; created_at: Date }
export interface Plan { id: string; owner_user_id: string; project_id: string | null; currency: string; created_at: Date; updated_at: Date }
export interface Loaded { plan: Plan; state: ProjectPlanState; version: number; history: Entry[] }
export function expectedVersion(value: unknown): number {
  if (!Number.isSafeInteger(value) || (value as number) < 1) throw new PlanningError(400, 'invalid_expected_version');
  return value as number;
}
function readEntry(row: Entry): Entry {
  const version = Number(row.version); expectedVersion(version);
  validateState(row.after_state);
  if (row.before_state) validateState(row.before_state);
  if (row.after_state.ledger_version !== version) throw new Error('Invalid persisted ledger version');
  return { ...row, version };
}
export function createPlanningRepository(transaction: Transaction) {
  async function findLocal(client: DbClient, owner: string, localId: string): Promise<Loaded | null> {
    const result = await client.query(`SELECT p.id FROM planning_plans p JOIN planning_ledger l ON l.plan_id=p.id AND l.version=1
      WHERE p.owner_user_id=$1 AND to_jsonb(p)->>'deleted_at' IS NULL AND l.after_state->'resources'->>'local_project_id'=$2 ORDER BY p.created_at LIMIT 2`, [owner, localId]);
    if (result.rows.length > 1) throw new PlanningError(409, 'ambiguous_local_plan_link');
    return result.rows.length ? load(client, owner, result.rows[0].id) : null;
  }
  async function load(client: DbClient, owner: string, id: string): Promise<Loaded> {
    // Always lock the owner-filtered parent first. Reads and writes see one consistent history.
    const plans = await client.query('SELECT id,owner_user_id,project_id,currency,created_at,updated_at FROM planning_plans p WHERE id=$1 AND owner_user_id=$2 AND to_jsonb(p)->>\'deleted_at\' IS NULL FOR UPDATE', [id, owner]);
    if (!plans.rows.length) throw new PlanningError(404, 'plan_not_found');
    const rows = await client.query('SELECT * FROM planning_ledger WHERE plan_id=$1 ORDER BY version', [id]);
    const history = rows.rows.map(readEntry);
    if (!history.length) throw new Error('Missing plan ledger');
    const latest = history[history.length - 1];
    if (latest.after_state.currency !== plans.rows[0].currency) throw new Error('Invalid persisted currency');
    return { plan: plans.rows[0], state: structuredClone(latest.after_state), version: latest.version, history };
  }
  async function insert(client: DbClient, owner: string, id: string, kind: Kind, before: ProjectPlanState | null, after: ProjectPlanState, reason: string) {
    validateState(after);
    await client.query(`INSERT INTO planning_ledger (plan_id,version,kind,before_state,after_state,reason,actor_user_id)
      VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6,$7)`, [id, after.ledger_version, kind, before ? JSON.stringify(before) : null, JSON.stringify(after), reason, owner]);
    await client.query('UPDATE planning_plans SET updated_at=NOW(), budget_total=$2, contingency=$3 WHERE id=$1', [id, after.budget_total, after.contingency]);
  }
  return {
    async create(owner: string, state: ProjectPlanState, projectId: string | null, reason: string): Promise<Loaded> {
      validateState(state);
      return transaction(async client => {
        if (state.resources.local_project_id) {
          // Serialize creation for this owner/local correlation without adding tables.
          await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [`context:${owner}:${state.resources.local_project_id}`]);
          await assertProjectNotDeleted(client,owner,state.resources.local_project_id);
          const existing = await findLocal(client, owner, state.resources.local_project_id);
          if (existing) {
            if (projectId && existing.plan.project_id !== projectId) throw new PlanningError(409, 'project_link_conflict');
            return existing;
          }
        }
        if (projectId) {
          const project = await client.query('SELECT project_id FROM projects p WHERE project_id=$1 AND user_id=$2 AND to_jsonb(p)->>\'deleted_at\' IS NULL FOR SHARE', [projectId, owner]);
          if (!project.rows.length) throw new PlanningError(404, 'project_not_found');
        }
        const result = await client.query('INSERT INTO planning_plans (owner_user_id,project_id,currency,budget_total,contingency) VALUES ($1,$2,$3,$4,$5) RETURNING id', [owner, projectId, state.currency, state.budget_total, state.contingency]);
        const id = result.rows[0].id;
        const after = structuredClone(state); after.ledger_version = 1;
        await insert(client, owner, id, 'create', null, after, reason);
        return load(client, owner, id);
      });
    },
    get: (owner: string, id: string) => transaction(client => load(client, owner, id)),
    findLocal: (owner: string, localId: string) => transaction(client => findLocal(client, owner, localId)),
    async append(owner: string, id: string, expected: number, kind: Exclude<Kind, 'create' | 'undo'>, reason: string, compute: (state: ProjectPlanState) => ProjectPlanState): Promise<Loaded> {
      expectedVersion(expected);
      return transaction(async client => {
        const current = await load(client, owner, id);
        if (expected !== current.version) throw new PlanningError(409, 'version_conflict');
        const after = compute(structuredClone(current.state));
        after.ledger_version = expectedVersion(current.version + 1);
        if (after.currency !== current.state.currency) throw new PlanningError(400, 'currency_change_forbidden');
        await insert(client, owner, id, kind, current.state, after, reason);
        return load(client, owner, id);
      });
    },
    async undo(owner: string, id: string, expected: number, target: number, reason: string): Promise<Loaded> {
      expectedVersion(expected); expectedVersion(target);
      return transaction(async client => {
        const current = await load(client, owner, id);
        if (expected !== current.version) throw new PlanningError(409, 'version_conflict');
        const entry = current.history.find(row => row.version === target);
        if (!entry) throw new PlanningError(400, 'unknown_undo_version');
        if (entry.kind === 'create' || !entry.before_state) throw new PlanningError(400, 'cannot_undo_create');
        const after = structuredClone(entry.before_state);
        // Restore business state exactly; the ledger version always advances, including on undo.
        after.ledger_version = expectedVersion(current.version + 1);
        await insert(client, owner, id, 'undo', current.state, after, reason);
        return load(client, owner, id);
      });
    },
    async remove(owner: string, id: string, expected: number, confirm: boolean): Promise<void> {
      expectedVersion(expected);
      if (confirm !== true) throw new PlanningError(400, 'confirmation_required');
      return transaction(async client => {
        const current = await load(client, owner, id);
        if (expected !== current.version) throw new PlanningError(409, 'version_conflict');
        await client.query('DELETE FROM planning_plans WHERE id=$1 AND owner_user_id=$2', [id, owner]);
      });
    },
  };
}
export type PlanningRepository = ReturnType<typeof createPlanningRepository>;
