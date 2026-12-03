/** Step 1 of the Complete Guide. A brief is not yet an analyzed project. */
export type PlanningSkill = 'beginner' | 'intermediate' | 'advanced' | 'expert';

/**
 * Device-side brief status tracking (FLOW-2):
 * - brief_saved: Initial state, character info present but may be hints only
 * - character_chosen: User selected character/variant, components confirmed
 * - look_confirmed: Components confirmed and saved to backend project (deprecated, use project_id presence)
 */
export type BriefStatus = 'brief_saved' | 'character_chosen' | 'look_confirmed';

export interface PlanningBriefInput {
  /** A briefing without a reference can still support manual component entry. */
  reference_mode?: 'manual';
  preferences?: string[];
  available_resources?: string[];
  available_tools?: string[];
  character_name: string;
  reference_image: string;
  skill_level: PlanningSkill;
  budget: number;
  target_date: string;
}

export interface PlanningBrief extends PlanningBriefInput {
  /** Read-only recovery information; never saved as a replacement image. */
  reference_issue?: { kind: 'missing' | 'unreadable' | 'malformed' | 'decode_failed'; brief_id: string; project_id?: string; reference_key: string };
  brief_id: string;
  status: BriefStatus;
  created_at: string;
  updated_at: string;
  /** Local project ID. Backend identity, if verified, lives on Project.backend_project_id. */
  project_id?: string;
}
