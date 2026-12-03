/**
 * ForgeMind - Photo Entry (FE-5)
 * Camera/gallery upload followed by manual item confirmation.
 * 
 * @version 1.4.0
 * @changelog Fixed missing takePhoto function and state variables (BUG-1)
 */

import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Button, ConditionSlider } from '../../components';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { AttireCategory, EntryLanguage } from '../../types/owned-attire';
import OwnedItemPhotoService from '../../services/OwnedItemPhotoService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ConfirmationModal } from '../../components/ConfirmationModal';
import { useUser } from '../../contexts/UserContext';
import type { InventorySetData } from '../../types/owned-attire';
import { readPhotoColor } from '../../services/readPhotoColor';
import { getColorName } from '../../utils/colorNames';
import { getColorFromName } from '../../utils/outfitStore';
import { autoItemName, typeFromName } from '../../utils/autoItemName';
import { scanOnLan } from '../../services/lanPhotoScan';
import { categorizePhoto } from '../../services/photoCategorization';

interface PhotoEntryScreenProps {
  onContinue: (input: {
    entry_method: 'photo';
    entry_language: EntryLanguage;
    original_input_text: string;
    photo_urls: (string | null)[];
    auto_categorized_type: AttireCategory;
    auto_categorized_color: string;
    auto_categorized_style: string;
    condition_rating: number;
    kind?: InventorySetData['kind'];
    pieces?: InventorySetData['pieces'];
    accessories?: InventorySetData['accessories'];
  }) => void;
}

export const PhotoEntryScreen: React.FC<PhotoEntryScreenProps> = ({ onContinue }) => {
  const { user } = useUser();
  const consentKey = `@forgemind:inventory-scan-consent:v1:${(user?.email ?? '').toLowerCase()}`;
  const pending = useRef<{ uri: string; file?: File } | null>(null);
  const [consentVisible, setConsentVisible] = useState(false);
  const [setData, setSetData] = useState<InventorySetData>({ kind: 'unsure', pieces: [], accessories: [] });
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [serverPhotoUrl, setServerPhotoUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [categorization, setCategorization] = useState<{
    type: AttireCategory;
    color: string;
    style: string;
    source: 'openai_vision' | 'baseline' | 'error';
  } | null>(null);
  const [conditionRating, setConditionRating] = useState(3);

  const takePhoto = async () => {
    // Check camera availability on web
    if (Platform.OS === 'web') {
      // On web, camera API is not universally supported, use file picker instead
      await requestPermissionAndPick();
      return;
    }

    // Request camera permission for native platforms
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      alert('Camera permission is needed to take a photo.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
      base64: false,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      handlePhotoUri(result.assets[0].uri, result.assets[0].file);
    }
  };

  const requestPermissionAndPick = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      alert('Media library permission is needed to pick a photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
      base64: false,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      handlePhotoUri(result.assets[0].uri, result.assets[0].file);
    }
  };

  const handlePhotoUri = async (uri: string | null, webFile?: File) => {
    setPhotoUrl(uri);
    setServerPhotoUrl(null);
    setUploadError(null);
    
    if (uri) {
      pending.current = { uri, file: webFile };
      const choice = await AsyncStorage.getItem(consentKey);
      if (choice !== 'allowed' && choice !== 'declined') { setConsentVisible(true); return; }
      await processPhoto(uri, webFile, choice === 'allowed');
    }
  };

  const chooseConsent = async (allowed: boolean) => {
    await AsyncStorage.setItem(consentKey, allowed ? 'allowed' : 'declined');
    setConsentVisible(false);
    const selected = pending.current;
    if (selected) await processPhoto(selected.uri, selected.file, allowed);
  };

  const processPhoto = async (uri: string, webFile: File | undefined, allowed: boolean) => {
      setAnalyzing(true);
      setCategorization(null);
      
      // Call real categorization API
      const result = allowed ? await categorizePhoto(uri) : null;
      const sampled = await readPhotoColor(uri).catch(() => ({ color: null, label: null }));
      const lan = allowed && !result && !sampled.color ? await scanOnLan(uri) : null;
      setSetData({ kind: result?.kind ?? 'unsure', pieces: result?.pieces ?? [], accessories: result?.accessories ?? [], overall_confidence: result?.overall_confidence });
      
      if (result) {
        // Get primary color name from hex
        const primaryColor = sampled.color ?? getColorFromName(result.dominant_colors?.[0]) ?? null;
        
        // Generate style from style_tags
        const style = result.style_tags.join(', ') || 'unknown style';
        
        setCategorization({
          type: result.category === 'other' ? typeFromName(sampled.label ?? '') ?? result.category : result.category,
          color: primaryColor ? getColorName(undefined, primaryColor) : 'unclear',
          style: style,
          source: result.source,
        });
        
      } else {
        // Fallback on error
        setCategorization({
          type: lan?.type ?? typeFromName(sampled.label ?? '') ?? 'other',
          color: sampled.color || lan?.color ? getColorName(undefined, sampled.color ?? lan!.color) : 'unclear',
          style: lan?.style || sampled.label || 'categorization-failed',
          source: lan ? 'baseline' : 'error',
        });
      }
      setAnalyzing(false);
      setUploading(true);
      const uploadResult = await OwnedItemPhotoService.uploadPhoto(uri, undefined, undefined, webFile);
      if (uploadResult.success && uploadResult.url) setServerPhotoUrl(uploadResult.url);
      else setUploadError(uploadResult.error || 'Upload failed');
      setUploading(false);
  };

  const canContinue = !!serverPhotoUrl && !!categorization && !analyzing && !uploading;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ConfirmationModal visible={consentVisible} title="Photo scan consent" message="Allow ForgeMind to send this photo for categorization through its AI service. The service may use an external vision provider. You can change this choice here at any time." confirmText="Allow scan" cancelText="No scan" onConfirm={() => { void chooseConsent(true); }} onCancel={() => { void chooseConsent(false); }} />
      <Button title="Change photo scan consent" variant="secondary" onPress={() => setConsentVisible(true)} />
      <Text style={styles.title}>Photo Entry</Text>
      <Text style={styles.subtitle}>
        Choose a photo to upload. You can enter the item details on the next screen.
      </Text>

      <TouchableOpacity style={styles.photoBox} activeOpacity={0.8} disabled={uploading} onPress={requestPermissionAndPick}>
        {photoUrl ? (
          <Image source={{ uri: photoUrl }} style={styles.photo} resizeMode="contain" />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Ionicons name="image-outline" size={40} color={colors.primary} />
            <Text style={styles.photoPlaceholderText}>Tap to pick a photo</Text>
          </View>
        )}
      </TouchableOpacity>

      {photoUrl && (
        <TouchableOpacity style={styles.retake} disabled={uploading} onPress={requestPermissionAndPick}>
          <Ionicons name="refresh" size={16} color={colors.primary} />
          <Text style={styles.retakeText}>Pick a different photo</Text>
        </TouchableOpacity>
      )}
      <Button title="Take photo" variant="secondary" disabled={uploading} onPress={takePhoto} />
      {photoUrl ? <Button title="Remove photo" variant="secondary" disabled={uploading} onPress={() => { void (async () => {
        setUploading(true);
        try { if (serverPhotoUrl) await OwnedItemPhotoService.deletePrivatePhoto(serverPhotoUrl); setPhotoUrl(null); setServerPhotoUrl(null); setUploadError(null); }
        catch { setUploadError('Could not delete the uploaded photo. Please try again.'); }
        finally { setUploading(false); }
      })(); }} /> : null}

      {analyzing && (
        <View style={styles.analyzingRow}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.analyzingText}>Categorizing photo…</Text>
        </View>
      )}

      {uploading && (
        <View style={styles.analyzingRow}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.analyzingText}>Uploading photo…</Text>
        </View>
      )}

      {uploadError && (
        <View style={styles.errorCard}>
          <View style={styles.errorRow}>
            <Ionicons name="warning-outline" size={20} color={colors.error} />
            <Text style={styles.errorText}>{uploadError}</Text>
          </View>
          <Text style={styles.errorHint}>Photo missing, add it again</Text>
        </View>
      )}


      {serverPhotoUrl && categorization && (
        <>
          <ConditionSlider value={conditionRating} onValueChange={setConditionRating} label="Condition" />
          <Button
            title="Continue to Confirmation"
            variant="primary"
            fullWidth
            disabled={!canContinue}
            onPress={() =>
              onContinue({
                entry_method: 'photo',
                entry_language: 'english',
                original_input_text: autoItemName(categorization.type, categorization.color, categorization.style),
                photo_urls: serverPhotoUrl ? [serverPhotoUrl] : [],
                auto_categorized_type: categorization.type,
                auto_categorized_color: categorization.color,
                auto_categorized_style: categorization.style,
                condition_rating: conditionRating,
                kind: setData.kind,
                pieces: setData.pieces,
                accessories: setData.accessories,
              })
            }
          />
        </>
      )}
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
  title: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  photoBox: {
    width: '100%',
    height: 240,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    backgroundColor: colors.surface,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    alignItems: 'center',
  },
  photoPlaceholderText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  retake: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  retakeText: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  analyzingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  analyzingText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  resultCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  resultTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  resultLabel: {
    ...typography.body,
    color: colors.textSecondary,
  },
  resultValue: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  resultHint: {
    ...typography.caption,
    color: colors.primary,
    marginTop: spacing.md,
  },
  errorCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginTop: spacing.lg,
    flexDirection: 'column',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.error,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  errorText: {
    ...typography.body,
    color: colors.error,
    flex: 1,
  },
  errorHint: {
    ...typography.caption,
    color: colors.textSecondary,
    paddingLeft: spacing.lg + 20,
  },
});
