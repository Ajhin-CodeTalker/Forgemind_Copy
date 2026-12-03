/**
 * ForgeMind Project Types
 *
 * Project and Task exactly mirror the schemas in ForgeMind_Phase0_Foundation.md (v0.2.1 / Correction #5/#6).
 * Field names/types are kept identical so a real dataset (CSV/JSON dump) can be swapped in without renaming.
 *
 * BudgetLineItem is an ASSUMED structure: no Budget table exists in the foundation spec.
 * ProjectReadiness mirrors the computed ProjectReadiness entry (not a static table) in the same doc.
 */

import type { ExtractedOutfit } from './extractedOutfit';
export type ProjectStatus = 'planning' | 'in-progress' | 'completed' | 'abandoned';

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export type TaskStatus = 'pending' | 'in-progress' | 'completed' | 'skipped';

export interface Project {
  change_history?: { proposal_id: string; status: 'accepted' | 'rejected'; reason: string; component_ids: string[]; task_ids: string[]; at: string; previous_values?: Task[]; proposed_values?: Task[]; base_revision?: string }[];
  /** Set only from an owner-verified backend response; never derived from the local ID. */
  backend_project_id?: string;
  /** Reference only; confirmed components stay in the account-scoped review repository. */
  reference_brief_id?: string;
  /** Supplied baseline result only; wearing does not run reference analysis. */
  extracted_outfit?: ExtractedOutfit;
  project_id: string;
  user_id: string;
  /** FLOW-2b: Optional, empty string placeholder when project created from brief without character */
  character_id: string;
  /** FLOW-2b: Optional, empty string placeholder when project created from brief without character */
  variant_id: string;
  project_name: string;
  stated_budget?: number | null;
  stated_skill_level: SkillLevel;
  start_date: string;
  target_completion_date?: string | null;
  linked_event_id?: string | null;
  opted_in_readiness_sharing: boolean;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
  /** WEAR-2: Currently selected variant for wearing feature (defaults to variant_id) */
  wear_variant_id?: string | null;
  /** FLOW-2b: Tracks project lifecycle state for projects created from brief */
  brief_status?: 'needs_character' | 'character_chosen' | 'look_confirmed';
  /** FLOW-2b: Optional owned items text from brief */
  owned_items?: string;
  /** FLOW-2b Task 5: Optional reference image from brief form (resized to 1024px) */
  reference_image?: string;
  /** FLOW-2b PART 6 Task B: Custom character snapshot (when user chooses own character) */
  custom_character_id?: string;
  custom_character_name?: string;
  custom_character_series?: string;
  custom_character_image?: string;
}

export interface Task {
  locked?: boolean;
  phase?: string;
  priority?: 'low' | 'normal' | 'high';
  user_edited?: boolean;
  planning_source?: 'provider' | 'rules';
  planning_signature?: string;
  superseded_at?: string;
  superseded_reason?: string;
  history?: { at: string; status: TaskStatus; reason: string }[];
  dependencies?: string[];
  required_materials?: string[];
  required_tools?: string[];
  generated?: boolean;
  component_id?: string;
  task_type?: 'buy' | 'make' | 'style' | 'break-in' | 'own' | 'alter' | 'commission';
  due_date?: string | null;
  task_id: string;
  project_id: string;
  task_description: string;
  task_order: number;
  difficulty_rating?: number | null;
  technique_tags?: string[] | null;
  estimated_time_hours?: number | null;
  actual_completion_date?: string | null;
  actual_time_spent_hours?: number | null;
  status: TaskStatus;
  created_at: string;
  updated_at: string;
}

export type BudgetCategory = 'material' | 'labor' | 'tool' | 'other';

export interface BudgetLineItem {
  generated?: boolean;
  component_id?: string;
  estimate_min?: number;
  budget_line_item_id: string;
  project_id: string;
  item_name: string;
  category: BudgetCategory;
  planned_amount: number;
  actual_amount: number;
  created_at: string;
  updated_at: string;
}

export type MatchQuality = 'exact' | 'close' | 'loose';

export interface MatchComponent {
  component_id: string;
  component_label: string;
  match_quality: MatchQuality;
  note: string;
}

export interface ProjectReadiness {
  project_id: string;
  readiness_score: number;
  missing_components: string[];
  matched_components: { component_id: string; attire_id: string; match_quality: MatchQuality }[];
  budget_utilization: number;
  skill_gap_details: { technique: string; component_id: string; required_skill_level: SkillLevel }[];
  calculation_timestamp: string;
}
