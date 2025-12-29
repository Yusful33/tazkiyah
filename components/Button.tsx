import React from 'react';
import { Text, StyleSheet, Pressable, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';

import { Colors } from '@/constants/Colors';
import { Typography, Spacing, BorderRadius } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  style,
}: ButtonProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const getContainerStyle = (): ViewStyle => {
    const base: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: BorderRadius.lg,
      gap: Spacing.sm,
    };

    // Size
    switch (size) {
      case 'sm':
        base.paddingHorizontal = Spacing.md;
        base.paddingVertical = Spacing.sm;
        break;
      case 'lg':
        base.paddingHorizontal = Spacing.xl;
        base.paddingVertical = Spacing.base;
        break;
      default:
        base.paddingHorizontal = Spacing.lg;
        base.paddingVertical = Spacing.md;
    }

    // Variant
    switch (variant) {
      case 'secondary':
        base.backgroundColor = colors.accent;
        break;
      case 'outline':
        base.backgroundColor = 'transparent';
        base.borderWidth = 1.5;
        base.borderColor = colors.primary;
        break;
      case 'ghost':
        base.backgroundColor = 'transparent';
        break;
      default:
        base.backgroundColor = colors.primary;
    }

    if (disabled) {
      base.opacity = 0.5;
    }

    return base;
  };

  const getTextStyle = (): TextStyle => {
    const base: TextStyle = {
      fontWeight: Typography.weights.semibold,
    };

    // Size
    switch (size) {
      case 'sm':
        base.fontSize = Typography.sizes.sm;
        break;
      case 'lg':
        base.fontSize = Typography.sizes.lg;
        break;
      default:
        base.fontSize = Typography.sizes.base;
    }

    // Variant
    switch (variant) {
      case 'outline':
      case 'ghost':
        base.color = colors.primary;
        break;
      default:
        base.color = '#FFFFFF';
    }

    return base;
  };

  return (
    <Pressable
      style={({ pressed }) => [
        getContainerStyle(),
        {
          opacity: pressed && !disabled ? 0.8 : disabled ? 0.5 : 1,
          transform: [{ scale: pressed && !disabled ? 0.98 : 1 }],
        },
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator 
          size="small" 
          color={variant === 'outline' || variant === 'ghost' ? colors.primary : '#FFFFFF'} 
        />
      ) : (
        <>
          {icon}
          <Text style={getTextStyle()}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({});

