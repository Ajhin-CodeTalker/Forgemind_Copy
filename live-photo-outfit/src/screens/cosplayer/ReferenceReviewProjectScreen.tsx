/**
 * FLOW-2b Task 3: Reference Review for Projects
 * Wrapper around ReferenceReviewScreen that:
 * - Accepts projectId instead of briefId
 * - Adds fixed bottom "Save to my project" button
 * - Updates project with look_confirmed status
 * - Shows confirmation message and returns to dashboard
 */

import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ReferenceReviewScreen } from './ReferenceReviewScreen';
import { Button } from '../../components';
import { useProjects } from '../../contexts/ProjectsContext';
import { colors, typography, spacing } from '../../theme';

interface ReferenceReviewProjectScreenProps {
  projectId: string;
  onSaved: () => void;
}

export const ReferenceReviewProjectScreen: React.FC<ReferenceReviewProjectScreenProps> = ({
  projectId,
  onSaved,
}) => {
  const { projects, confirmProjectReview } = useProjects();
  const saveLock = useRef(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  
  const project = projects.find(p => p.project_id === projectId);
  const briefId = project?.reference_brief_id;

  const handleSave = async () => {
    if (saveLock.current || saved || !briefId) return;
    saveLock.current = true; setError('');
    
    setSaving(true);
    try {
      // Set look_confirmed status on the project
      await confirmProjectReview(projectId);
      setSaved(true);
      
      onSaved();
    } catch (error) {
      setSaving(false);
      setError((error as Error).message);
    } finally { saveLock.current = false; }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <ReferenceReviewScreen 
          briefId={briefId}
          projectId={projectId}
          referenceImage={project?.reference_image}
          onCancel={() => {}} // No cancel button needed
        />
      </View>
      
      {/* Fixed bottom button - always visible without scrolling */}
      <View style={styles.fixedBottom}>
        {error ? <Text accessibilityRole="alert" style={{ color: colors.error }}>{error}</Text> : null}
        {!briefId ? <Text style={{ color: colors.textSecondary }}>Open Brief from the project header to save its briefing. Manual pieces remain available above.</Text> : null}
        {saved ? (
          <View style={styles.successMessage}>
            <Text style={styles.successText}>✓ Saved to My Projects</Text>
          </View>
        ) : (
          <Button
            title="Save to my project"
            variant="primary"
            fullWidth
            onPress={handleSave}
            disabled={saving || !briefId}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLight,
  },
  content: {
    flex: 1,
  },
  fixedBottom: {
    padding: spacing.lg,
    backgroundColor: colors.backgroundLight,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // Elevation for Android
    elevation: 8,
  },
  successMessage: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  successText: {
    ...typography.bodyLarge,
    color: colors.success,
    fontWeight: '600',
  },
});
