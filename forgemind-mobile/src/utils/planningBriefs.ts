import type { PlanningBrief, PlanningBriefInput, BriefStatus } from '../types/planningBrief';

// Keep a saved image self-contained: picker cache paths and browser blob URLs expire.
export const MAX_REFERENCE_BYTES = 1024 * 1024;

export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function parsePlanningBudget(value: string): number | null {
  // Do not silently accept partial input such as "5000abc", negatives or exponents.
  const trimmed = value.trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) return null;
  const budget = Number(trimmed);
  return Number.isFinite(budget) && budget <= 9999999999.99 ? budget : null;
}

function validateBriefFields(input: Omit<PlanningBriefInput, 'reference_image'>, today?: string): void {
  if (!input.character_name.trim() || input.character_name.trim().length > 200) {
    throw new Error('Enter a character and outfit name of up to 200 characters.');
  }
  if (!['beginner', 'intermediate', 'advanced', 'expert'].includes(input.skill_level)) {
    throw new Error('Choose your skill level.');
  }
  if (typeof input.budget !== 'number' || !Number.isFinite(input.budget) || input.budget < 0 ||
      input.budget > 9999999999.99 || Math.abs(input.budget * 100 - Math.round(input.budget * 100)) > 0.001) {
    throw new Error('Enter a valid budget of zero or more pesos, with up to two decimal places.');
  }
  if (!isCalendarDate(input.target_date)) throw new Error('Choose a valid target date.');
  if (today && input.target_date < today) throw new Error('Target date must be today or later.');
  for (const values of [input.preferences, input.available_resources, input.available_tools]) {
    if (values !== undefined && (!Array.isArray(values) || values.length > 100 || values.some(v => typeof v !== 'string' || v.length > 200))) throw new Error('Check the briefing resources and preferences.');
  }
}

export function validatePlanningBrief(input: PlanningBriefInput, today?: string): void {
  validateBriefFields(input, today);
  if (input.reference_mode === 'manual' && input.reference_image === '') return;
  const image = /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(input.reference_image);
  if (!image || image[1].length % 4 !== 0) {
    throw new Error('Choose a JPEG, PNG or WebP reference image.');
  }
  if (image[1].length > Math.ceil(MAX_REFERENCE_BYTES / 3) * 4) {
    throw new Error('Choose a smaller reference image (up to 1 MB).');
  }
}

interface BriefStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem?(key: string): Promise<void>;
}

type StoredBrief = Omit<PlanningBrief, 'reference_image'> & { reference_key: string; previous_reference_keys?: string[] };

/** Separate from legacy seeded projects until analysis produces a confirmed plan. */
export class PlanningBriefRepository {
  private writes = new Map<string, Promise<unknown>>();
  private storage: BriefStorage;
  private decodeImage?: (uri: string) => Promise<void>;

  constructor(storage: BriefStorage, decodeImage?: (uri: string) => Promise<void>) { this.storage = storage; this.decodeImage = decodeImage; }

  private key(account: string): string {
    if (!account.trim()) throw new Error('Sign in to save a project brief.');
    return `@forgemind:planning-briefs:v1:${account.trim().toLowerCase()}`;
  }

  private async records(account: string, selectedId?: string): Promise<StoredBrief[]> {
    const key = this.key(account);
    const raw = await this.storage.getItem(key);
    if (!raw) return [];
    // Fail visibly on an unknown/corrupt format; never replace it with an empty list.
    const stored = JSON.parse(raw);
    if (stored.version !== 1 || !Array.isArray(stored.briefs)) {
      throw new Error('Saved project briefs could not be read.');
    }
    const ids = new Set<string>();
    const selected = selectedId === undefined ? stored.briefs : stored.briefs.filter((b: any) => b?.brief_id === selectedId);
    const needsMigration = selected.some((b: any) => b?.status === 'brief');
    const migratedBriefs = needsMigration ? selected.map((brief: any) => {
      // FLOW-2 migration: 'brief' → 'brief_saved', keep character_name/reference as hints
      if (brief.status === 'brief') {
        return { ...brief, status: 'brief_saved' };
      }
      return brief;
    }) : selected;

    for (const brief of migratedBriefs) {
      if (!brief || typeof brief.brief_id !== 'string' || !brief.brief_id || ids.has(brief.brief_id) ||
          !['brief_saved', 'character_chosen', 'look_confirmed'].includes(brief.status) ||
          typeof brief.created_at !== 'string' ||
          typeof brief.updated_at !== 'string' || typeof brief.character_name !== 'string' ||
          typeof brief.reference_key !== 'string' || !(brief.reference_key.startsWith(`${key}:image:`)||brief.reference_key===`@forgemind:recovered-reference:${encodeURIComponent(account.trim().toLowerCase())}:${brief.brief_id}`) ||
          typeof brief.target_date !== 'string' ||
          (brief.project_id !== undefined && typeof brief.project_id !== 'string')) {
        throw new Error('Saved project briefs could not be read.');
      }
      validateBriefFields(brief);
      ids.add(brief.brief_id);
    }

    // Reads never rewrite the index, including legacy statuses or damaged records.

    return [...migratedBriefs].sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  }

  async list(account: string): Promise<PlanningBrief[]> {
    const records = await this.records(account);
    return Promise.all(records.map(record => this.readImage(record)));
  }

  /** Validate/read only the selected record; never touch unrelated image entries. */
  async get(account: string, briefId: string): Promise<PlanningBrief | null> {
    const record = (await this.records(account, briefId))[0];
    return record ? this.readImage(record) : null;
  }

  private async readImage({ reference_key, previous_reference_keys: _previous, ...brief }: StoredBrief): Promise<PlanningBrief> {
    const unavailable = (kind: NonNullable<PlanningBrief['reference_issue']>['kind']): PlanningBrief => ({
      ...brief, reference_image: '', reference_issue: { kind, brief_id: brief.brief_id, project_id: brief.project_id, reference_key },
    });
    let image: string | null;
    try { image = await this.storage.getItem(reference_key); } catch { return unavailable('unreadable'); }
    if (image === null || image === '' && brief.reference_mode !== 'manual') return unavailable('missing');
    if (image === '' && brief.reference_mode === 'manual') return { ...brief, reference_image: '' };
    try {
      validatePlanningBrief({ ...brief, reference_image: image });
      const [header, base64] = image.split(',');
      const signature = header === 'data:image/jpeg;base64' ? base64.startsWith('/9j/')
        : header === 'data:image/png;base64' ? base64.startsWith('iVBORw0KGgo')
        : base64.startsWith('UklGR') && atob(base64.slice(0, 24)).slice(8, 12) === 'WEBP';
      if (!signature) return unavailable('malformed');
    } catch { return unavailable('malformed'); }
    try { await this.decodeImage?.(image); } catch { return unavailable('decode_failed'); }
    return { ...brief, reference_image: image };
  }

  delete(account: string, briefId: string): Promise<void> {
    const key = this.key(account);
    // Share the save queue so deleting cannot overwrite a concurrent save.
    const write = (this.writes.get(key) ?? Promise.resolve()).catch(() => undefined).then(async () => {
      const briefs = await this.records(account);
      const brief = briefs.find(candidate => candidate.brief_id === briefId);
      if (!brief) return;
      if (!this.storage.removeItem) throw new Error('Storage does not support deletion.');
      const owner = encodeURIComponent(account.trim().toLowerCase());
      // These entries belong to this brief, not projects that link to its reference.
      // Key formats: ReferenceReviewRepository.key and outfitStore.getStorageKey.
      const keys = [
        brief.reference_key,
        `@forgemind:reference:v1:${owner}:${encodeURIComponent(briefId)}`,
        `@forgemind:outfit:v3:${owner}:project:${briefId}`,
      ];
      const snapshots = await Promise.all(keys.map(async entry => [entry, await this.storage.getItem(entry)] as const));
      try {
        for (const entry of keys) await this.storage.removeItem(entry);
        await this.storage.setItem(key, JSON.stringify({ version: 1, briefs: briefs.filter(candidate => candidate.brief_id !== briefId) }));
      } catch (error) {
        // Keep a failed deletion readable and retryable, including its image.
        for (const [entry, value] of snapshots) if (value !== null) await this.storage.setItem(entry, value);
        throw error;
      }
    });
    this.writes.set(key, write);
    return write.finally(() => {
      if (this.writes.get(key) === write) this.writes.delete(key);
    });
  }

  save(account: string, input: PlanningBriefInput, today: string, existingId?: string, status?: BriefStatus, projectId?: string): Promise<PlanningBrief> {
    const key = this.key(account);
    // Serialize read-modify-write operations per account so concurrent saves cannot lose a brief.
    const write = (this.writes.get(key) ?? Promise.resolve()).catch(() => undefined).then(async () => {
      validatePlanningBrief(input, today);
      const briefs = await this.records(account);
      const previous = existingId ? briefs.find(brief => brief.brief_id === existingId) : undefined;
      if (existingId && !previous) throw new Error('This project brief could not be found.');
      if (previous?.project_id && projectId && previous.project_id !== projectId) throw new Error('This brief belongs to another project.');
      const now = new Date().toISOString();
      const brief: PlanningBrief = {
        ...input,
        ...((input.preferences ?? previous?.preferences) !== undefined ? { preferences: input.preferences ?? previous?.preferences } : {}),
        ...((input.available_tools ?? previous?.available_tools) !== undefined ? { available_tools: input.available_tools ?? previous?.available_tools } : {}),
        ...((input.available_resources ?? previous?.available_resources) !== undefined ? { available_resources: input.available_resources ?? previous?.available_resources } : {}),
        character_name: input.character_name.trim(),
        brief_id: previous?.brief_id ?? `brief-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        status: status ?? previous?.status ?? 'brief_saved',
        created_at: previous?.created_at ?? now,
        updated_at: now,
        ...(projectId !== undefined || previous?.project_id !== undefined ? { project_id: projectId ?? previous?.project_id } : {}),
      };
      const oldImage = previous ? await this.storage.getItem(previous.reference_key) : null;
      const reuseImage = previous && oldImage === input.reference_image;
      const reference_key = reuseImage ? previous.reference_key : `${key}:image:${brief.brief_id}:${Date.now()}-${Math.random().toString(36).slice(2)}`;
      // Images get their own bounded entries; the list remains small on Android.
      // Commit the list last so a failed image write never changes a saved brief.
      if (!reuseImage) await this.storage.setItem(reference_key, input.reference_image);
      const { reference_image: _image, reference_issue: _issue, ...fields } = brief;
      try {
        await this.storage.setItem(key, JSON.stringify({
          version: 1,
          briefs: [{ ...fields, reference_key,
            ...(previous && !reuseImage ? { previous_reference_keys: [...new Set([...(previous.previous_reference_keys ?? []), previous.reference_key])] }
              : previous?.previous_reference_keys ? { previous_reference_keys: previous.previous_reference_keys } : {}),
          }, ...briefs.filter(candidate => candidate.brief_id !== brief.brief_id)],
        }));
      } catch (error) {
        if (!reuseImage) await this.storage.removeItem?.(reference_key).catch(() => undefined);
        throw error;
      }
      // Keep replaced reference entries for recovery/provenance. No damaged bytes are deleted.
      return brief;
    });
    this.writes.set(key, write);
    return write.finally(() => {
      if (this.writes.get(key) === write) this.writes.delete(key);
    });
  }
}
