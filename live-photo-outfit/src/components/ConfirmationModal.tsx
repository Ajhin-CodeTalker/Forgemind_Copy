/**
 * ConfirmationModal
 * Generic confirmation dialog for yes/no decisions
 * Replaces Alert.alert for web compatibility
 */

import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { typography, spacing, borderRadius } from '../theme';
import { useTheme, ThemeColors } from '../contexts/ThemeContext';

interface ConfirmationModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmStyle?: 'default' | 'destructive';
  /**
   * Optional Ionicons name overriding the default check/alert icon.
   * The icon follows the confirmStyle colour (error-red in 'destructive').
   */
  icon?: keyof typeof Ionicons.glyphMap;
  onConfirm: () => void;
  onCancel: () => void;
  scrollable?: boolean;
  stackedActions?: boolean;
  busy?: boolean;
  confirmDisabled?: boolean;
  children?: React.ReactNode;
}

const getDynamicStyles = (themeColors: ThemeColors) => ({
  overlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modal: {
    backgroundColor: themeColors.background,
  },
  iconColor: themeColors.primary,
  iconDestructiveColor: themeColors.error,
  title: {
    color: themeColors.textPrimary,
  },
  message: {
    color: themeColors.textSecondary,
  },
  cancelButton: {
    backgroundColor: themeColors.surface,
    borderColor: themeColors.border,
  },
  cancelButtonText: {
    color: themeColors.textSecondary,
  },
  confirmButton: {
    backgroundColor: themeColors.primary,
  },
  confirmButtonText: {
    color: themeColors.background,
  },
  destructiveButton: {
    backgroundColor: themeColors.error,
  },
  destructiveButtonText: {
    color: themeColors.background,
  },
});

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  visible,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmStyle = 'default',
  icon,
  onConfirm,
  onCancel,
  scrollable = false,
  stackedActions = false,
  busy = false,
  confirmDisabled = false,
  children,
}) => {
  const { themeColors } = useTheme();
  const dynamicStyles = getDynamicStyles(themeColors);
  const content = <>
    <View style={styles.header}>
      <Ionicons
        name={icon ?? (confirmStyle === 'destructive' ? 'alert-circle-outline' : 'checkmark-circle-outline')}
        size={32}
        color={confirmStyle === 'destructive' ? dynamicStyles.iconDestructiveColor : dynamicStyles.iconColor}
      />
      <Text style={[styles.title, dynamicStyles.title]}>{title}</Text>
      <Text style={[styles.message, dynamicStyles.message]}>{message}</Text>
    </View>
    {children}
  </>;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => { if (!busy) onCancel(); }}
    >
      <View style={[styles.overlay, dynamicStyles.overlay]}>
        <View style={[styles.modalContainer, scrollable ? { maxHeight: '90%' } : null]}>
          <View style={[styles.modal, dynamicStyles.modal, scrollable ? { flexShrink: 1 } : null]}>
            {scrollable ? <ScrollView style={{ flexShrink: 1, minHeight: 0 }}>{content}</ScrollView> : content}
            {/* Actions */}
            <View style={[styles.actions, stackedActions ? { flexDirection: 'column-reverse' } : null]}>
              {/* Only render cancel button if cancelText is provided */}
              {cancelText ? (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={cancelText}
                  accessibilityState={{ disabled: busy, busy }}
                  style={[styles.button, styles.cancelButton, dynamicStyles.cancelButton]}
                  onPress={onCancel}
                  disabled={busy}
                  activeOpacity={0.85}
                >
                  <Text
                    style={[styles.buttonText, dynamicStyles.cancelButtonText]}
                  >
                    {cancelText}
                  </Text>
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={confirmText}
                accessibilityState={{ disabled: busy || confirmDisabled, busy }}
                style={[
                  styles.button,
                  confirmStyle === 'destructive' 
                    ? [styles.destructiveButton, dynamicStyles.destructiveButton]
                    : [styles.confirmButton, dynamicStyles.confirmButton],
                ]}
                onPress={onConfirm}
                disabled={busy || confirmDisabled}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.buttonText,
                    confirmStyle === 'destructive'
                      ? dynamicStyles.destructiveButtonText
                      : dynamicStyles.confirmButtonText,
                  ]}
                >
                  {confirmText}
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
  modalContainer: {
    width: '90%',
    maxWidth: 400,
  },
  modal: {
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
    marginBottom: spacing.xl,
  },
  title: {
    ...typography.h2,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  message: {
    ...typography.body,
    textAlign: 'center',
    lineHeight: 22,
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
  confirmButton: {},
  destructiveButton: {},
});
