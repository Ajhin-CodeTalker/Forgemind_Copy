/**
 * FLOW-2b Migration: Convert Planning Briefs to Device Projects
 * 
 * This migration is safe to run multiple times:
 * - Skips briefs that already have a project_id
 * - Creates device-side Project records for briefs without projects
 * - Preserves all existing brief data
 * - Marks new projects with brief_status: 'needs_character'
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PlanningBrief } from '../types/planningBrief';
import type { Project } from '../types/projects';

const nowIso = () => new Date().toISOString();

interface ProjectStorage {
  version: number;
  projects: Project[];
  tasks: any[];
  budgetItems: any[];
  milestones: any[];
}

export interface MigrationResult {
  success: boolean;
  briefsChecked: number;
  briefsAlreadyMigrated: number;
  projectsCreated: number;
  errors: string[];
}

/**
 * Migrate planning briefs to device-side projects for a specific user.
 * Safe to run multiple times - only migrates briefs that don't have project_id.
 * 
 * @param userEmail - The user's email address
 * @returns Migration result with counts and any errors
 */
export async function migrateBriefsToProjects(userEmail: string): Promise<MigrationResult> {
  const result: MigrationResult = {
    success: false,
    briefsChecked: 0,
    briefsAlreadyMigrated: 0,
    projectsCreated: 0,
    errors: [],
  };

  try {
    // Load briefs
    const briefsKey = `@forgemind:planning-briefs:v1:${encodeURIComponent(userEmail.toLowerCase())}`;
    const briefsRaw = await AsyncStorage.getItem(briefsKey);
    const briefsData = briefsRaw ? JSON.parse(briefsRaw) : null;

    if (!briefsData || !Array.isArray(briefsData.briefs)) {
      result.success = true;
      return result; // No briefs to migrate
    }

    const briefs: PlanningBrief[] = briefsData.briefs;
    result.briefsChecked = briefs.length;

    // Filter briefs that need migration (no project_id)
    const briefsToMigrate = briefs.filter(b => !b.project_id);
    result.briefsAlreadyMigrated = briefs.length - briefsToMigrate.length;

    if (briefsToMigrate.length === 0) {
      result.success = true;
      return result; // All briefs already migrated
    }

    // Load existing projects
    const projectsKey = `@forgemind:projects:v1:${encodeURIComponent(userEmail.toLowerCase())}`;
    const projectsRaw = await AsyncStorage.getItem(projectsKey);
    const projectsData: ProjectStorage = projectsRaw 
      ? JSON.parse(projectsRaw) 
      : { version: 1, projects: [], tasks: [], budgetItems: [], milestones: [] };

    // Create projects from briefs
    const newProjects: Project[] = briefsToMigrate.map(brief => ({
      project_id: `proj-migrated-${brief.brief_id}-${Date.now()}`,
      user_id: userEmail,
      character_id: '', // Empty - character not chosen yet
      variant_id: '', // Empty - variant not chosen yet
      project_name: brief.character_name || 'Untitled Project',
      stated_budget: brief.budget,
      stated_skill_level: brief.skill_level === 'beginner' || brief.skill_level === 'intermediate' || brief.skill_level === 'advanced' 
        ? brief.skill_level 
        : 'beginner',
      start_date: brief.created_at.slice(0, 10),
      target_completion_date: brief.target_date,
      linked_event_id: null,
      opted_in_readiness_sharing: false,
      status: 'planning' as const,
      created_at: brief.created_at,
      updated_at: nowIso(),
      brief_status: 'needs_character' as const,
      reference_brief_id: brief.brief_id,
    }));

    // Add new projects to the beginning of the list
    projectsData.projects = [...newProjects, ...projectsData.projects];
    
    // Save updated projects
    await AsyncStorage.setItem(projectsKey, JSON.stringify(projectsData));

    // Update briefs with project_id (link back to projects)
    const updatedBriefs = briefs.map(brief => {
      const newProject = newProjects.find(p => p.reference_brief_id === brief.brief_id);
      if (newProject) {
        return { ...brief, project_id: newProject.project_id };
      }
      return brief;
    });

    await AsyncStorage.setItem(briefsKey, JSON.stringify({ ...briefsData, briefs: updatedBriefs }));

    result.projectsCreated = newProjects.length;
    result.success = true;

  } catch (error) {
    result.errors.push(`Migration failed: ${error instanceof Error ? error.message : String(error)}`);
  }

  return result;
}

/**
 * Check if migration is needed for a user (has briefs without project_id)
 */
export async function needsMigration(userEmail: string): Promise<boolean> {
  try {
    const briefsKey = `@forgemind:planning-briefs:v1:${encodeURIComponent(userEmail.toLowerCase())}`;
    const briefsRaw = await AsyncStorage.getItem(briefsKey);
    const briefsData = briefsRaw ? JSON.parse(briefsRaw) : null;

    if (!briefsData || !Array.isArray(briefsData.briefs)) {
      return false;
    }

    const briefs: PlanningBrief[] = briefsData.briefs;
    return briefs.some(b => !b.project_id);
  } catch {
    return false;
  }
}
