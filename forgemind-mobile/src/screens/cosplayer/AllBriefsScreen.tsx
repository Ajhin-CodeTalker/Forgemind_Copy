/**
 * ForgeMind - All Briefs Screen (FLOW-2)
 * Full list of briefs waiting for a character (device AsyncStorage)
 */

import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { StandardCard, Button, ConfirmationModal } from '../../components';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { useUser } from '../../contexts/UserContext';
import { planningBriefs } from '../../services/PlanningBriefService';
import type { PlanningBrief, BriefStatus } from '../../types/planningBrief';

interface AllBriefsScreenProps {
  onOpenBrief: (briefId: string) => void;
  onReviewBrief?: (briefId: string) => void;
}

const statusChipLabel = (status: BriefStatus): string => {
  switch (status) {
    case 'brief_saved':
      return 'Waiting for character';
    case 'character_chosen':
      return 'Character chosen';
    case 'look_confirmed':
      return 'Look confirmed';
    default:
      return '';
  }
};

export const AllBriefsScreen: React.FC<AllBriefsScreenProps> = ({ onOpenBrief, onReviewBrief }) => {
  const { user } = useUser();
  const [briefs, setBriefs] = useState<PlanningBrief[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [briefToDelete, setBriefToDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState<{ text: string; isError: boolean } | null>(null);

  useFocusEffect(useCallback(() => {
    let active = true;
    if (!user?.email) {
      setBriefs([]);
      setLoading(false);
      return;
    }
    planningBriefs.list(user.email)
      .then(records => {
        if (active) {
          // Filter to show only briefs without a project_id (not yet saved to backend)
          const waitingBriefs = records.filter(b => !b.project_id);
          setBriefs(waitingBriefs);
        }
      })
      .catch(() => {
        if (active) setBriefs([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [user?.email]));

  const handleDeleteBrief = async () => {
    if (!briefToDelete || !user?.email || deleting) return;
    setDeleting(true);
    setDeleteMessage(null);
    try {
      await planningBriefs.delete(user.email, briefToDelete);
      setBriefs(prev => prev.filter(b => b.brief_id !== briefToDelete));
      setDeleteModalVisible(false);
      setBriefToDelete(null);
      setDeleteMessage({ text: 'Brief deleted.', isError: false });
      setTimeout(() => setDeleteMessage(null), 3000);
    } catch {
      setDeleteMessage({ text: 'Could not delete brief. Try again.', isError: true });
    } finally {
      setDeleting(false);
    }
  };

  const getContinueAction = (brief: PlanningBrief) => {
    // Determine where to continue based on brief status
    switch (brief.status) {
      case 'brief_saved':
        return { label: 'Choose character', action: () => onOpenBrief(brief.brief_id) };
      case 'character_chosen':
        return { label: 'Confirm components', action: () => onReviewBrief && onReviewBrief(brief.brief_id) };
      case 'look_confirmed':
        return { label: 'Edit brief', action: () => onOpenBrief(brief.brief_id) };
      default:
        return { label: 'Continue', action: () => onOpenBrief(brief.brief_id) };
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Briefs waiting for a character</Text>
        <Text style={styles.subtitle}>
          These briefs are saved on this device. They'll move to "My Projects" after you click "Save to my project".
        </Text>
      </View>

      {loading ? (
        <Text style={styles.loadingText}>Loading briefs...</Text>
      ) : briefs.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={48} color={colors.textDisabled} />
          <Text style={styles.emptyTitle}>No briefs yet</Text>
          <Text style={styles.emptySub}>
            Start a new project brief to get started.
          </Text>
        </View>
      ) : (
        <>
          {briefs.map((brief) => {
            const continueAction = getContinueAction(brief);
            return (
              <StandardCard 
                key={brief.brief_id} 
                style={styles.briefCard}
              >
                <TouchableOpacity 
                  onPress={() => onOpenBrief(brief.brief_id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.briefHeader}>
                    <View style={styles.briefMeta}>
                      <Text style={styles.briefCharacter} numberOfLines={1}>
                        {brief.character_name}
                      </Text>
                      <Text style={styles.briefDetails} numberOfLines={1}>
                        Budget: ₱{brief.budget.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} · {brief.target_date}
                      </Text>
                    </View>
                    {brief.status ? (
                      <View style={styles.statusChip}>
                        <Text style={styles.statusChipText} numberOfLines={1}>
                          {statusChipLabel(brief.status)}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </TouchableOpacity>
                
                <View style={styles.briefActions}>
                  <Button 
                    title={continueAction.label}
                    variant="primary"
                    onPress={continueAction.action}
                    style={styles.continueButton}
                  />
                  <TouchableOpacity
                    style={styles.deleteIconButton}
                    onPress={() => {
                      setBriefToDelete(brief.brief_id);
                      setDeleteModalVisible(true);
                    }}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="trash-outline" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </StandardCard>
            );
          })}
        </>
      )}
      
      {/* Delete confirmation message */}
      {deleteMessage ? (
        <View style={[styles.messageBar, deleteMessage.isError ? styles.messageBarError : styles.messageBarSuccess]}>
          <Text style={[styles.messageText, deleteMessage.isError ? styles.messageTextError : styles.messageTextSuccess]}>
            {deleteMessage.text}
          </Text>
        </View>
      ) : null}
      
      {/* Delete confirmation modal */}
      <ConfirmationModal
        visible={deleteModalVisible}
        title="Delete Brief"
        message="This will permanently delete this brief. This cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        confirmStyle="destructive"
        onConfirm={handleDeleteBrief}
        onCancel={() => {
          setDeleteModalVisible(false);
          setBriefToDelete(null);
        }}
      />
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
  },
  header: {
    marginBottom: spacing.xl,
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
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginTop: spacing.lg,
  },
  emptySub: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  briefCard: {
    marginBottom: spacing.md,
  },
  briefHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  briefMeta: {
    flex: 1,
  },
  briefCharacter: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  briefDetails: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  briefFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  viewHint: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  statusChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    backgroundColor: colors.primary + '20',
    borderRadius: borderRadius.full,
    maxWidth: 120,
  },
  statusChipText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    textAlign: 'center',
  },
  briefActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  continueButton: {
    flex: 1,
  },
  deleteIconButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.error + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageBar: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
  },
  messageBarSuccess: {
    backgroundColor: colors.success + '20',
  },
  messageBarError: {
    backgroundColor: colors.error + '20',
  },
  messageText: {
    ...typography.body,
    textAlign: 'center',
  },
  messageTextSuccess: {
    color: colors.success,
  },
  messageTextError: {
    color: colors.error,
  },
});
