/**
 * FLOW-2b Project Update Rules
 * 
 * Plain TypeScript module with NO React imports.
 * Enforces business rules: status never goes backward, immutability, validation.
 */

import type { Project, SkillLevel, ProjectStatus } from '../types/projects';

const nowIso = () => new Date().toISOString();

/**
 * Status order: needs_character < character_chosen < look_confirmed
 * Returns -1 if a < b, 0 if equal, 1 if a > b
 */
function compareStatus(
  a: 'needs_character' | 'character_chosen' | 'look_confirmed' | undefined,
  b: 'needs_character' | 'character_chosen' | 'look_confirmed' | undefined
): number {
  const order = { needs_character: 0, character_chosen: 1, look_confirmed: 2 };
  const aVal = a ? order[a] : -1;
  const bVal = b ? order[b] : -1;
  return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
}

export interface NewProjectInput {
  project_name: string;
  character_id?: string;
  variant_id?: string;
  stated_budget?: number | null;
  stated_skill_level: SkillLevel;
  start_date: string;
  target_completion_date?: string | null;
  opted_in_readiness_sharing: boolean;
  brief_status?: 'needs_character' | 'character_chosen' | 'look_confirmed';
  owned_items?: string;
  reference_image?: string;
  extracted_outfit?: any;
}

/**
 * Create a new project from input.
 * Always sets linked_event_id to null (no auto-linking).
 */
export function createProject(input: NewProjectInput, userId: string): Project {
  const project: Project = {
    project_id: `proj-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    extracted_outfit: input.extracted_outfit,
    user_id: userId,
    character_id: input.character_id ?? '',
    variant_id: input.variant_id ?? '',
    project_name: input.project_name,
    stated_budget: input.stated_budget ?? null,
    stated_skill_level: input.stated_skill_level,
    start_date: input.start_date,
    target_completion_date: input.target_completion_date ?? null,
    linked_event_id: null, // NEVER auto-link an event
    opted_in_readiness_sharing: input.opted_in_readiness_sharing,
    status: 'planning' as ProjectStatus,
    created_at: nowIso(),
    updated_at: nowIso(),
    brief_status: input.brief_status,
    owned_items: input.owned_items,
    reference_image: input.reference_image,
  };
  return project;
}

/**
 * Update project with chosen character and variant.
 * Sets brief_status to 'character_chosen' ONLY if not already further along.
 * 
 * Rule: Status never goes backward.
 * - If current status is 'look_confirmed', do NOT downgrade to 'character_chosen'
 * - If current status is 'character_chosen', allow re-selection (same status)
 * - If current status is 'needs_character', advance to 'character_chosen'
 */
export function setProjectCharacter(
  projects: Project[],
  projectId: string,
  characterId: string,
  variantId: string
): Project[] {
  return projects.map((p) => {
    if (p.project_id !== projectId) return p;

    // Guard: never downgrade status
    if (p.brief_status === 'look_confirmed') {
      // Allow character change but keep status at look_confirmed
      return {
        ...p,
        character_id: characterId,
        variant_id: variantId,
        // Clear custom character fields when selecting catalog character
        custom_character_id: undefined,
        custom_character_name: undefined,
        custom_character_series: undefined,
        custom_character_image: undefined,
        updated_at: nowIso(),
        // brief_status stays 'look_confirmed'
      };
    }

    // Forward progression or same-level change
    return {
      ...p,
      character_id: characterId,
      variant_id: variantId,
      // Clear custom character fields when selecting catalog character
      custom_character_id: undefined,
      custom_character_name: undefined,
      custom_character_series: undefined,
      custom_character_image: undefined,
      brief_status: 'character_chosen',
      updated_at: nowIso(),
    };
  });
}

/**
 * Update project with chosen custom character (user's own character).
 * Stores a snapshot so deleting the character never breaks the project.
 * Sets brief_status to 'character_chosen' ONLY if not already further along.
 * 
 * Rule: Status never goes backward (same guard as setProjectCharacter).
 */
export function setProjectCustomCharacter(
  projects: Project[],
  projectId: string,
  customCharacterId: string,
  name: string,
  series: string,
  image?: string
): Project[] {
  return projects.map((p) => {
    if (p.project_id !== projectId) return p;

    // Guard: never downgrade status
    if (p.brief_status === 'look_confirmed') {
      // Allow character change but keep status at look_confirmed
      return {
        ...p,
        // Clear catalog character fields when selecting custom character
        character_id: '',
        variant_id: '',
        // Set custom character snapshot
        custom_character_id: customCharacterId,
        custom_character_name: name,
        custom_character_series: series,
        custom_character_image: image,
        updated_at: nowIso(),
        // brief_status stays 'look_confirmed'
      };
    }

    // Forward progression or same-level change
    return {
      ...p,
      // Clear catalog character fields when selecting custom character
      character_id: '',
      variant_id: '',
      // Set custom character snapshot
      custom_character_id: customCharacterId,
      custom_character_name: name,
      custom_character_series: series,
      custom_character_image: image,
      brief_status: 'character_chosen',
      updated_at: nowIso(),
    };
  });
}


/**
 * Update project with reference brief.
 * Sets brief_status to 'look_confirmed'.
 * 
 * Rule: Only updates projects matching both projectId AND userId (security).
 */
export function setReferenceBrief(
  projects: Project[],
  projectId: string,
  briefId: string,
  userId: string
): Project[] {
  return projects.map((p) => {
    if (p.project_id !== projectId || p.user_id !== userId) return p;

    return {
      ...p,
      reference_brief_id: briefId,
      brief_status: 'look_confirmed',
      updated_at: nowIso(),
    };
  });
}

/**
 * Link or unlink an event from a project.
 * 
 * @param eventId - Event ID to link, or null to unlink
 */
export function setLinkedEvent(
  projects: Project[],
  projectId: string,
  eventId: string | null
): Project[] {
  return projects.map((p) => {
    if (p.project_id !== projectId) return p;

    return {
      ...p,
      linked_event_id: eventId,
      updated_at: nowIso(),
    };
  });
}
