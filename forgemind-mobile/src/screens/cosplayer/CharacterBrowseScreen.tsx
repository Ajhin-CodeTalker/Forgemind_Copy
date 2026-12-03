/**
 * ForgeMind - Character Browse Screen
 * 
 * Shows user's characters they want to cosplay.
 * Users add their own characters instead of browsing a database.
 * 
 * P1 UPDATE: User-driven character management
 * - Shows UserCharacters (not hardcoded catalog)
 * - Visible action to add a character using the existing form
 * - Tap character → navigate to outfit planning
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUserCharacters } from '../../contexts/UserCharactersContext';
import { useProjects } from '../../contexts/ProjectsContext';
import type { UserCharacter } from '../../types/user-character';
import { characters as catalogCharacters } from '../../data';
import type { Character } from '../../types/catalog';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { ConfirmationModal } from '../../components/ConfirmationModal';

interface CharacterBrowseScreenProps {
  onSelectCharacter: (characterId: string) => void;
  onSelectCustomCharacter?: (customCharacter: { id: string; name: string; series: string; image?: string }) => void;
  navigation?: any;
  briefContext?: {
    briefName: string;
    briefId: string;
  };
  mode?: 'catalog' | 'user' | 'project-picker';
}

const AVATAR_COLORS = [colors.primary, colors.secondary, '#2E7D32', '#E65100', '#9C27B0', '#FF6F00'];

export const CharacterBrowseScreen: React.FC<CharacterBrowseScreenProps> = ({
  onSelectCharacter,
  onSelectCustomCharacter,
  navigation,
  briefContext,
  mode = 'user',
}) => {
  const { characters: userCharacters, isLoaded, loadError, reloadCharacters, deleteCharacter } = useUserCharacters();
  const { projects } = useProjects();
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [characterToDelete, setCharacterToDelete] = useState<UserCharacter | null>(null);
  const [saveError, setSaveError] = useState('');
  useEffect(() => {
    if (!isLoaded) {
      setDeleteModalVisible(false);
      setCharacterToDelete(null);
      setSaveError('');
    }
  }, [isLoaded]);
  
  // Choose data source based on mode
  const isCatalogMode = mode === 'catalog';
  const isProjectPickerMode = mode === 'project-picker';
  const showUserCharacters = mode === 'user' || isProjectPickerMode;
  const showCatalogCharacters = isCatalogMode || isProjectPickerMode;
  const showAddButton = showUserCharacters && typeof navigation?.navigate === 'function';
  const showDeleteButtons = showUserCharacters; // Show delete buttons for user characters
  
  // Check if any project uses this custom character
  const getProjectsUsingCharacter = (characterId: string) => {
    return projects.filter(p => p.custom_character_id === characterId);
  };
  
  const handleDeletePress = (character: UserCharacter) => {
    setCharacterToDelete(character);
    setDeleteModalVisible(true);
  };
  
  const handleConfirmDelete = async () => {
    if (characterToDelete) {
      setSaveError('');
      try {
        await deleteCharacter(characterToDelete.id);
        setDeleteModalVisible(false);
        setCharacterToDelete(null);
      } catch (error) {
        setSaveError((error as Error).message);
      }
    }
  };
  
  const handleCancelDelete = () => {
    setDeleteModalVisible(false);
    setCharacterToDelete(null);
  };
  
  if (showUserCharacters && !isLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading characters...</Text>
      </View>
    );
  }

  if (showUserCharacters && loadError) {
    return <View style={styles.emptyState}>
      <Text accessibilityRole="alert" style={styles.emptyBody}>{loadError}</Text>
      <TouchableOpacity accessibilityRole="button" onPress={reloadCharacters} style={styles.addCharacterAction}>
        <Text style={styles.addCharacterLabel}>Retry loading characters</Text>
      </TouchableOpacity>
    </View>;
  }
  
  const renderCatalogCharacter = ({ item, index }: { item: Character; index: number }) => {
    const avatarColor = AVATAR_COLORS[index % AVATAR_COLORS.length];
    
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => onSelectCharacter(item.character_id)}
        activeOpacity={0.7}
      >
        <View style={styles.row}>
          <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
            <Text style={styles.avatarText}>{item.character_name.charAt(0)}</Text>
          </View>
          <View style={styles.cardBody}>
            <Text style={styles.characterName} numberOfLines={1}>
              {item.character_name}
            </Text>
            <Text style={styles.seriesName} numberOfLines={1}>
              {item.source_media}
            </Text>
            {item.description ? (
              <Text style={styles.description} numberOfLines={2}>
                {item.description}
              </Text>
            ) : null}
          </View>
          <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
        </View>
      </TouchableOpacity>
    );
  };
  
  const renderUserCharacter = ({ item, index }: { item: UserCharacter; index: number }) => {
    const avatarColor = AVATAR_COLORS[index % AVATAR_COLORS.length];
    const displayName = item.variant ? `${item.name} (${item.variant})` : item.name;
    
    return (
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.cardTouchable}
          onPress={() => {
            if (isProjectPickerMode && onSelectCustomCharacter) {
              // For project picker, call the custom character handler with snapshot data
              onSelectCustomCharacter({
                id: item.id,
                name: item.name,
                series: item.series,
                image: item.referencePhotoUrl,
              });
            } else {
              // For normal browsing, use the regular handler
              onSelectCharacter(item.id);
            }
          }}
          activeOpacity={0.7}
        >
          <View style={styles.row}>
            <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
              <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.characterName} numberOfLines={1}>
                {displayName}
              </Text>
              <Text style={styles.seriesName} numberOfLines={1}>
                {item.series}
              </Text>
              <View style={styles.tagsRow}>
                {item.difficulty ? (
                  <View style={styles.difficultyBadge}>
                    <Text style={styles.difficultyText}>{item.difficulty}</Text>
                  </View>
                ) : null}
                {item.targetColors.length > 0 ? (
                  <View style={styles.colorDots}>
                    {item.targetColors.slice(0, 3).map((color, i) => (
                      <View
                        key={i}
                        style={[styles.colorDot, { backgroundColor: color }]}
                      />
                    ))}
                    {item.targetColors.length > 3 ? (
                      <Text style={styles.moreColors}>+{item.targetColors.length - 3}</Text>
                    ) : null}
                  </View>
                ) : null}
              </View>
            </View>
            <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
          </View>
        </TouchableOpacity>
        
        {/* Delete button - show for user characters */}
        {showDeleteButtons ? (
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeletePress(item)}
            activeOpacity={0.7}
          >
            <Ionicons name="trash-outline" size={20} color={colors.error} />
            <Text style={styles.deleteButtonText}>Delete</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };
  
  return (
    <View style={styles.container}>
      {/* FLOW-2: Brief context banner */}
      {briefContext ? (
        <View style={styles.briefBanner}>
          <View style={styles.briefBannerIcon}>
            <Ionicons name="document-text" size={20} color={colors.primary} />
          </View>
          <View style={styles.briefBannerText}>
            <Text style={styles.briefBannerLabel}>Choosing a character for:</Text>
            <Text style={styles.briefBannerName} numberOfLines={1}>
              {briefContext.briefName}
            </Text>
          </View>
        </View>
      ) : null}
      
      {showAddButton && (userCharacters.length > 0 || isProjectPickerMode) ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Add My Character"
          style={styles.addCharacterAction}
          onPress={() => navigation.navigate('CreateCharacter')}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={24} color={colors.backgroundLight} />
          <Text style={styles.addCharacterLabel}>Add My Character</Text>
        </TouchableOpacity>
      ) : null}
      {saveError ? <Text accessibilityRole="alert" style={styles.emptyBody}>{saveError}</Text> : null}

      {isProjectPickerMode ? (
        <SectionList
          sections={[
            { title: 'Catalog', data: catalogCharacters as (Character | UserCharacter)[], type: 'catalog' as 'user' | 'catalog' },
            { title: 'My Characters', data: userCharacters as (Character | UserCharacter)[], type: 'user' as 'user' | 'catalog' },
          ]}
          keyExtractor={(item) => {
            return 'character_id' in item ? item.character_id : (item as UserCharacter).id;
          }}
          renderItem={({ item, index, section }) => {
            if (section.type === 'catalog') {
              return renderCatalogCharacter({ item: item as Character, index });
            } else {
              return renderUserCharacter({ item: item as UserCharacter, index });
            }
          }}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionHeaderText}>{section.title}</Text>
            </View>
          )}
          renderSectionFooter={({ section }) => section.type === 'user' && !userCharacters.length ? (
            <Text style={styles.emptyBody}>No characters yet. Choose Add My Character to create one.</Text>
          ) : null}
          contentContainerStyle={styles.listContent}
          stickySectionHeadersEnabled={false}
        />
      ) : isCatalogMode ? (
        <SectionList
          sections={[{ title: '', data: catalogCharacters as (Character | UserCharacter)[], type: 'catalog' as 'user' | 'catalog' }]}
          keyExtractor={(item) => ('character_id' in item ? item.character_id : (item as UserCharacter).id)}
          renderItem={({ item, index }) => renderCatalogCharacter({ item: item as Character, index })}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="library-outline" size={64} color={colors.textSecondary} />
              <Text style={styles.emptyTitle}>No Catalog Characters</Text>
              <Text style={styles.emptyBody}>
                The character catalog is currently empty.
              </Text>
            </View>
          }
        />
      ) : (
        <SectionList
          sections={[{ title: 'My Characters', data: userCharacters as (Character | UserCharacter)[], type: 'user' as 'user' | 'catalog' }, { title: 'Catalog', data: catalogCharacters as (Character | UserCharacter)[], type: 'catalog' as 'user' | 'catalog' }]}
          keyExtractor={(item) => ('character_id' in item ? item.character_id : (item as UserCharacter).id)}
          renderItem={({ item, index, section }) => section.type === 'catalog' ? renderCatalogCharacter({item:item as Character,index}) : renderUserCharacter({item:item as UserCharacter,index})}
          ListHeaderComponent={!userCharacters.length ? <View style={styles.emptyState}>
            <View style={{padding:16,borderRadius:40,backgroundColor:colors.surface}}><Ionicons name="person-add-outline" size={28} color={colors.primary}/></View>
            <Text style={styles.emptyTitle}>No characters yet</Text>
            <Text style={styles.emptyBody}>Add a character you want to cosplay, or explore the catalog below.</Text>
            {showAddButton ? <TouchableOpacity accessibilityRole="button" accessibilityLabel="Add My Character" style={[styles.addCharacterAction,{alignSelf:'stretch',marginTop:16}]} onPress={()=>navigation.navigate('CreateCharacter')}><Text style={styles.addCharacterLabel}>Add My Character</Text></TouchableOpacity> : null}
          </View> : undefined}
          renderSectionHeader={({section}) => section.data.length ? <Text style={{...typography.h3,padding:18,color:colors.textPrimary}}>{section.title}</Text> : null}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="person-add-outline" size={64} color={colors.textSecondary} />
              <Text style={styles.emptyTitle}>No characters yet</Text>
              <Text style={styles.emptyBody}>
                Choose Add My Character to create a character you want to cosplay.
              </Text>
            </View>
          }
        />
      )}
      
      {/* Delete Confirmation Modal */}
      {characterToDelete ? (
        <ConfirmationModal
          visible={deleteModalVisible}
          title="Delete Character?"
          message={(() => {
            const projectsUsing = getProjectsUsingCharacter(characterToDelete.id);
            const projectText = projectsUsing.length > 0
              ? `\n\nThis character is used in ${projectsUsing.length} project${projectsUsing.length > 1 ? 's' : ''}, but deleting it won't affect ${projectsUsing.length > 1 ? 'those projects' : 'that project'}.`
              : '';
            return `Are you sure you want to delete "${characterToDelete.name}" from ${characterToDelete.series}?${projectText}`;
          })()}
          confirmText="Delete"
          cancelText="Cancel"
          confirmStyle="destructive"
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        >
          {saveError ? <Text accessibilityRole="alert" style={styles.emptyBody}>{saveError}</Text> : null}
        </ConfirmationModal>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLight,
  },
  briefBanner: {
    backgroundColor: colors.primary + '15',
    borderBottomWidth: 1,
    borderBottomColor: colors.primary + '30',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  briefBannerIcon: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  briefBannerText: {
    flex: 1,
  },
  briefBannerLabel: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  briefBannerName: {
    ...typography.body,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 2,
  },
  sectionHeader: {
    backgroundColor: colors.backgroundLight,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionHeaderText: {
    ...typography.h3,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.backgroundLight,
  },
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.sm,
    borderRadius: borderRadius.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardTouchable: {
    padding: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    ...typography.h2,
    color: colors.backgroundLight,
    fontWeight: '700',
  },
  cardBody: {
    flex: 1,
  },
  characterName: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  seriesName: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 2,
  },
  description: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    lineHeight: 16,
  },
  tagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  difficultyBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.primary + '20',
  },
  difficultyText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  colorDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  colorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fff',
  },
  moreColors: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.xs,
  },
  deleteButtonText: {
    ...typography.caption,
    color: colors.error,
    fontWeight: '600',
  },
  listContent: {
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  emptyState: {
    alignItems: 'center',
    padding: 18,
    margin: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  emptyBody: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  addCharacterAction: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  addCharacterLabel: {
    ...typography.body,
    fontWeight: '600',
    color: colors.backgroundLight,
    flexShrink: 1,
  },
});
