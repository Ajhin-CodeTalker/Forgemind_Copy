/**
 * ForgeMind - Projects List (Home) Screen (FE-4 / FLOW-2b)
 * Single "My Projects" section showing both:
 * - Device-side projects with brief_status: 'needs_character' (chip shown)
 * - Full projects with character_id and variant_id
 * Migrates existing briefs to projects on mount (safe to run multiple times).
 */

import React, { useCallback, useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { StandardCard, Button, StatusBadge, ConfirmationModal } from '../../components';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { useUser } from '../../contexts/UserContext';
import { useSelection } from '../../contexts/SelectionContext';
import { useProjects } from '../../contexts/ProjectsContext';
import { useEvents } from '../../contexts/EventsContext';
import { useMeetups } from '../../contexts/MeetupsContext';
import { getCharacterById, getVariantById } from '../../data';
import { computeReadiness } from '../../utils/readiness';
import { Project, ProjectStatus } from '../../types/projects';
import { daysBetween, formatCountdown, getTodayLocal } from '../../utils/dateHelpers';
import { migrateBriefsToProjects } from '../../utils/migrateBriefsToProjects';
import { MAX_CARDS_INITIAL } from '../../config/displayLimits';
import {DeleteProjectAction} from '../../components/DeleteProjectAction';

interface ProjectsScreenProps {
  onStartProject: () => void;
  onBrowseCharacters: () => void;
  onOpenProject: (projectId: string) => void;
  onOpenContests: () => void;
  onOpenCalendar: () => void;
  onOpenMeetups: (eventId: string) => void;
  onOpenInviteMeetups?: () => void;
  onStartBrief?: () => void;
  onSeeAllProjects?: () => void;
  onOpenItems?: () => void;
}

const badgeStatusFor = (status: ProjectStatus): 'pending' | 'active' | 'completed' | 'cancelled' => {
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

const statusChipLabel = (briefStatus?: Project['brief_status']): string | null => {
  if (!briefStatus) return null;
  switch (briefStatus) {
    case 'needs_character':
      return 'Needs a character';
    case 'character_chosen':
      return 'Character chosen';
    case 'look_confirmed':
      return 'Look confirmed';
    default:
      return null;
  }
};

export const ProjectsScreen: React.FC<ProjectsScreenProps> = ({
  onStartProject,
  onBrowseCharacters,
  onOpenProject,
  onOpenContests,
  onOpenCalendar,
  onOpenMeetups,
  onOpenInviteMeetups,
  onStartBrief,
  onSeeAllProjects,
  onOpenItems,
}) => {
  const { user } = useUser();
  const { selection } = useSelection();
  const { projects, getTasksForProject, getBudgetForProject, getReviewForProject } = useProjects();
  const { events } = useEvents();
  const { meetups } = useMeetups();
  const today = getTodayLocal();
  
  const [migrationDone, setMigrationDone] = useState(false);
  const [migrationMessage, setMigrationMessage] = useState<string | null>(null);

  // FLOW-2b: Run migration once on mount
  useEffect(() => {
    let active = true;
    if (!user?.email || migrationDone) return;
    
    migrateBriefsToProjects(user.email)
      .then(result => {
        if (!active) return;
        if (result.projectsCreated > 0) {
          setMigrationMessage(`Migrated ${result.projectsCreated} brief${result.projectsCreated === 1 ? '' : 's'} to projects`);
          setTimeout(() => setMigrationMessage(null), 5000);
        }
        setMigrationDone(true);
      })
      .catch(() => {
        if (!active) return;
        setMigrationDone(true);
      });
    
    return () => { active = false; };
  }, [user?.email, migrationDone]);

  const currentUserProjects = user
    ? projects.filter(project => project.user_id === user.email)
    : [];

  const upcomingProjectEvents = currentUserProjects
    .flatMap(project => {
      const event = project.linked_event_id
        ? events.find(candidate => candidate.id === project.linked_event_id)
        : undefined;

      return event ? [{ project, event }] : [];
    })
    .filter(({ event }) =>
      event.status === 'confirmed' && (event.end_date || event.start_date) >= today
    )
    .sort((a, b) => a.event.start_date.localeCompare(b.event.start_date))
    .slice(0, 3);

  const readinessFor = (project: Project) =>
    computeReadiness({
      project, review: getReviewForProject(project.project_id),
      projectTasks: getTasksForProject(project.project_id),
      projectBudget: getBudgetForProject(project.project_id),
    });

  // Meetup headcount per event, derived from the shared MeetupsContext so this
  // card and the meetup screen can never disagree.
  const meetupCountFor = (eventId: string) =>
    meetups.filter((meetup) => meetup.event_id === eventId).length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.greeting}>
        <Text style={styles.greetingText}>Welcome back,</Text>
        <Text style={styles.nameText}>{user?.display_name ?? 'Cosplayer'}</Text>
      </View>

      {upcomingProjectEvents.length > 0 ? (
        <>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Upcoming Events</Text>
          </View>

          {upcomingProjectEvents.map(({ project, event }) => {
            const daysUntil = daysBetween(today, event.start_date);
            const isPast = daysUntil < 0;
            const isToday = daysUntil === 0;
            const isSoon = daysUntil <= 7 && daysUntil > 0;

            return (
              <StandardCard
                key={`${project.project_id}-${event.id}`}
                style={styles.eventCard}
                onPress={() => onOpenProject(project.project_id)}
              >
                <View style={styles.eventHeader}>
                  <View style={styles.eventIconWrap}>
                    <Ionicons name="calendar" size={20} color={colors.primary} />
                  </View>
                  <View style={styles.communityEventInfo}>
                    <Text style={styles.eventTitle} numberOfLines={1}>
                      {event.name}
                    </Text>
                    <Text style={styles.eventOrganizer} numberOfLines={1}>
                      Project: {project.project_name}
                    </Text>
                    <Text style={styles.eventLocation} numberOfLines={1}>
                      {event.venue_name}{event.city ? `, ${event.city}` : ''}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.eventDateRow}>
                  <Text style={styles.eventDate}>
                    {event.start_date}
                    {event.end_date && ` - ${event.end_date}`}
                  </Text>
                  {!isPast && (
                    <Text style={[
                      styles.eventCountdownBadge,
                      isToday && styles.eventCountdownToday,
                      isSoon && styles.eventCountdownSoon,
                    ]}>
                      {formatCountdown(event.start_date, today)}
                    </Text>
                  )}
                </View>

                {/* FE-7 Step 5: entry point into the event's meetups */}
                <TouchableOpacity
                  style={styles.meetupButton}
                  onPress={() => onOpenMeetups(event.id)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="people-outline" size={15} color={colors.primary} />
                  <Text style={styles.meetupButtonText}>
                    {meetupCountFor(event.id) === 0
                      ? 'Propose a meetup'
                      : `${meetupCountFor(event.id)} meetup${meetupCountFor(event.id) === 1 ? '' : 's'}`}
                  </Text>
                </TouchableOpacity>
              </StandardCard>
            );
          })}
        </>
      ) : null}

      {/* FLOW-2b: Start a new project button */}
      {onStartBrief ? (
        <Button 
          title="Start a new project" 
          variant="primary" 
          fullWidth 
          onPress={onStartBrief} 
        />
      ) : null}

      {/* Migration message */}
      {migrationMessage ? (
        <View style={styles.migrationMessage}>
          <Text style={styles.migrationMessageText}>{migrationMessage}</Text>
        </View>
      ) : null}

      {/* FLOW-2b: Single "My Projects" section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>My Projects</Text>
        {currentUserProjects.length > 0 ? (
          <Text style={styles.sectionCount}>{currentUserProjects.length}</Text>
        ) : null}
      </View>

      {currentUserProjects.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="folder-open-outline" size={36} color={colors.textDisabled} />
          <Text style={styles.emptyTitle}>No projects yet</Text>
          <Text style={styles.emptySub}>
            Start a new project brief and choose a character to begin.
          </Text>
        </View>
      ) : (
        <>
          {currentUserProjects.slice(0, MAX_CARDS_INITIAL).map((project) => {
            const character = project.character_id ? getCharacterById(project.character_id) : undefined;
            const variant = project.variant_id ? getVariantById(project.variant_id) : undefined;
            const readiness = readinessFor(project).readiness_score;
            const pct = Math.round(readiness * 100);
            
            // FLOW-2b: Show brief status chip
            const chipLabel = statusChipLabel(project.brief_status);
            
            // Get linked event info
            const linkedEvent = project.linked_event_id ? events.find(e => e.id === project.linked_event_id) : null;
            const daysUntilEvent = linkedEvent ? daysBetween(today, linkedEvent.start_date) : null;

            return (
              <View key={project.project_id}><StandardCard style={styles.projectCard} onPress={() => onOpenProject(project.project_id)}>
                <View style={[styles.projectHeader,{paddingRight:44}]}>
                  <View style={styles.projectMeta}>
                    <View style={styles.projectTitleRow}>
                      <Text style={styles.projectName} numberOfLines={1}>
                        {project.project_name}
                      </Text>
                      {chipLabel ? (
                        <View style={styles.briefStatusChip}>
                          <Text style={styles.briefStatusChipText} numberOfLines={1}>
                            {chipLabel}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.projectSub} numberOfLines={1}>
                      {character?.character_name ?? (project.brief_status ? 'Character not chosen' : 'Unknown character')}
                      {variant ? ` · ${variant.variant_name}` : ''}
                    </Text>
                    {linkedEvent ? (
                      <View style={styles.eventInfo}>
                        <Ionicons name="calendar-outline" size={14} color={colors.primary} />
                        <Text style={styles.eventText} numberOfLines={1}>
                          {linkedEvent.name} · {linkedEvent.start_date}
                          {daysUntilEvent !== null && daysUntilEvent >= 0 ? (
                            <Text style={[styles.eventCountdown, daysUntilEvent <= 7 ? { color: colors.error } : null]}>
                              {' '}· {formatCountdown(linkedEvent.start_date, today)}{daysUntilEvent > 0 ? ' away' : ''}
                            </Text>
                          ) : null}
                        </Text>
                      </View>
                    ) : null}
                    {/* FLOW-2b: Show deadline on its own line */}
                    {project.target_completion_date ? (
                      <View style={styles.deadlineRow}>
                        <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
                        <Text style={styles.deadlineText}>
                          Deadline: {project.target_completion_date}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <StatusBadge status={badgeStatusFor(project.status)} label={project.status} />
                </View>

                {/* Only show readiness for projects with character */}
                {project.character_id ? (
                  <>
                    <View style={styles.readinessRow}>
                      <Text style={styles.readinessLabel}>Readiness</Text>
                      <Text style={styles.readinessValue}>{pct}%</Text>
                    </View>
                    <View style={styles.barTrack}>
                      <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: readiness >= 0.6 ? colors.success : readiness >= 0.3 ? colors.warning : colors.error }]} />
                    </View>
                  </>
                ) : null}

                <View style={styles.projectFooter}>
                  <Text style={styles.viewHint}>
                    {project.brief_status === 'needs_character' ? 'Choose character' : 'Open dashboard'}
                  </Text>
                  <Ionicons name="chevron-forward" size={18} color={colors.primary} />
                </View>
              </StandardCard><View style={{position:'absolute',right:8,top:8}}><DeleteProjectAction project={project} onOpen={()=>onOpenProject(project.project_id)}/></View></View>
            );
          })}
          {currentUserProjects.length > MAX_CARDS_INITIAL && onSeeAllProjects ? (
            <Button 
              title={`See all (${currentUserProjects.length})`} 
              variant="tertiary" 
              fullWidth 
              onPress={onSeeAllProjects} 
            />
          ) : null}
        </>
      )}
      
      <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Explore & resources</Text></View>
      {/* Contests Entry Point Card */}
      <TouchableOpacity onPress={onOpenContests} activeOpacity={0.7}>
        <StandardCard style={styles.contestsCard}>
          <View style={styles.contestsRow}>
            <Ionicons name="trophy" size={24} color={colors.primary} />
            <View style={styles.contestsText}>
              <Text style={styles.contestsTitle}>Contest Events</Text>
              <Text style={styles.contestsSubtitle}>View and opt into contest competitions</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </View>
        </StandardCard>
      </TouchableOpacity>

      {/* Community Calendar Entry Point Card */}
      <TouchableOpacity onPress={onOpenCalendar} activeOpacity={0.7}>
        <StandardCard style={styles.contestsCard}>
          <View style={styles.contestsRow}>
            <Ionicons name="calendar" size={24} color={colors.primary} />
            <View style={styles.contestsText}>
              <Text style={styles.contestsTitle}>Community Events</Text>
              <Text style={styles.contestsSubtitle}>Discover upcoming cons and cosplay events</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </View>
        </StandardCard>
      </TouchableOpacity>

      {/* Characters Entry Point Card */}
      <TouchableOpacity onPress={onBrowseCharacters} activeOpacity={0.7}>
        <StandardCard style={styles.contestsCard}>
          <View style={styles.contestsRow}>
            <Ionicons name="people" size={24} color={colors.primary} />
            <View style={styles.contestsText}>
              <Text style={styles.contestsTitle}>Characters</Text>
              <Text style={styles.contestsSubtitle}>Browse and create character references</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </View>
        </StandardCard>
      </TouchableOpacity>

      {/* My Items Entry Point Card */}
      {onOpenItems && (
        <TouchableOpacity onPress={onOpenItems} activeOpacity={0.7}>
          <StandardCard style={styles.contestsCard}>
            <View style={styles.contestsRow}>
              <Ionicons name="shirt" size={24} color={colors.primary} />
              <View style={styles.contestsText}>
                <Text style={styles.contestsTitle}>My Items</Text>
                <Text style={styles.contestsSubtitle}>View and manage your owned garments</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </View>
          </StandardCard>
        </TouchableOpacity>
      )}

      {/* Invite Meetups Entry Point Card */}
      {onOpenInviteMeetups && (
        <TouchableOpacity onPress={onOpenInviteMeetups} activeOpacity={0.7}>
          <StandardCard style={styles.contestsCard}>
            <View style={styles.contestsRow}>
              <Ionicons name="qr-code" size={24} color={colors.primary} />
              <View style={styles.contestsText}>
                <Text style={styles.contestsTitle}>Invite Meetups</Text>
                <Text style={styles.contestsSubtitle}>Create or join casual meetups with QR codes</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </View>
          </StandardCard>
        </TouchableOpacity>
      )}


      {/* Delete confirmation message - REMOVED (no longer delete briefs from here) */}
      
      {/* Delete confirmation modal - REMOVED */}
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
  greeting: {
    marginBottom: spacing.xl,
  },
  greetingText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  nameText: {
    ...typography.h1,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  contestsCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  contestsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  contestsText: {
    flex: 1,
  },
  contestsTitle: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs / 2,
  },
  contestsSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  startCard: {
    marginBottom: spacing.xl,
  },
  startHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  startIconWrap: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startTextWrap: {
    flex: 1,
  },
  startLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  startCharacter: {
    ...typography.h3,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  startVariant: {
    ...typography.body,
    color: colors.primary,
    marginTop: 2,
  },
  startEmptyWrap: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  startEmptyTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginTop: spacing.md,
  },
  startEmptySub: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  sectionCount: {
    ...typography.bodyLarge,
    color: colors.textSecondary,
  },
  eventCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  eventHeader: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  eventIconWrap: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  communityEventInfo: {
    flex: 1,
  },
  eventTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  eventOrganizer: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  eventLocation: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  eventDateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  eventDate: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  eventCountdownBadge: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.sm,
  },
  eventCountdownToday: {
    backgroundColor: colors.success,
    color: colors.backgroundLight,
  },
  eventCountdownSoon: {
    backgroundColor: colors.warning,
    color: colors.backgroundLight,
  },
  meetupButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary + '15',
  },
  meetupButtonText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.primary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginTop: spacing.md,
  },
  emptySub: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: spacing.lg,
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
  projectCard: {
    marginBottom: spacing.md,
    minHeight: 160, // FLOW-2b PART 6: Fixed height for consistent card sizing
  },
  projectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  projectMeta: {
    flex: 1,
  },
  projectTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  projectName: {
    ...typography.h3,
    color: colors.textPrimary,
    flexShrink: 1,
  },
  briefStatusChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    backgroundColor: colors.warning + '20',
    borderRadius: borderRadius.full,
    flexShrink: 0, // FLOW-2b PART 6: Status chip never truncates
  },
  briefStatusChipText: {
    ...typography.caption,
    color: colors.warning,
    fontWeight: '700',
    fontSize: 10,
  },
  projectSub: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  eventInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  eventText: {
    ...typography.caption,
    color: colors.primary,
    flex: 1,
  },
  eventCountdown: {
    ...typography.caption,
    color: colors.warning,
    fontWeight: '600',
  },
  deadlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  deadlineText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  migrationMessage: {
    padding: spacing.md,
    backgroundColor: colors.success + '15',
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  migrationMessageText: {
    ...typography.body,
    color: colors.success,
    textAlign: 'center',
  },
  readinessRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  readinessLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  readinessValue: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  barTrack: {
    height: 8,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    marginTop: spacing.xs,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: borderRadius.full,
  },
  projectFooter: {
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
});
