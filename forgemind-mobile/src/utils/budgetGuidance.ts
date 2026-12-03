export const MAX_CARDS = 2;
export interface SlotBudget { cap: number; spent: number; planned: number | null; status: string; bought: boolean; locked: boolean; accepted_overspend?: boolean; component_id?: string; label?: string; type?: string; estimate?: { min: number; max: number; source: string } | null }
export interface BudgetPlan { plan: { id: string; owner_user_id?: string; project_id?: string | null }; version: number; state: { expenses?: { id:string;slot_id:string;amount:number;label:string;deleted:boolean }[]; currency: string; budget_total: number; contingency?: number; slots: Record<string, SlotBudget> } }
export interface BudgetOption { kind: 'rebalance' | 'raise_total' | 'cheaper_material' | 'accept_overspend'; possible?: boolean; additional?: number; total?: number; reason?: string; impact?: { projected_total:number|null;remaining_after_actual:number|null;additional_funding:number|null;affected_components:string[];explanation:string } }
export interface BudgetProposal { version: number; proposal: { possible: boolean; options: BudgetOption[] } }
export interface BudgetFeasibility { version: number; analysis: { assessment: 'within' | 'stretch' | 'exceeds' | 'unknown'; estimated_total: { min: number; max: number | null; incomplete_components: string[] }; shortfall: number; risks: string[]; proposal_only: true } }
export interface BudgetReasoning { version: number; status: string; reasons: string[]; alternatives: string[] }
interface Storage { getItem(key: string): Promise<string | null>; setItem(key: string, value: string): Promise<void> }
type Request = (path: string, method?: string, body?: unknown) => Promise<any>;
export type BudgetAction = { path: string; body: Record<string, unknown>; title: string };
export function budgetError(error: unknown): string { return error instanceof Error ? error.message : 'Budget guidance could not be loaded. Please retry.'; }
export function validateBudgetPlan(value: any): BudgetPlan {
  const validMoney = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0;
  if (!value || !/^[0-9a-f-]{36}$/i.test(value.plan?.id ?? '') || !Number.isSafeInteger(value.version) || value.version < 1 || value.state?.currency !== 'PHP' || !validMoney(value.state.budget_total) || !value.state.slots || typeof value.state.slots !== 'object' || Array.isArray(value.state.slots) || !Object.keys(value.state.slots).length) throw new Error('The budget service returned an unreadable plan. Reload guidance.');
  for (const slot of Object.values(value.state.slots) as SlotBudget[]) {
    if (!slot || !validMoney(slot.cap) || !validMoney(slot.spent) || !(slot.planned === null || validMoney(slot.planned)) || !['ok', 'unknown', 'warning', 'over'].includes(slot.status)) throw new Error('The budget service returned unreadable part costs. Reload guidance.');
    if (slot.label !== undefined && (typeof slot.label !== 'string' || slot.label.length > 200) ||
        slot.estimate != null && (!validMoney(slot.estimate.min) || !validMoney(slot.estimate.max) || slot.estimate.max < slot.estimate.min || typeof slot.estimate.source !== 'string')) throw new Error('The budget service returned unreadable estimates. Reload guidance.');
  }
  if (!validMoney(Object.values(value.state.slots).reduce((sum: number, slot: any) => sum + slot.spent, 0))) throw new Error('Total spending exceeds the supported precision.');
  return value;
}
export class BudgetGuidance {
  private storage: Storage;
  private request: Request;
  private key: string;
  private project: string;
  current: BudgetPlan | null = null;
  pending: BudgetAction | null = null;
  busy = false;
  error = '';
  message = '';
  needsReload = false;
  constructor(storage: Storage, request: Request, account: string, project: string) {
    if (!account.trim() || !project) throw new Error('Sign in and select a project.');
    this.storage = storage; this.request = request;
    this.project = project;
    this.key = `@forgemind:budget:v1:${encodeURIComponent(account.trim().toLowerCase())}:${encodeURIComponent(project)}`;
  }
  async load() {
    this.error = '';
    try {
      const id = await this.storage.getItem(this.key);
      if (id !== null) {
        if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error('The saved plan link could not be read.');
        const next = validateBudgetPlan(await this.request(`/${id}`));
        this.current = next;
        this.needsReload = false;
      } else {
        const recovered = await this.request(`/linked/${encodeURIComponent(this.project)}`);
        if (recovered) {
          this.current = validateBudgetPlan(recovered);
          await this.saveLink();
        }
        this.needsReload = false;
      }
    } catch (error) { this.error = budgetError(error); }
  }
  propose(action: BudgetAction) { if (!this.busy && !this.needsReload) { this.pending = action; this.message = 'Change proposed. Review before confirming.'; } }
  cancel() { if (!this.busy) { this.pending = null; this.message = 'Change rejected. Saved budget unchanged.'; } }
  async confirm() {
    if (!this.pending || this.busy || this.needsReload) return;
    const action = this.pending;
    this.busy = true; this.error = '';
    try {
      if (action.path === 'local-link') { await this.saveLink(); this.pending = null; return; }
      const body = action.path === '/' ? { ...action.body, resources: { ...(action.body.resources as Record<string, unknown>), local_project_id: this.project } } : action.body;
      const next = validateBudgetPlan(await this.request(action.path, 'POST', body));
      // Preserve a successful creation in memory even if local storage fails: retry must not create twice.
      this.current = next;
      this.message = 'Change accepted and saved.';
      if (action.path === '/') {
        try { await this.storage.setItem(this.key, next.plan.id); }
        catch { this.error = 'Plan saved on the server, but its local link could not be saved. Keep this screen open and retry saving the link.'; }
      }
      this.pending = null;
    } catch (error) {
      this.error = budgetError(error); this.message = '';
      // Never replay a write after an uncertain network result. The same expected
      // version also prevents duplicates server-side. Creation needs recovery by ID.
      this.needsReload = true; this.pending = null;
      this.error += ' Reload guidance before another change.';
    }
    finally { this.busy = false; }
  }
  async saveLink() {
    if (!this.current) return;
    try { await this.storage.setItem(this.key, this.current.plan.id); this.error = ''; }
    catch { this.error = 'The local plan link could not be saved. Please retry.'; }
  }
  async proposal(): Promise<BudgetProposal | null> {
    if (!this.current) return null;
    try {
      const value = await this.request(`/${this.current.plan.id}/rebalance`);
      if (!value || !Number.isSafeInteger(value.version) || !Array.isArray(value.proposal?.options) || value.proposal.options.some((option: any) => !option || !['rebalance', 'raise_total', 'cheaper_material', 'accept_overspend'].includes(option.kind) || ['additional', 'total'].some(key => option[key] !== undefined && (!Number.isSafeInteger(option[key]) || option[key] < 0)) || (option.reason !== undefined && typeof option.reason !== 'string'))) throw new Error('The service returned unreadable budget options. Reload guidance.');
      for(const option of value.proposal.options) if(option.impact!==undefined) {
        const i=option.impact;
        if(!i||typeof i.explanation!=='string'||i.explanation.length>2000||!Array.isArray(i.affected_components)||i.affected_components.length>128||i.affected_components.some((id:unknown)=>typeof id!=='string'||id.length>200)||['projected_total','additional_funding'].some(key=>i[key]!==null&&(!Number.isSafeInteger(i[key])||i[key]<0))||i.remaining_after_actual!==null&&!Number.isSafeInteger(i.remaining_after_actual))throw new Error('The service returned unreadable financial impacts. Reload guidance.');
      }
      return value;
    }
    catch (error) { this.error = budgetError(error); return null; }
  }
  async feasibility(): Promise<BudgetFeasibility | null> {
    if (!this.current) return null;
    try {
      const value = await this.request(`/${this.current.plan.id}/feasibility`);
      const a = value?.analysis, range = a?.estimated_total;
      const cash = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0;
      if (value?.version !== this.current.version || !a || !['within', 'stretch', 'exceeds', 'unknown'].includes(a.assessment) || a.proposal_only !== true || !cash(range?.min) || !(range.max === null || cash(range.max) && range.max >= range.min) || !cash(a.shortfall) || !Array.isArray(range.incomplete_components) || range.incomplete_components.some((x: unknown) => typeof x !== 'string') || !Array.isArray(a.risks) || a.risks.length > 32 || a.risks.some((x: unknown) => typeof x !== 'string' || x.length > 1000)) throw new Error('Budget assessment changed or could not be read. Reload guidance.');
      return value;
    } catch (error) { this.error = budgetError(error); return null; }
  }
  async explain(consent: boolean): Promise<BudgetReasoning | null> {
    if (!consent || !this.current || this.busy || this.needsReload) return null;
    const version = this.current.version;
    try {
      const value = await this.request(`/${this.current.plan.id}/analyze`, 'POST', { expected_version: version, external_reasoning: true, external_consent: true });
      if (value?.version !== version || !value.reasoning || typeof value.reasoning.status !== 'string') throw new Error('AI explanation could not be read.');
      const r = value.reasoning;
      if (r.status !== 'available') return { version, status: r.status, reasons: [], alternatives: [] };
      for (const xs of [r.explanation?.reasons, r.explanation?.alternatives]) if (!Array.isArray(xs) || xs.length > 8 || xs.some((x: unknown) => typeof x !== 'string' || x.length > 600)) throw new Error('AI explanation could not be read.');
      return { version, status: 'available', reasons: r.explanation.reasons, alternatives: r.explanation.alternatives };
    } catch (error) { this.error = budgetError(error); return null; }
  }
  async history(): Promise<{ version: number; reason: string; created_at: string }[]> {
    if (!this.current) return [];
    try {
      const value = await this.request(`/${this.current.plan.id}/history`);
      if (!Array.isArray(value?.history) || value.history.length > 10000) throw new Error('Budget history could not be read.');
      return value.history.map((r: any) => {
        if (!Number.isSafeInteger(r.version) || typeof r.reason !== 'string' || r.reason.length > 2000) throw new Error('Budget history could not be read.');
        return { version: r.version, reason: r.reason, created_at: typeof r.created_at === 'string' ? r.created_at : 'Date unavailable' };
      });
    } catch (error) { this.error = budgetError(error); return []; }
  }
}
