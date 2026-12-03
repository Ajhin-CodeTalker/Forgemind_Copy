/** My Items: one scrollable inventory page, with a fixed add action. */
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, TextInput, useWindowDimensions, StyleSheet, FlatList, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../components';
import { CrossPlatformImage } from '../../components/CrossPlatformImage';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { useOwnedAttire } from '../../contexts/OwnedAttireContext';
import { OwnedAttire, AttireCategory, AvailabilityStatus } from '../../types/owned-attire';
import { getOwnedItemPhotoUri } from '../../utils/photoUtils';
import { displayColorWords, ownedItemLabel } from '../../utils/itemIdentity';
import { inventoryPage } from '../../utils/inventoryPagination';

interface OwnedItemDashboardProps { onAddItem: () => void; onOpenItem: (attireId: string) => void }
type StatusFilter = 'all' | AvailabilityStatus;
type Sort = 'recent' | 'oldest' | 'az' | 'za' | 'category' | 'condition';
const sorts: { key: Sort; label: string }[] = [
  { key: 'recent', label: 'Recent' }, { key: 'oldest', label: 'Oldest' },
  { key: 'az', label: 'A–Z' }, { key: 'za', label: 'Z–A' },
  { key: 'category', label: 'Category' }, { key: 'condition', label: 'Condition' },
];
const statusFilters: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'All statuses' }, { key: 'free', label: 'Owned' }, { key: 'committed', label: 'Committed' },
];
const categoryIcons: Record<AttireCategory, keyof typeof Ionicons.glyphMap> = {
  wig: 'person-outline', top: 'shirt-outline', bottom: 'body-outline', footwear: 'footsteps-outline',
  accessory: 'glasses-outline', fabric: 'cut-outline', material: 'construct-outline', other: 'cube-outline',
};
const categoryLabels: Record<AttireCategory, string> = {
  wig: 'Wigs', top: 'Tops', bottom: 'Bottoms', footwear: 'Footwear', accessory: 'Accessories',
  fabric: 'Fabric', material: 'Materials', other: 'Other',
};

export const OwnedItemDashboard: React.FC<OwnedItemDashboardProps> = ({ onAddItem, onOpenItem }) => {
  const { items, isLoaded, isOffline, loadError, refreshItems } = useOwnedAttire();
  const refreshItemsRef = useRef(refreshItems);
  refreshItemsRef.current = refreshItems;
  useFocusEffect(useCallback(() => {
    void refreshItemsRef.current().catch(error => console.warn('Failed to refresh inventory:', error));
  }, []));
  const { width: windowWidth } = useWindowDimensions();
  const [containerWidth, setContainerWidth] = useState(0);
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [sort, setSort] = useState<Sort>('recent');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | AttireCategory>('all');
  const [colorFilter, setColorFilter] = useState('all');
  const [page, setPage] = useState(1);
  const width = containerWidth || windowWidth;
  const columns = view === 'list' ? 1 : width >= 900 ? 4 : width >= 600 ? 3 : 2;
  const cardWidth = Math.max(0, Math.floor((width - 2 * spacing.md - columns * 8) / columns));
  const availableTypes = useMemo(() => Array.from(new Set(items.map(item => item.auto_categorized_type))).sort(), [items]);
  const availableColors = useMemo(() => Array.from(new Set(items.map(item => (item.auto_categorized_color || '').trim().toLowerCase()).filter(color => color && color !== 'unclear'))).sort(), [items]);
  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return items.filter(item => {
      if (term && ![item.original_input_text, item.auto_categorized_type, item.auto_categorized_color, item.auto_categorized_style, item.notes].some(value => (value || '').toLocaleLowerCase().includes(term))) return false;
      if (statusFilter !== 'all' && item.availability_status !== statusFilter) return false;
      if (typeFilter !== 'all' && item.auto_categorized_type !== typeFilter) return false;
      return colorFilter === 'all' || (item.auto_categorized_color || '').trim().toLowerCase() === colorFilter;
    }).sort((a, b) => {
      let result = 0;
      if (sort === 'az' || sort === 'za') result = ownedItemLabel(a).localeCompare(ownedItemLabel(b)) * (sort === 'az' ? 1 : -1);
      else if (sort === 'category') result = a.auto_categorized_type.localeCompare(b.auto_categorized_type) || ownedItemLabel(a).localeCompare(ownedItemLabel(b));
      else if (sort === 'condition') result = b.condition_rating - a.condition_rating;
      else if (sort === 'oldest') result = (Date.parse(a.created_at) || 0) - (Date.parse(b.created_at) || 0);
      else result = (Date.parse(b.updated_at || b.created_at) || 0) - (Date.parse(a.updated_at || a.created_at) || 0);
      return result || a.attire_id.localeCompare(b.attire_id);
    });
  }, [items, search, statusFilter, typeFilter, colorFilter, sort]);
  const current = inventoryPage(filtered, page);
  const clearFilters = statusFilter !== 'all' || typeFilter !== 'all' || colorFilter !== 'all' || !!search.trim();
  const reset = () => { setStatusFilter('all'); setTypeFilter('all'); setColorFilter('all'); setSearch(''); setPage(1); };

  const chip = (label: string, selected: boolean, onPress: () => void, accessibilityLabel: string) => (
    <TouchableOpacity key={accessibilityLabel} accessibilityRole="button" accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }} onPress={onPress} style={[styles.chip, selected && styles.chipActive]}>
      <Text style={[styles.chipText, selected && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
  const renderItem = ({ item }: { item: OwnedAttire }) => {
    const photoUri = item.photo_urls?.map(getOwnedItemPhotoUri).find((uri): uri is string => !!uri) ?? null;
    const grid = view === 'grid';
    const wearInfo = item.kind === 'set' && (item.pieces?.length ?? 0) >= 2 
      ? `Set, ${item.pieces?.length} pieces` 
      : item.kind === 'single' 
        ? 'Single item' 
        : 'Not sure, please confirm';
    return <TouchableOpacity testID="inventory-card" accessibilityRole="button" accessibilityLabel={`Open item ${ownedItemLabel(item)}`}
      style={[styles.itemCard, grid ? { width: cardWidth, height: cardWidth / 1.4 + 120 } : styles.listCard]} activeOpacity={0.7} onPress={() => onOpenItem(item.attire_id)}>
      <View style={[styles.thumbWrap, grid ? styles.gridThumb : styles.listThumb]}>
        <CrossPlatformImage uri={photoUri} itemName={ownedItemLabel(item)} style={styles.thumbImage} resizeMode="contain"
          fallbackIcon={item.photo_urls?.some(uri => !!uri) ? <Text style={styles.unavailable}>Photo unavailable</Text> : <Ionicons name={categoryIcons[item.auto_categorized_type] ?? 'cube-outline'} size={28} color={colors.primary} />} />
      </View>
      <View style={styles.itemBody}>
        <Text style={styles.itemTitle} numberOfLines={2} ellipsizeMode="tail">{ownedItemLabel(item)}</Text>
        <Text style={styles.itemMeta} numberOfLines={1}>{categoryLabels[item.auto_categorized_type] ?? item.auto_categorized_type}</Text>
        <Text style={styles.itemMeta} numberOfLines={1}>{wearInfo}</Text>
        <Text style={styles.itemMeta} numberOfLines={1}>Condition {item.condition_rating}/5</Text>
        {item.received_origin ? <Text style={styles.itemMeta}>Received via {item.received_origin.reason === 'trade' ? 'trade' : 'purchase'}, {new Date(item.received_origin.received_at).toLocaleDateString()}</Text> : null}
        <Text style={styles.itemStatus} numberOfLines={1}>{item.availability_status === 'free' ? 'Owned' : item.availability_status === 'committed' ? 'Committed' : item.availability_status}</Text>
      </View>
    </TouchableOpacity>;
  };
  const header = <View style={styles.header}>
    <Text style={styles.headerTitle}>My Items</Text>
    <TextInput accessibilityLabel="Search inventory" placeholder="Search items, color, or description" value={search}
      onChangeText={value => { setSearch(value); setPage(1); }} style={styles.searchInput} />
    <Text style={styles.sectionLabel}>Category</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontal} contentContainerStyle={styles.chipRow}>
      {chip('All items', typeFilter === 'all', () => { setTypeFilter('all'); setPage(1); }, 'Category all')}
      {availableTypes.map(type => chip(categoryLabels[type] ?? type, typeFilter === type, () => { setTypeFilter(type); setPage(1); }, `Category ${type}`))}
    </ScrollView>
    <Text style={styles.sectionLabel}>Sort and view</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontal} contentContainerStyle={styles.chipRow}>
      {sorts.map(option => chip(option.label, sort === option.key, () => { setSort(option.key); setPage(1); }, `Sort ${option.label}`))}
      {(['grid', 'list'] as const).map(mode => chip(mode === 'grid' ? 'Grid' : 'List', view === mode, () => setView(mode), `${mode} view`))}
    </ScrollView>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontal} contentContainerStyle={styles.chipRow}>
      {statusFilters.map(option => chip(option.label, statusFilter === option.key, () => { setStatusFilter(option.key); setPage(1); }, `Status ${option.label}`))}
    </ScrollView>
    <Text style={styles.sectionLabel}>Color (scroll for more)</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator style={styles.horizontal} contentContainerStyle={styles.chipRow}>
      {availableColors.map(color => chip(displayColorWords(color), colorFilter === color, () => { setColorFilter(colorFilter === color ? 'all' : color); setPage(1); }, `Color ${displayColorWords(color)}`))}
    </ScrollView>
    {isOffline ? <Text style={styles.offline}>Showing saved items. The inventory service is unavailable.</Text> : null}
    {loadError ? <View><Text accessibilityRole="alert" style={styles.offline}>{loadError}</Text><Button title="Retry" onPress={() => { void refreshItems().catch(() => {}); }} /></View> : null}
    <View style={styles.countRow}>
      <Text accessibilityLiveRegion="polite" style={styles.countText}>{filtered.length} {filtered.length === 1 ? 'item' : 'items'}</Text>
      {clearFilters ? <TouchableOpacity accessibilityRole="button" onPress={reset}><Text style={styles.clearText}>Clear filters</Text></TouchableOpacity> : null}
    </View>
  </View>;
  const footer = <View style={styles.pagination}>
    <Text accessibilityLiveRegion="polite" style={styles.pageSummary}>Showing {current.start}–{current.end} of {current.total} items</Text>
    <View style={styles.pageControls}>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Previous page" accessibilityState={{ disabled: current.page <= 1 }} disabled={current.page <= 1} onPress={() => setPage(current.page - 1)} style={[styles.pageButton, current.page <= 1 && styles.disabled]}><Text style={styles.pageButtonText}>Previous</Text></TouchableOpacity>
      <Text accessibilityLiveRegion="polite" style={styles.pageText}>Page {current.page} of {current.pages}</Text>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Next page" accessibilityState={{ disabled: current.page >= current.pages }} disabled={current.page >= current.pages} onPress={() => setPage(current.page + 1)} style={[styles.pageButton, current.page >= current.pages && styles.disabled]}><Text style={styles.pageButtonText}>Next</Text></TouchableOpacity>
    </View>
  </View>;
  return <View style={styles.container} onLayout={event => setContainerWidth(event.nativeEvent.layout.width)}>
    <FlatList key={`${view}:${columns}`} style={styles.list} data={current.items} numColumns={columns}
      keyExtractor={item => item.attire_id} renderItem={renderItem} ListHeaderComponent={header} ListFooterComponent={footer}
      ListEmptyComponent={!isLoaded ? <ActivityIndicator style={styles.emptyState} color={colors.primary} /> : loadError ? null : <View style={styles.emptyState}><Ionicons name={clearFilters ? 'funnel-outline' : 'shirt-outline'} size={36} color={colors.textDisabled} /><Text style={styles.emptyTitle}>{clearFilters ? 'No items match the filters' : 'No owned items yet'}</Text><Text style={styles.emptySub}>{clearFilters ? 'Try clearing your filters.' : 'Log your first item to start your inventory.'}</Text></View>}
      contentContainerStyle={styles.listContent} keyboardShouldPersistTaps="handled" />
    <View style={styles.addButtonWrap}><Button sentenceCase title="Log an owned item" variant="primary" fullWidth onPress={onAddItem} /></View>
  </View>;
};

const styles = StyleSheet.create({
  container: { flex: 1, minWidth: 0, backgroundColor: colors.backgroundLight },
  list: { flex: 1, minHeight: 0 },
  listContent: { paddingHorizontal: spacing.md, paddingBottom: spacing.lg, flexGrow: 1 },
  header: { paddingHorizontal: 4, paddingTop: spacing.md, minWidth: 0 },
  headerTitle: { ...typography.h3, color: colors.textPrimary },
  searchInput: { marginTop: spacing.sm, minHeight: 44, paddingHorizontal: spacing.md, borderColor: colors.border, borderWidth: 1, borderRadius: borderRadius.md, color: colors.textPrimary },
  sectionLabel: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.sm, fontWeight: '600' },
  horizontal: { flexGrow: 0, maxWidth: '100%' },
  chipRow: { flexDirection: 'row', gap: spacing.xs, paddingVertical: spacing.xs, paddingRight: spacing.md },
  chip: { minHeight: 40, justifyContent: 'center', paddingVertical: spacing.xs, paddingHorizontal: spacing.md, borderRadius: borderRadius.full, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.caption, color: colors.textSecondary, fontWeight: '600' },
  chipTextActive: { color: colors.backgroundLight },
  offline: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
  countRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm, marginBottom: spacing.sm },
  countText: { ...typography.body, color: colors.textPrimary, fontWeight: '600' },
  clearText: { ...typography.caption, color: colors.primary, fontWeight: '600' },
  itemCard: { marginHorizontal: 4, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.lg, backgroundColor: colors.backgroundLight, overflow: 'hidden' },
  listCard: { flex: 1, flexDirection: 'row', minHeight: 112 },
  thumbWrap: { backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  gridThumb: { width: '100%', aspectRatio: 1.4 },
  listThumb: { width: 96, alignSelf: 'stretch' },
  thumbImage: { width: '100%', height: '100%' },
  unavailable: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  itemBody: { minWidth: 0, flex: 1, padding: spacing.sm, justifyContent: 'center' },
  itemTitle: { ...typography.body, color: colors.textPrimary, fontWeight: '700' },
  itemMeta: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  itemStatus: { ...typography.caption, color: colors.primary, fontWeight: '600', marginTop: 2 },
  pagination: { paddingHorizontal: 4, paddingTop: spacing.sm, paddingBottom: spacing.md },
  pageSummary: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  pageControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs, marginTop: spacing.sm },
  pageButton: { minHeight: 44, minWidth: 75, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.sm, borderWidth: 1, borderColor: colors.primary, borderRadius: borderRadius.md },
  pageButtonText: { ...typography.caption, color: colors.primary, fontWeight: '600' },
  pageText: { ...typography.caption, color: colors.textPrimary, flexShrink: 1, textAlign: 'center' },
  disabled: { opacity: 0.4 },
  emptyState: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  emptyTitle: { ...typography.body, color: colors.textPrimary, fontWeight: '700', marginTop: spacing.sm, textAlign: 'center' },
  emptySub: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs, textAlign: 'center' },
  addButtonWrap: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.backgroundLight },
});
