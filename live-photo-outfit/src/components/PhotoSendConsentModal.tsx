/**
 * PhotoSendConsentModal
 * Asks permission EVERY time before an image is sent for analysis.
 *
 * - Send stays disabled until the "drawn character art" box is ticked.
 * - Cancel (and the Android back button) closes the window and sends nothing.
 * - The box is reset to unticked each time the window opens.
 * - onConfirm receives a PhotoSendConsent, the only thing the upload service accepts.
 */
import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { borderRadius, spacing, typography } from '../theme';
import { useTheme } from '../contexts/ThemeContext';
import type { PhotoSendConsent } from '../types/outfitPhoto';
import { createSendConsent, getConsentText } from '../utils/photoConsent';

interface PhotoSendConsentModalProps {
  visible: boolean;
  provider: 'gemini' | 'groq';
  onCancel: () => void;
  onConfirm: (consent: PhotoSendConsent) => void;
}

export const PhotoSendConsentModal: React.FC<PhotoSendConsentModalProps> = ({
  visible,
  provider,
  onCancel,
  onConfirm,
}) => {
  const { themeColors } = useTheme();
  const [artOnly, setArtOnly] = useState(false);
  const consentText = getConsentText(provider);

  // Ask every time: start unticked whenever the window opens.
  useEffect(() => {
    if (visible) setArtOnly(false);
  }, [visible]);

  const send = () => {
    const consent = createSendConsent({ artOnlyTicked: artOnly, agreed: true });
    if (consent) onConfirm(consent);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={[styles.overlay, { backgroundColor: 'rgba(0, 0, 0, 0.5)' }]}>
        <View style={styles.container}>
          <View style={[styles.card, { backgroundColor: themeColors.background }]}>
            <View style={styles.header}>
              <Ionicons name="shield-checkmark" size={32} color={themeColors.primary} />
              <Text style={[styles.title, { color: themeColors.textPrimary }]}>
                {consentText.title}
              </Text>
            </View>

            <ScrollView style={styles.bodyScroll}>
              <Text style={[styles.body, { color: themeColors.textSecondary }]}>
                {consentText.body}
              </Text>
            </ScrollView>

            <TouchableOpacity
              accessibilityRole="checkbox"
              accessibilityLabel={consentText.artOnlyLabel}
              accessibilityState={{ checked: artOnly }}
              onPress={() => setArtOnly(previous => !previous)}
              activeOpacity={0.7}
              style={styles.checkRow}
            >
              <Ionicons
                name={artOnly ? 'checkbox' : 'square-outline'}
                size={28}
                color={themeColors.primary}
              />
              <Text style={[styles.checkLabel, { color: themeColors.textPrimary }]}>
                {consentText.artOnlyLabel}
              </Text>
            </TouchableOpacity>

            <View style={styles.actions}>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={onCancel}
                activeOpacity={0.85}
                style={[
                  styles.button,
                  styles.cancelButton,
                  { backgroundColor: themeColors.surface, borderColor: themeColors.border },
                ]}
              >
                <Text style={[styles.buttonText, { color: themeColors.textSecondary }]}>
                  {consentText.cancelLabel}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                accessibilityRole="button"
                accessibilityState={{ disabled: !artOnly }}
                disabled={!artOnly}
                onPress={send}
                activeOpacity={0.85}
                style={[
                  styles.button,
                  { backgroundColor: themeColors.primary, opacity: artOnly ? 1 : 0.4 },
                ]}
              >
                <Text style={[styles.buttonText, { color: themeColors.background }]}>
                  {consentText.sendLabel}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '90%',
    maxWidth: 400,
  },
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h2,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  bodyScroll: {
    maxHeight: 220,
    marginBottom: spacing.lg,
  },
  body: {
    ...typography.body,
    lineHeight: 22,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  checkLabel: {
    ...typography.body,
    flex: 1,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'stretch',
  },
  button: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
