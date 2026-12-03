/**
 * ForgeMind - Owned-Attire Detail (FE-5)
 * Full item fields, condition history, edit/delete, and "Commit to Project"
 * (available only when the item is free).
 */

import React, { useState } from 'react';
import { ownedItemLabel } from '../../utils/itemIdentity';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Modal, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Button, TextInputField, TextAreaField, ConditionSlider, DropdownField, ConfirmationModal } from '../../components';
import { CrossPlatformImage } from '../../components/CrossPlatformImage';
import { DateInput } from '../../components/inputs/DateInput';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { getTodayLocal } from '../../utils/dateHelpers';
import { useOwnedAttire } from '../../contexts/OwnedAttireContext';
import { useProjects } from '../../contexts/ProjectsContext';
import {
  AttireCategory,
  FlexibilityTag,
  OwnedAttire,
  InventoryPieceSlot,
} from '../../types/owned-attire';
import { getOwnedItemPhotoUri, hasUsablePhoto } from '../../utils/photoUtils';
import OwnedItemPhotoService from '../../services/OwnedItemPhotoService';
import { matchInventoryTemplate } from '../../utils/inventoryTemplateMatcher';
import { getColorName } from '../../utils/colorNames';
import { getColorFromName } from '../../utils/outfitStore';
import { useUser } from '../../contexts/UserContext';
import { ItemSuggestion } from '../../components/ItemSuggestion';
import { describeItemPhoto } from '../../services/ItemPhotoDescriptionService';
import { suggestDescribedItem, type ItemDescription } from '../../utils/itemSuggestion';

interface OwnedItemDetailProps {
  attireId: string;
  onBack: () => void;
  onEdited: () => void;
}

const TYPES: AttireCategory[] = [
  'wig',
  'top',
  'bottom',
  'footwear',
  'accessory',
  'fabric',
  'material',
  'other',
];

const FLEX_TAGS: FlexibilityTag[] = ['restyle-willing', 'dye-willing', 'as-is-only'];

const formatDisplayDate = (isoDate: string): string => {
  const d = new Date(isoDate + 'T00:00:00');
  if (isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const entryLabel: Record<OwnedAttire['entry_method'], string> = {
  photo: 'Photo',
  text: 'Description',
  voice: 'Voice',
};

export const OwnedItemDetail: React.FC<OwnedItemDetailProps> = ({
  attireId,
  onBack,
  onEdited,
}) => {
  const { getItemById, updateItem, deleteItem, setCommitment, updateSetData, updateAppearance } = useOwnedAttire();
  const { projects } = useProjects();
  const { user } = useUser();

  const item = getItemById(attireId);

  const [editing, setEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showNoProjectsModal, setShowNoProjectsModal] = useState(false);
  const [enlargedPhoto, setEnlargedPhoto] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [setPieces, setSetPieces] = useState(item?.pieces ?? []);
  const [setError, setSetError] = useState('');
  const [editError, setEditError] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [appearanceStatus, setAppearanceStatus] = useState('');
  const [photoConsent, setPhotoConsent] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoDescription, setPhotoDescription] = useState<ItemDescription | null>(null);
  const [photoAnalysisStatus, setPhotoAnalysisStatus] = useState('');
  const pieceSlots: InventoryPieceSlot[] = ['top', 'bottom', 'skirt', 'outer', 'cape', 'feet', 'hands', 'head', 'hair', 'armor', 'band', 'prop'];

  const [type, setType] = useState<AttireCategory>(item?.auto_categorized_type ?? 'other');
  const [itemName, setItemName] = useState(item?.original_input_text ?? '');
  const [color, setColor] = useState(item?.auto_categorized_color ?? '');
  const [style, setStyle] = useState(item?.auto_categorized_style ?? '');
  const [flexibility, setFlexibility] = useState<FlexibilityTag>(item?.flexibility_tag ?? 'as-is-only');
  const [conditionRating, setConditionRating] = useState(item?.condition_rating ?? 3);
  const [acquiredDate, setAcquiredDate] = useState(item?.acquired_date ?? getTodayLocal());
  const [acquisitionCost, setAcquisitionCost] = useState(item?.acquisition_cost ? String(item.acquisition_cost) : '');
  const [notes, setNotes] = useState(item?.notes ?? '');
  const [commitTarget, setCommitTarget] = useState<string | null>(
    item?.committed_to_project_id ?? null
  );
  const [showCommitPicker, setShowCommitPicker] = useState(false);
  const [isCommitting, setIsCommitting] = useState(false);

  if (!item) {
    return (
      <View style={styles.container}>
        <View style={styles.centerBox}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.textDisabled} />
          <Text style={styles.emptyTitle}>Item not found</Text>
          <Button title="Go Back" variant="primary" onPress={onBack} fullWidth />
        </View>
      </View>
    );
  }

  const committedProject = projects.find((p) => p.project_id === item.committed_to_project_id);

  const handleSaveEdit = async () => {
    setSavingEdit(true);
    setEditError('');
    const parsedCost = acquisitionCost.trim() ? parseFloat(acquisitionCost) : 0;
    try {
    await updateItem(item.attire_id, {
      original_input_text: itemName.trim(),
      auto_categorized_type: type,
      auto_categorized_color: color.trim() || 'unclear',
      auto_categorized_style: style.trim() || 'unclear',
      flexibility_tag: flexibility,
      condition_rating: conditionRating,
      acquired_date: acquiredDate,
      acquisition_cost: parsedCost,
      notes: notes.trim(),
    });
    if (item.confirmedAppearance && (type !== item.auto_categorized_type || color.trim() !== item.auto_categorized_color || style.trim() !== item.auto_categorized_style)) {
      await updateAppearance(item.attire_id, undefined);
      setAppearanceStatus('Details changed. Please confirm a shape again.');
    }
    setEditing(false);
    onEdited();
    } catch (error: any) {
      setEditError(error.message || 'Unable to save changes');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = () => {
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    deleteItem(item.attire_id);
    setShowDeleteModal(false);
    onBack();
  };

  const handleCommit = async (projectId: string | null) => {
    setIsCommitting(true);
    try {
      await setCommitment(item.attire_id, projectId);
      setCommitTarget(projectId);
      setShowCommitPicker(false);
    } catch (error: any) {
      Alert.alert(
        'Commitment Failed',
        error.message || 'Unable to change item status',
        [{ text: 'OK' }]
      );
    } finally {
      setIsCommitting(false);
    }
  };

  const [photoStatus, setPhotoStatus] = useState<string>('');

  const handleAddPhoto = async (source: 'gallery' | 'camera' = 'gallery') => {
    // Request permissions
    const { status } = source === 'camera' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      setPhotoStatus('Permission denied');
      console.log('[ADD_PHOTO] Permission denied');
      return;
    }

    console.log('[ADD_PHOTO] Starting photo picker...');
    setPhotoStatus('Choosing photo...');

    // Pick image
    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    };
    const result = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);

    if (result.canceled) {
      console.log('[ADD_PHOTO] User canceled');
      setPhotoStatus('');
      return;
    }

    const asset = result.assets[0];
    const validationError = OwnedItemPhotoService.validatePhoto(asset.uri, asset.fileSize, asset.mimeType);
    if (validationError) { setPhotoStatus(`Failed: ${validationError}`); return; }
    console.log('[ADD_PHOTO] Image picked:', {
      uri: asset.uri.substring(0, 80),
      fileName: asset.fileName,
      mimeType: asset.mimeType,
      fileSize: asset.fileSize,
      hasFile: !!(asset as any).file, // Web only
    });

    setUploadingPhoto(true);
    setPhotoStatus('Uploading...');

    try {
      const uploadResult = await OwnedItemPhotoService.uploadPhoto(
        asset.uri,
        asset.fileName ?? undefined,
        asset.mimeType ?? undefined,
        (asset as any).file // Web-only File object
      );

      console.log('[ADD_PHOTO] Upload result:', uploadResult);

      if (!uploadResult.success) {
        const errorMsg = `Failed: ${uploadResult.error || 'Unknown error'}`;
        setPhotoStatus(errorMsg);
        console.error('[ADD_PHOTO] Upload failed:', uploadResult);
        return;
      }

      // Update item with SERVER PATH (not full URL)
      // Extract /uploads/... from full URL
      const fullUrl = uploadResult.url!;
      const serverPath = fullUrl.includes('/uploads/') 
        ? fullUrl.substring(fullUrl.indexOf('/uploads/'))
        : fullUrl;

      console.log('[ADD_PHOTO] Updating item with path:', serverPath);

      await updateItem(item.attire_id, {
        photo_urls: [serverPath],
      });
      for (const oldPhoto of item.photo_urls ?? []) if (oldPhoto && oldPhoto !== serverPath) await OwnedItemPhotoService.deletePrivatePhoto(oldPhoto);

      setPhotoStatus('Saved!');
      console.log('[ADD_PHOTO] Item updated successfully');
      onEdited();
      
      // Clear status after 2 seconds
      setTimeout(() => setPhotoStatus(''), 2000);
    } catch (error: any) {
      const errorMsg = `Failed: ${error.message || 'Unknown error'}`;
      setPhotoStatus(errorMsg);
      console.error('[ADD_PHOTO] Error:', error);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    setUploadingPhoto(true);
    try { await updateItem(item.attire_id, { photo_urls: [] }); for (const oldPhoto of item.photo_urls ?? []) if (oldPhoto) await OwnedItemPhotoService.deletePrivatePhoto(oldPhoto); setPhotoStatus('Photo removed.'); onEdited(); }
    catch (error) { setPhotoStatus(`Failed: ${(error as Error).message}`); }
    finally { setUploadingPhoto(false); }
  };

  return (
    <View style={styles.container}>
    <ConfirmationModal visible={photoConsent} title="Send this item photo?" message="ForgeMind will send this item photo through its backend to Groq for an appearance suggestion. The photo may include people or other details. This permission applies only to this request. You can decline and continue editing manually." confirmText="Send photo" cancelText="Decline" onCancel={() => { setPhotoConsent(false); setPhotoAnalysisStatus('AI scan declined; review saved details.'); }} onConfirm={() => { setPhotoConsent(false); const uri = getOwnedItemPhotoUri(item.photo_urls?.[0]); if (!uri) return; setPhotoBusy(true); setPhotoAnalysisStatus('Analyzing photo...'); void describeItemPhoto(uri).then(result => { setPhotoDescription(result); setPhotoAnalysisStatus('Photo suggestion ready for review.'); }).catch(error => setPhotoAnalysisStatus(error.message)).finally(() => setPhotoBusy(false)); }} />
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.title}>
            {ownedItemLabel(item)}
          </Text>
          <View style={styles.badgesRow}>
            <View style={[styles.statusBadge, { backgroundColor: item.availability_status === 'free' ? colors.success + '1A' : colors.secondary + '1A' }]}>
              <View style={[styles.statusDot, { backgroundColor: item.availability_status === 'free' ? colors.success : colors.secondary }]} />
              <Text style={[styles.statusText, { color: item.availability_status === 'free' ? colors.success : colors.secondary }]}>
                {item.availability_status.toUpperCase()}
              </Text>
            </View>
            <Text style={styles.entryText}>
              <Ionicons name={item.entry_method === 'photo' ? 'camera' : item.entry_method === 'text' ? 'create-outline' : 'mic'} size={12} color={colors.textSecondary} />{' '}
              via {entryLabel[item.entry_method]}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => setEditing(!editing)}
          activeOpacity={0.7}
        >
          <Ionicons name={editing ? 'close' : 'pencil'} size={18} color={editing ? colors.error : colors.primary} />
          <Text style={[styles.editButtonText, { color: editing ? colors.error : colors.primary }]}>
            {editing ? 'Cancel' : 'Edit'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.photosSection}>
        {editing && hasUsablePhoto(item.photo_urls) ? <Button title="Change photo" variant="secondary" onPress={handleAddPhoto} disabled={uploadingPhoto} /> : null}
        {editing && photoStatus ? <Text accessibilityRole="alert">{photoStatus}</Text> : null}
        {hasUsablePhoto(item.photo_urls) ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.photosScroll}
          >
            {item.photo_urls
              ?.map((url, index) => ({ url, index }))
              .filter(({ url }) => getOwnedItemPhotoUri(url) !== null)
              .map(({ url, index }) => {
                const photoUri = getOwnedItemPhotoUri(url);
                if (!photoUri) return null;
                return (
                  <TouchableOpacity
                    key={index}
                    onPress={() => setEnlargedPhoto(photoUri)}
                    activeOpacity={0.8}
                  >
                    <CrossPlatformImage
                      uri={photoUri}
                      style={styles.photoItem}
                      resizeMode="contain"
                      fallbackIcon={
                        <View style={[styles.photoItem, styles.photoPlaceholder]}>
                          <Ionicons name="shirt-outline" size={48} color={colors.textDisabled} />
                        </View>
                      }
                    />
                  </TouchableOpacity>
                );
              }).filter(Boolean)}
          </ScrollView>
        ) : (
          <View style={styles.noPhotoBox}>
            <Ionicons name="image-outline" size={40} color={colors.textDisabled} />
            <Text style={styles.noPhotoText}>No photo available</Text>
          </View>
        )}
        {photoStatus ? <Text accessibilityLiveRegion="polite" style={[styles.photoStatusText, photoStatus.includes('Failed') && styles.photoStatusError]}>{photoStatus}</Text> : null}
        {uploadingPhoto ? <ActivityIndicator size="small" color={colors.primary} /> : <>
          <TouchableOpacity onPress={() => { void handleAddPhoto('gallery'); }} style={styles.addPhotoButton}><Text style={styles.addPhotoText}>{hasUsablePhoto(item.photo_urls) ? 'Replace photo' : 'Choose photo'}</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => { void handleAddPhoto('camera'); }} style={styles.addPhotoButton}><Text style={styles.addPhotoText}>Take photo</Text></TouchableOpacity>
          {hasUsablePhoto(item.photo_urls) ? <TouchableOpacity onPress={() => { void handleRemovePhoto(); }} style={styles.addPhotoButton}><Text style={styles.addPhotoText}>Remove photo</Text></TouchableOpacity> : null}
        </>}
      </View>

      {item.original_input_text ? (
        <View style={styles.sourceCard}>
          <Text style={styles.sourceLabel}>Original input ({item.entry_language})</Text>
          <Text style={styles.sourceText}>“{item.original_input_text}”</Text>
        </View>
      ) : null}

      {editing ? (
        <>
          <TextInputField label="Item name" value={itemName} onChangeText={setItemName} />
          <Text style={styles.sectionTitle}>Categorization</Text>
          <Text style={styles.fieldLabel}>Type</Text>
          <View style={styles.chipRow}>
            {TYPES.map((option) => (
              <TouchableOpacity
                key={option}
                style={[styles.chip, type === option && styles.chipActive]}
                onPress={() => setType(option)}
                activeOpacity={0.7}
              >
                <Text style={[styles.chipText, type === option && styles.chipTextActive]}>{option}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInputField label="Color" value={color} onChangeText={setColor} />
          <TextInputField label="Style" value={style} onChangeText={setStyle} />
          <Text style={styles.fieldLabel}>Flexibility tag</Text>
          <View style={styles.chipRow}>
            {FLEX_TAGS.map((option) => (
              <TouchableOpacity
                key={option}
                style={[styles.chip, flexibility === option && styles.chipActive]}
                onPress={() => setFlexibility(option)}
                activeOpacity={0.7}
              >
                <Text style={[styles.chipText, flexibility === option && styles.chipTextActive]}>
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <ConditionSlider value={conditionRating} onValueChange={setConditionRating} label="Condition" />

          <Text style={styles.sectionTitle}>Acquisition</Text>
          <DateInput
            label="Acquired date"
            value={acquiredDate}
            onChange={setAcquiredDate}
            maxDate={getTodayLocal()}
          />
          <TextInputField
            label="Acquisition cost (₱)"
            value={acquisitionCost}
            onChangeText={setAcquisitionCost}
            keyboardType="numeric"
          />
          <TextAreaField label="Notes" value={notes} onChangeText={setNotes} minRows={3} />

          <View style={styles.spacer} />
          {editError ? <Text accessibilityRole="alert">{editError}</Text> : null}
          <View style={styles.spacerSm} />
          <Button title="Delete Item" variant="destructive" fullWidth onPress={handleDelete} />
        </>
      ) : (
        <>
          <View style={styles.detailCard}>
            {item.kind === 'set' ? <Text>Set · {item.pieces?.length ?? 0} pieces</Text> : item.kind === 'unsure' ? <Text>Not sure, please confirm</Text> : null}
            {item.kind === 'unsure' ? <Text>Is this one item or a set?</Text> : null}
            <Button title="Mark single" variant="secondary" onPress={() => { void updateSetData(attireId, { kind: 'single', pieces: [], accessories: item.accessories ?? [] }).then(() => { setSetPieces([]); setSetError('Saved as a single item.'); }).catch(error => setSetError(error.message)); }} />
            <Button title="Save as set" variant="secondary" onPress={() => { if (!setPieces.length) { setSetError('Add at least one piece before saving a set.'); return; } void updateSetData(attireId, { kind: 'set', pieces: setPieces, accessories: item.accessories ?? [] }).then(() => setSetError('Set saved.')).catch(error => setSetError(error.message)); }} />
            {setPieces.map((piece, index) => <View key={index}>
              <Button title={`Slot: ${piece.slot}`} variant="secondary" onPress={() => setSetPieces(current => current.map((p, i) => i === index ? { ...p, slot: pieceSlots[(pieceSlots.indexOf(p.slot) + 1) % pieceSlots.length] } : p))} />
              <TextInputField label="Piece type" value={piece.type} onChangeText={value => setSetPieces(current => current.map((p, i) => i === index ? { ...p, type: value } : p))} />
              <TextInputField label="Piece color" value={piece.colors[0] ?? ''} onChangeText={value => setSetPieces(current => current.map((p, i) => i === index ? { ...p, colors: [value] } : p))} />
              <Button title="Remove piece" variant="secondary" onPress={() => setSetPieces(current => current.filter((_, i) => i !== index))} />
            </View>)}
            <Button title="Add piece" variant="secondary" onPress={() => { setSetPieces(current => [...current, { slot: 'top', type: '', colors: [], style_tags: [], confidence: 0 }]); setSetError('Piece added. Fill in its details, then save the set.'); }} />
            {setError ? <Text>{setError}</Text> : null}
            {(item.pieces ?? []).map((piece, index) => <Text key={index}>{piece.slot}: {piece.type} · {piece.colors.join(', ') || 'color unknown'}</Text>)}
            {(item.accessories ?? []).map((accessory, index) => <Text key={index}>{accessory.type}: no 3D piece yet</Text>)}
            <DetailRow label="Type" value={item.auto_categorized_type} />
            <DetailRow label="Color" value={getColorFromName(item.auto_categorized_color) ? getColorName(undefined, getColorFromName(item.auto_categorized_color)!) : 'Unclear'} />
            {getOwnedItemPhotoUri(item.photo_urls?.[0]) ? <Button title={photoBusy ? 'Analyzing photo' : 'Analyze item photo'} variant="secondary" disabled={photoBusy} onPress={() => setPhotoConsent(true)} /> : null}
            {photoAnalysisStatus ? <Text accessibilityLiveRegion="polite">{photoAnalysisStatus}</Text> : null}
            {(() => {
              const match = matchInventoryTemplate({ type: item.auto_categorized_type, style: `${item.original_input_text} ${item.auto_categorized_style}`, color: item.auto_categorized_color, manualColor: getColorFromName(item.auto_categorized_color) ?? undefined }, user?.base_body_selection ?? 'female');
              const described = photoDescription ? suggestDescribedItem(photoDescription, user?.base_body_selection ?? 'female', undefined, item.auto_categorized_style) : null;
              const options = described?.options ?? (item.auto_categorized_type === 'wig' ? match.alternatives ?? [] : [match.template_key, ...(match.alternatives ?? [])].filter(Boolean).slice(0, 3));
              const suggestionColor = described?.color ?? match.color;
              const handleConfirmPhotoSuggestion = async (templateKey: string) => {
                if (!described) {
                  setAppearanceStatus('Saving...');
                  await updateAppearance(item.attire_id, { template: templateKey, color: suggestionColor }).then(() => setAppearanceStatus('Appearance saved on this device.')).catch(error => setAppearanceStatus(`Could not save: ${error.message}`));
                  return;
                }
                // Update item details from photo analysis
                setAppearanceStatus('Saving photo details...');
                try {
                  await updateItem(item.attire_id, {
                    auto_categorized_type: described.category,
                    auto_categorized_color: photoDescription!.colorName,
                    auto_categorized_style: photoDescription!.hair?.style ?? '',
                    original_input_text: described.name,
                  });
                  await updateAppearance(item.attire_id, { template: templateKey, color: suggestionColor });
                  setPhotoDescription(null);
                  setPhotoAnalysisStatus('');
                  setAppearanceStatus('Photo details and appearance saved.');
                  onEdited();
                } catch (error: any) {
                  setAppearanceStatus(`Could not save: ${error.message}`);
                }
              };
              return <View><DetailRow label="Close match" value={item.confirmedAppearance ? `Saved: ${item.confirmedAppearance.template}` : 'Closest available shape; low confidence'} />
                {photoDescription ? <Text style={{ color: colors.textSecondary }}>Photo result: Type {photoDescription.category}, Color {photoDescription.colorName}{photoDescription.tipColorName ? ` with ${photoDescription.tipColorName} tips` : ''}{photoDescription.hair ? `, ${photoDescription.hair.length} ${photoDescription.hair.style}` : ''}</Text> : null}
                <ItemSuggestion category={described?.category ?? item.auto_categorized_type} name={described?.name ?? (item.original_input_text || item.auto_categorized_style)} colorName={getColorName(undefined, suggestionColor)} color={suggestionColor} lowConfidence tipUnsupported={!!described?.tipColor} options={options.filter((option): option is string => !!option).map(key => ({ key, label: key.replace(/_/g, ' ') }))} onEdit={() => setEditing(true)} onChoose={handleConfirmPhotoSuggestion} />
                {!options.length ? <Text>No 3D shape available yet.</Text> : null}{appearanceStatus ? <Text accessibilityLiveRegion="polite">{appearanceStatus}</Text> : null}</View>;
            })()}
            <DetailRow label="Style" value={item.auto_categorized_style} />
            <DetailRow label="Flexibility" value={item.flexibility_tag.replace(/-/g, ' ')} />
            <DetailRow label="Condition" value={`${item.condition_rating} / 5`} />
            <DetailRow label="Acquired" value={formatDisplayDate(item.acquired_date)} />
            <DetailRow
              label="Cost"
              value={
                item.acquisition_cost > 0
                  ? `₱${item.acquisition_cost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  : '—'
              }
            />
            <DetailRow label="Committed to" value={committedProject?.project_name ?? '—'} />
          </View>

          {item.notes ? (
            <View style={styles.notesCard}>
              <Text style={styles.notesLabel}>NOTES</Text>
              <Text style={styles.notesText}>{item.notes}</Text>
            </View>
          ) : null}

          <Text style={styles.sectionTitle}>Condition history</Text>
          {item.condition_photo_history?.length ? (
            item.condition_photo_history
              .slice()
              .reverse()
              .map((entry, index) => (
                <View key={index} style={styles.historyRow}>
                  <View style={styles.historyDot} />
                  <Text style={styles.historyText}>
                    {new Date(entry.timestamp).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </Text>
                  <Text style={styles.historyRating}>Rating {entry.condition_rating}/5</Text>
                </View>
              ))
          ) : (
            <Text style={styles.noHistory}>No condition updates yet.</Text>
          )}

          <View style={styles.spacer} />

          {item.availability_status === 'free' ? (
            <>
              <Text style={styles.sectionTitle}>Commit to Project</Text>
              <Text style={styles.commitHint}>
                Committing marks this item as used for a project so matching can reuse it.
              </Text>
              {isCommitting ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color={colors.primary} />
                  <Text style={styles.loadingText}>Updating...</Text>
                </View>
              ) : (
                <>
                  <DropdownField
                    label="Project"
                    value={commitTarget ? projects.find((p) => p.project_id === commitTarget)?.project_name ?? '' : ''}
                    placeholder="Select a project"
                    onPress={() => {
                      if (projects.length === 0) {
                        setShowNoProjectsModal(true);
                        return;
                      }
                      setShowCommitPicker(true);
                    }}
                  />
                  {showCommitPicker && (
                    <View style={styles.commitList}>
                      {projects.map((p) => (
                        <TouchableOpacity
                          key={p.project_id}
                          style={[styles.commitOption, commitTarget === p.project_id && styles.commitOptionActive]}
                          onPress={() => handleCommit(p.project_id)}
                          activeOpacity={0.7}
                        >
                          <Text
                            style={[styles.commitOptionText, commitTarget === p.project_id && styles.commitOptionTextActive]}
                            numberOfLines={1}
                          >
                            {p.project_name}
                          </Text>
                          {commitTarget === p.project_id && <Ionicons name="checkmark" size={16} color={colors.backgroundLight} />}
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                  {commitTarget && (
                    <>
                      <View style={styles.spacerSm} />
                      <Button
                        title="Release from Project (make free)"
                        variant="tertiary"
                        fullWidth
                        onPress={() => handleCommit(null)}
                      />
                    </>
                  )}
                </>
              )}
            </>
          ) : (
            <View style={styles.committedBanner}>
              <Ionicons name="link" size={18} color={colors.secondary} />
              <Text style={styles.committedBannerText}>
                Committed to “{committedProject?.project_name ?? 'a project'}”. Release it to make it free again.
              </Text>
            </View>
          )}
        </>
      )}

      <ConfirmationModal
        visible={showDeleteModal}
        title="Delete item?"
        message="This removes the attire from your inventory."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
      <ConfirmationModal
        visible={showNoProjectsModal}
        title="No projects yet"
        message="Create a project first before committing this item."
        confirmText="OK"
        onConfirm={() => setShowNoProjectsModal(false)}
        onCancel={() => setShowNoProjectsModal(false)}
      />

      <Modal visible={enlargedPhoto !== null} transparent onRequestClose={() => setEnlargedPhoto(null)}>
        <TouchableOpacity style={styles.photoModal} activeOpacity={1} onPress={() => setEnlargedPhoto(null)}>
          {enlargedPhoto ? <CrossPlatformImage uri={enlargedPhoto} resizeMode="contain" style={styles.photoModalImage} /> : null}
          <TouchableOpacity style={styles.photoModalClose} onPress={() => setEnlargedPhoto(null)}>
            <Ionicons name="close-circle" size={40} color={colors.backgroundLight} />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </ScrollView>
    {editing ? <View style={{ flexDirection: 'row', padding: spacing.md, gap: spacing.sm, backgroundColor: colors.backgroundLight }}>
      <View style={{ flex: 1 }}><Button title="Cancel" variant="secondary" onPress={() => setEditing(false)} disabled={savingEdit} /></View>
      <View style={{ flex: 1 }}><Button title={savingEdit ? 'Saving...' : 'Save'} variant="primary" onPress={handleSaveEdit} disabled={savingEdit} /></View>
    </View> : null}
    </View>
  );
};

const DetailRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.detailValue} numberOfLines={2}>
      {value || '—'}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLight,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerText: {
    flex: 1,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
    textTransform: 'capitalize',
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 3,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.full,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    ...typography.caption,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  entryText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  editButtonText: {
    ...typography.caption,
    fontWeight: '700',
  },
  sourceCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  sourceLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  sourceText: {
    ...typography.body,
    color: colors.textPrimary,
    fontStyle: 'italic',
    marginTop: spacing.xs,
  },
  detailCard: {
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs + 2,
    gap: spacing.md,
  },
  detailLabel: {
    ...typography.body,
    color: colors.textSecondary,
  },
  detailValue: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
    textTransform: 'capitalize',
  },
  notesCard: {
    marginTop: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  notesLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  notesText: {
    ...typography.body,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  historyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  historyText: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
  },
  historyRating: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  noHistory: {
    ...typography.body,
    color: colors.textSecondary,
  },
  fieldLabel: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '600',
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  chip: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  chipTextActive: {
    color: colors.backgroundLight,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    backgroundColor: colors.backgroundLight,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  dateButtonText: {
    ...typography.body,
    color: colors.textPrimary,
  },
  spacer: {
    height: spacing.xl,
  },
  spacerSm: {
    height: spacing.sm,
  },
  commitHint: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  commitList: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  commitOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  commitOptionActive: {
    backgroundColor: colors.primary,
  },
  commitOptionText: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  commitOptionTextActive: {
    color: colors.backgroundLight,
  },
  committedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.secondary + '1A',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  committedBannerText: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  photosSection: {
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  photosScroll: {
    flexGrow: 0,
  },
  photoItem: {
    width: 120,
    height: 120,
    borderRadius: borderRadius.md,
    marginRight: spacing.sm,
    backgroundColor: colors.surface,
  },
  photoPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  noPhotoBox: {
    height: 160,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  noPhotoText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  addPhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  addPhotoText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  photoStatusText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    marginTop: spacing.sm,
  },
  photoStatusError: {
    color: colors.error,
  },
  photoModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoModalImage: {
    width: '90%',
    height: '70%',
    resizeMode: 'contain',
  },
  photoModalClose: {
    position: 'absolute',
    top: 40,
    right: 20,
    padding: spacing.sm,
  },
});

