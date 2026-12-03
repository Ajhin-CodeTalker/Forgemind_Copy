import { prepareReferenceImage } from '../../services/ReferenceImageService';
/**
 * ForgeMind - New Brief Screen (FLOW-2b Step 1)
 * Simplified brief creation: budget, skill, deadline, optional owned items.
 * NO character name or reference image yet - those come later.
 * Saves directly to device projects with brief_status: 'needs_character'.
 */

import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Image, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Button } from '../../components';
import { PlanningSection } from '../../components/projects/PlanningSection';
import { DateInput } from '../../components/inputs/DateInput';
import { useUser } from '../../contexts/UserContext';
import { useProjects } from '../../contexts/ProjectsContext';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { getTodayLocal } from '../../utils/dateHelpers';
import { MAX_REFERENCE_BYTES } from '../../utils/planningBriefs';
import type { SkillLevel } from '../../types/projects';
import { createProject } from '../../utils/projectUpdates';
import type { Project } from '../../types/projects';

interface NewBriefScreenProps {
  onSaved: (projectId: string) => void;
}

export const NewBriefScreen: React.FC<NewBriefScreenProps> = ({ onSaved }) => {
  const { user } = useUser();
  const activeAccount = useRef(user?.email); activeAccount.current = user?.email;
  const { saveProjectBrief } = useProjects();
  const draft = useRef<Project | null>(null);
  const saving = useRef(false);
  const today = getTodayLocal();
  
  const [skill, setSkill] = useState<SkillLevel>('beginner');
  const [budget, setBudget] = useState('');
  const [date, setDate] = useState('');
  const [projectName, setProjectName] = useState('');
  const [ownedItems, setOwnedItems] = useState('');
  const [referenceImage, setReferenceImage] = useState('');
  const [busy, setBusy] = useState(false);
  
  const [budgetError, setBudgetError] = useState('');
  const [dateError, setDateError] = useState('');

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        base64: true,
        quality: 0.6,
        allowsEditing: false,
      });
      
      if (result.canceled) return;
      
      const asset = result.assets[0];
      if (!asset?.uri) throw new Error('Could not read image. Try another.');
      
      setReferenceImage(await prepareReferenceImage(asset));
    } catch (error) {
      setBudgetError(error instanceof Error ? error.message : 'Could not load image');
    }
  };

  const validateAndSave = async () => {
    if (saving.current) return;
    // Reset errors
    setBudgetError('');
    setDateError('');
    
    let hasError = false;

    // Validate budget
    const trimmedBudget = budget.trim();
    if (!trimmedBudget) {
      setBudgetError('Enter a budget amount');
      hasError = true;
    } else {
      const amount = parseFloat(trimmedBudget);
      if (isNaN(amount) || amount < 0) {
        setBudgetError('Enter a valid budget (0 or more pesos)');
        hasError = true;
      } else if (!/^\d+(\.\d{1,2})?$/.test(trimmedBudget)) {
        setBudgetError('Budget must have 0-2 decimal places');
        hasError = true;
      }
    }

    // Validate date
    if (!date) {
      setDateError('Choose a target date');
      hasError = true;
    } else if (date < today) {
      setDateError('Target date must be today or in the future');
      hasError = true;
    }

    if (hasError) return;

    // Save device-side project
    saving.current = true; setBusy(true);
    try {
      if (!user) throw new Error('Sign in to save a project.');
      const project = draft.current ?? createProject({
        project_name: projectName || `Project ${today} - ₱${budget}`, // Auto-name if empty
        character_id: '', // Empty - not chosen yet
        variant_id: '', // Empty - not chosen yet
        stated_budget: parseFloat(budget.trim()),
        stated_skill_level: skill,
        start_date: today,
        target_completion_date: date,
        opted_in_readiness_sharing: false,
        brief_status: 'needs_character',
        owned_items: ownedItems.trim() || undefined,
        reference_image: referenceImage || undefined,
      }, user.email);
      draft.current = project;
      const saved = await saveProjectBrief(project, {
        character_name: project.project_name, reference_image: referenceImage,
        ...(referenceImage ? {} : { reference_mode: 'manual' as const }),
        skill_level: skill, budget: Number(budget.trim()), target_date: date,
        available_resources: ownedItems.trim() ? [ownedItems.trim()] : [],
      }, today);
      
      if (activeAccount.current === user.email) onSaved(saved.project_id);
    } catch (error) {
      setBudgetError(error instanceof Error ? error.message : 'Could not save project');
      setBusy(false);
    } finally { saving.current = false; }
  };

  return (
    <ScrollView 
      style={styles.container} 
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>START A NEW PROJECT · STEP 1</Text>
        <Text style={styles.title}>Create your brief</Text>
        <Text style={styles.subtitle}>
          Tell us about your budget, skill level, and deadline. You'll choose a character next.
        </Text>
      </View>

      <PlanningSection title="Project details" description="Name your costume project. You can refine the character and add an optional image in Edit project brief after saving.">
        <Text style={styles.label}>Project name (optional)</Text>
        <TextInput accessibilityLabel="Project name" style={styles.input} value={projectName} onChangeText={setProjectName} placeholder="e.g. My convention costume" placeholderTextColor={colors.textSecondary} editable={!busy} maxLength={200} />
        <Text style={styles.hint}>Leave blank to use the date and budget as a name.</Text>
      </PlanningSection>
      <PlanningSection title="Available resources" description="Choose your experience level and list the pieces you already have.">
      <View style={styles.section}>
        <Text style={styles.label}>Skill level</Text>
        <View style={styles.skillButtons}>
          {(['beginner', 'intermediate', 'advanced', 'expert'] as const).map(option => (
            <TouchableOpacity
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ selected: skill === option }}
              disabled={busy}
              onPress={() => setSkill(option)}
              style={[
                styles.skillButton,
                skill === option ? styles.skillButtonSelected : null,
              ]}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.skillButtonText,
                  skill === option ? styles.skillButtonTextSelected : null,
                ]}
              >
                {option.charAt(0).toUpperCase() + option.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Items you already own (optional)</Text>
        <TextInput
          accessibilityLabel="Items you already own"
          style={[styles.input, styles.textArea]}
          value={ownedItems}
          onChangeText={setOwnedItems}
          placeholder="e.g. Black boots, white wig, contact lenses..."
          placeholderTextColor={colors.textSecondary}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          editable={!busy}
        />
        <Text style={styles.hint}>
          List any costume pieces, props, or accessories you already have. This helps with budget planning.
        </Text>
      </View>

      </PlanningSection>
      <PlanningSection title="Budget and deadline" description="Set a spending limit and the day you want to finish.">
      <View style={styles.section}>
        <Text style={styles.label}>Budget (₱)</Text>
        <TextInput
          accessibilityLabel="Budget in Philippine pesos"
          style={[styles.input, budgetError ? styles.inputError : null]}
          value={budget}
          onChangeText={(text) => {
            setBudget(text);
            setBudgetError(''); // Clear error on change
          }}
          placeholder="e.g. 5000.00"
          placeholderTextColor={colors.textSecondary}
          keyboardType="decimal-pad"
          editable={!busy}
        />
        {budgetError ? (
          <Text style={styles.errorText}>{budgetError}</Text>
        ) : null}
      </View>

      <View style={styles.section}>
        <DateInput
          label="Target date"
          value={date}
          onChange={(newDate) => {
            setDate(newDate);
            setDateError(''); // Clear error on change
          }}
          minDate={today}
        />
        {dateError ? (
          <Text style={styles.errorText}>{dateError}</Text>
        ) : null}
      </View>

      </PlanningSection>
      <PlanningSection title="References" description="An image is optional. After saving, open Edit project brief to choose an image or continue with manual components.">
        <Text style={styles.hint}>Choosing a picture does not analyze it. Image analysis asks for your consent separately.</Text>
      </PlanningSection>
      <Button
        title="Save brief"
        variant="primary"
        fullWidth
        onPress={validateAndSave}
        disabled={!user || busy}
      />

      <Text style={styles.footerNote}>
        Your project is saved on this device. Next, you'll choose a character and confirm the look.
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLight,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  header: {
    marginBottom: spacing.xl,
  },
  eyebrow: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },
  section: {
    marginBottom: spacing.xl,
  },
  label: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  skillButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  skillButton: {
    flex: 1,
    minWidth: '47%',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skillButtonSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '15',
  },
  skillButtonText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  skillButtonTextSelected: {
    color: colors.primary,
  },
  input: {
    ...typography.body,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.textPrimary,
  },
  inputError: {
    borderColor: colors.error,
    borderWidth: 2,
  },
  textArea: {
    minHeight: 100,
    paddingTop: spacing.md,
  },
  hint: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginTop: spacing.xs,
  },
  footerNote: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
