import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { QuranVerse } from '@/types';
import { Colors } from '@/constants/Colors';
import { Typography, Spacing, BorderRadius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { formatVerseCitation } from '@/services/islamicContent';

interface VerseCardProps {
  verse: QuranVerse;
}

export function VerseCard({ verse }: VerseCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.verseCardBackground,
          borderColor: colors.borderLight,
        },
        Shadows.sm,
      ]}
    >
      {/* Header with Surah info */}
      <View style={styles.header}>
        <View style={[styles.quranBadge, { backgroundColor: colors.primary + '15' }]}>
          <Text style={[styles.quranLabel, { color: colors.primary }]}>Quran</Text>
        </View>
        <Text style={[styles.surahArabic, { color: colors.textMuted }]}>
          {verse.surahNameArabic}
        </Text>
      </View>

      {/* Arabic Text */}
      <Text style={[styles.arabicText, { color: colors.arabicText }]}>
        {verse.arabicText}
      </Text>

      {/* Translation */}
      <Text style={[styles.translation, { color: colors.text }]}>
        "{verse.translation}"
      </Text>

      {/* Citation */}
      <View style={styles.footer}>
        <Text style={[styles.citation, { color: colors.citation }]}>
          {formatVerseCitation(verse)}
        </Text>
        <Text style={[styles.translator, { color: colors.textMuted }]}>
          {verse.translator}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  quranBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  quranLabel: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  surahArabic: {
    fontSize: Typography.sizes.sm,
  },
  arabicText: {
    fontSize: Typography.sizes.arabicLarge,
    lineHeight: Typography.sizes.arabicLarge * Typography.lineHeights.arabic,
    textAlign: 'right',
    marginBottom: Spacing.md,
    fontWeight: Typography.weights.normal,
  },
  translation: {
    fontSize: Typography.sizes.base,
    lineHeight: Typography.sizes.base * Typography.lineHeights.relaxed,
    fontStyle: 'italic',
    marginBottom: Spacing.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    paddingTop: Spacing.sm,
  },
  citation: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  translator: {
    fontSize: Typography.sizes.xs,
  },
});

