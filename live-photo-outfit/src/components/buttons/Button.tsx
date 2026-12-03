/**
 * ForgeMind Design System - Button Component
 * Variants: primary, secondary, tertiary, destructive
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
} from 'react-native';
import { typography, borderRadius, spacing } from '../../theme';
import { useTheme, ThemeColors } from '../../contexts/ThemeContext';
import { useComponentFont } from '../../theme/useComponentFont';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'destructive';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  sentenceCase?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  sentenceCase = false,
}) => {
  const { themeColors } = useTheme();
  const fontFamily = useComponentFont();

  const dynamicStyles = getDynamicStyles(themeColors);

  const containerStyle = [
    styles.base,
    dynamicStyles[variant],
    (disabled || loading) && dynamicStyles.disabled,
    fullWidth && styles.fullWidth,
    style,
  ];

  const textStyle = [
    styles.text,
    { fontFamily },
    dynamicStyles[`${variant}Text` as keyof ReturnType<typeof getDynamicStyles>] as TextStyle,
    (disabled || loading) && dynamicStyles.disabledText,
  ];

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={containerStyle}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator
          color={disabled || loading ? themeColors.textSecondary : variant === 'primary' || variant === 'destructive' ? themeColors.buttonPrimaryText : themeColors.text}
        />
      ) : (
        <Text style={textStyle}>{variant === 'primary' && !sentenceCase ? title.toUpperCase() : title}</Text>
      )}
    </TouchableOpacity>
  );
};

const getDynamicStyles = (colors: ThemeColors) => ({
  // Primary: Filled button with theme-aware colors
  primary: {
    backgroundColor: colors.buttonPrimary,
  },
  primaryText: {
    color: colors.buttonPrimaryText,
    ...typography.buttonText,
  },
  // Secondary: Outlined with border, text matches theme
  secondary: {
    backgroundColor: colors.buttonSecondary,
  },
  secondaryText: {
    color: colors.buttonSecondaryText,
    ...typography.buttonText,
  },
  // Tertiary: Text-only, theme text color
  tertiary: {
    backgroundColor: 'transparent',
  },
  tertiaryText: {
    color: colors.buttonSecondaryText,
    ...typography.buttonText,
  },
  // Destructive: Uses accent (PINK) with proper contrast
  destructive: {
    backgroundColor: colors.accent,
  },
  destructiveText: {
    color: colors.accentText,
    ...typography.buttonText,
  },
  disabledText: {
    color: colors.textSecondary,
  },
  disabled: {
    backgroundColor: colors.disabledSurface,
  },
});

const styles = StyleSheet.create({
  base: {
    minWidth: 0,
    flexShrink: 1,
    borderRadius: borderRadius.control,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  fullWidth: {
    width: '100%',
  },
  text: {
    ...typography.buttonText,
    flexShrink: 1,
    textAlign: 'center',
  },
});
