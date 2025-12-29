import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { Hadith } from '@/types';
import { Colors } from '@/constants/Colors';
import { Typography, Spacing, BorderRadius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { formatHadithCitation } from '@/services/islamicContent';

interface HadithCardProps {
  hadith: Hadith;
}

export function HadithCard({ hadith }: HadithCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.hadithCardBackground,
          borderColor: colors.borderLight,
        },
        Shadows.sm,
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.hadithBadge, { backgroundColor: colors.accent + '15' }]}>
          <Text style={[styles.hadithLabel, { color: colors.accent }]}>Hadith</Text>
        </View>
        <View style={[styles.gradeBadge, { backgroundColor: colors.success + '15' }]}>
          <Text style={[styles.gradeLabel, { color: colors.success }]}>
            {hadith.grade.charAt(0).toUpperCase() + hadith.grade.slice(1)}
          </Text>
        </View>
      </View>

      {/* Arabic Text */}
      <Text style={[styles.arabicText, { color: colors.arabicText }]}>
        {hadith.arabicText}
      </Text>

      {/* Translation */}
      <Text style={[styles.translation, { color: colors.text }]}>
        "{hadith.translation}"
      </Text>

      {/* Citation */}
      <View style={styles.footer}>
        <Text style={[styles.citation, { color: colors.citation }]}>
          {formatHadithCitation(hadith)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.base,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  hadithBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  hadithLabel: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  gradeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  gradeLabel: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.semibold,
  },
  arabicText: {
    fontSize: Typography.sizes.arabic,
    lineHeight: Typography.sizes.arabic * Typography.lineHeights.arabic,
    textAlign: 'right',
    marginBottom: Spacing.md,
  },
  translation: {
    fontSize: Typography.sizes.base,
    lineHeight: Typography.sizes.base * Typography.lineHeights.relaxed,
    fontStyle: 'italic',
    marginBottom: Spacing.md,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    paddingTop: Spacing.sm,
  },
  citation: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
});

