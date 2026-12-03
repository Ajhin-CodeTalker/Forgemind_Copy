/**
 * ForgeMind - Project Chooser Screen (Plan Tab Entry Point)
 * Allows user to select a project to work on in the Plan tab.
 * Shows active projects first, then all projects.
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StandardCard, StatusBadge } from '../../components';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { useUser } from '../../contexts/UserContext';
import { useProjects } from '../../contexts/ProjectsContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useEvents } from '../../contexts/EventsContext';
import { getCharacterById, getVariantById } from '../../data';
import { computeReadiness } from '../../utils/readiness';
import { Project, ProjectStatus } from '../../types/projects';
import {
  daysBetween,
  formatCountdown,
  getTodayLocal,
} from '../../utils/dateHelpers';
import { ProjectChooserStackParamList } from '../../navigation/ProjectChooserStackNavigator';

type Props = NativeStackScreenProps<ProjectChooserStackParamList, 'ProjectChooser'>;

const badgeStatusFor = (
  status: ProjectStatus
): 'pending' | 'active' | 'completed' | 'cancelled' => {
  switch (status) {
    case 'planning':
      return 'pending';
    case 'in-progress':
      return 'active';
    case 'completed':
      return 'completed';
    case 'abandoned':
      return 'cancelled';
    default:
      return 'pending';
  }
};

export const ProjectChooserScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const { user } = useUser();
  const { projects, getTasksForProject, getBudgetForProject, getReviewForProject } =
    useProjects();
  const { themeColors } = useTheme();
  const { events } = useEvents();
  const today = getTodayLocal();
  const [isLoading, setIsLoading] = useState(false);

  // Filter projects for current user
  const userProjects = user
    ? projects.filter((project) => project.user_id === user.email)
    : [];

  // Separate active and other projects
  const activeProjects = userProjects.filter(
    (p) => p.status === 'planning' || p.status === 'in-progress'
  );
  const otherProjects = userProjects.filter(
    (p) => p.status !== 'planning' && p.status !== 'in-progress'
  );

  // If initialProjectId is provided in route params, auto-select it
  React.useEffect(() => {
    if (route.params?.initialProjectId) {
      const projectId = route.params.initialProjectId;
      // Delay to allow tab navigation to settle
      setTimeout(() => {
        navigation.navigate('ProjectDashboard', { projectId });
      }, 100);
    }
  }, [route.params?.initialProjectId, navigation]);

  const readinessFor = (projectId: string) => {
    const project = projects.find((p) => p.project_id === projectId);
    if (!project) return { readiness_score: 0 };
    return computeReadiness({
      project,
      review: getReviewForProject(projectId),
      projectTasks: getTasksForProject(projectId),
      projectBudget: getBudgetForProject(projectId),
    });
  };

  const handleProjectSelect = useCallback(
    (projectId: string) => {
      setIsLoading(true);
      // Delay slightly to show loading state
      setTimeout(() => {
        navigation.navigate('ProjectDashboard', { projectId });
        setIsLoading(false);
      }, 200);
    },
    [navigation]
  );

  const ProjectListItem = ({ project }: { project: Project }) => {
    const character = getCharacterById(project.character_id);
    const variant = getVariantById(project.variant_id);
    const readiness = readinessFor(project.project_id).readiness_score;
    const pct = Math.round(readiness * 100);

    // Get linked event info
    const linkedEvent = project.linked_event_id
      ? events.find((e) => e.id === project.linked_event_id)
      : null;
    const daysUntilEvent = linkedEvent
      ? daysBetween(today, linkedEvent.start_date)
      : null;

    return (
      <StandardCard
        key={project.project_id}
        style={styles.projectCard}
        onPress={isLoading ? undefined : () => handleProjectSelect(project.project_id)}
      >
        <View style={styles.projectHeader}>
          <View style={styles.projectMeta}>
            <Text style={styles.projectName} numberOfLines={1}>
              {project.project_name}
            </Text>
            <Text style={styles.projectSub} numberOfLines={1}>
              {character?.character_name ?? 'Unknown character'}
              {variant ? ` · ${variant.variant_name}` : ''}
            </Text>
            {linkedEvent ? (
              <View style={styles.eventInfo}>
                <Ionicons
                  name="calendar-outline"
                  size={14}
                  color={themeColors.primary}
                />
                <Text style={styles.eventText} numberOfLines={1}>
                  {linkedEvent.name} · {linkedEvent.start_date}
                  {daysUntilEvent !== null && daysUntilEvent >= 0 ? (
                    <Text
                      style={[
                        styles.eventCountdown,
                        daysUntilEvent <= 7
                          ? { color: themeColors.error }
                          : null,
                      ]}
                    >
                      {' '}
                      · {formatCountdown(linkedEvent.start_date, today)}
                      {daysUntilEvent > 0 ? ' away' : ''}
                    </Text>
                  ) : null}
                </Text>
              </View>
            ) : null}
          </View>
          <StatusBadge
            status={badgeStatusFor(project.status)}
            label={project.status}
          />
        </View>

        <View style={styles.readinessRow}>
          <Text style={styles.readinessLabel}>Readiness</Text>
          <Text style={styles.readinessValue}>{pct}%</Text>
        </View>
        <View style={styles.barTrack}>
          <View
            style={[
              styles.barFill,
              {
                width: `${pct}%`,
                backgroundColor:
                  readiness >= 0.6
                    ? themeColors.success
                    : readiness >= 0.3
                    ? themeColors.warning
                    : themeColors.error,
              },
            ]}
          />
        </View>

        <View style={styles.projectFooter}>
          <Text style={[styles.viewHint, { color: themeColors.primary }]}>
            Start planning
          </Text>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={themeColors.primary}
          />
        </View>
      </StandardCard>
    );
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: themeColors.backgroundLight }]}
      contentContainerStyle={styles.content}
    >
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={themeColors.primary} />
        </View>
      )}

      <View style={styles.header}>
        <Text style={[styles.title, { color: themeColors.text }]}>
          Your Projects
        </Text>
        <Text style={[styles.subtitle, { color: themeColors.textSecondary }]}>
          Select a project to plan and organize your cosplay
        </Text>
      </View>

      {userProjects.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons
            name="folder-open-outline"
            size={48}
            color={themeColors.textDisabled}
          />
          <Text style={[styles.emptyTitle, { color: themeColors.text }]}>
            No projects yet
          </Text>
          <Text
            style={[styles.emptySub, { color: themeColors.textSecondary }]}
          >
            Create a project from the Home tab to start planning a cosplay.
          </Text>
        </View>
      ) : (
        <>
          {/* Active Projects */}
          {activeProjects.length > 0 && (
            <View style={styles.section}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: themeColors.textSecondary },
                ]}
              >
                Active
              </Text>
              {activeProjects.map((project) => (
                <ProjectListItem key={project.project_id} project={project} />
              ))}
            </View>
          )}

          {/* Other Projects */}
          {otherProjects.length > 0 && (
            <View style={styles.section}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: themeColors.textSecondary },
                ]}
              >
                Other
              </Text>
              {otherProjects.map((project) => (
                <ProjectListItem key={project.project_id} project={project} />
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.caption,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: {
    ...typography.h3,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptySub: {
    ...typography.body,
    textAlign: 'center',
  },
  projectCard: {
    marginBottom: spacing.md,
  },
  projectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  projectMeta: {
    flex: 1,
    marginRight: spacing.md,
  },
  projectName: {
    ...typography.body,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  projectSub: {
    ...typography.caption,
  },
  eventInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  eventText: {
    ...typography.caption,
    marginLeft: spacing.xs,
    flex: 1,
  },
  eventCountdown: {
    fontWeight: '700',
  },
  readinessRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  readinessLabel: {
    ...typography.caption,
  },
  readinessValue: {
    ...typography.caption,
    fontWeight: '700',
  },
  barTrack: {
    height: 6,
    borderRadius: borderRadius.md,
    backgroundColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  barFill: {
    height: '100%',
    borderRadius: borderRadius.md,
  },
  projectFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  viewHint: {
    ...typography.caption,
    fontWeight: '600',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    zIndex: 100,
  },
});
