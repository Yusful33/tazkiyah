import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import { TherapyTopic } from '@/types';
import { Colors } from '@/constants/Colors';
import { Typography, Spacing, BorderRadius, Shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

interface TopicCardProps {
  topic: TherapyTopic;
  index: number;
}

export function TopicCard({ topic, index }: TopicCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.cardBackground,
          borderColor: colors.borderLight,
        },
        Shadows.sm,
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.numberBadge, { backgroundColor: colors.primary }]}>
          <Text style={styles.number}>{index + 1}</Text>
        </View>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
          {topic.title}
        </Text>
      </View>

      <Text style={[styles.reasoning, { color: colors.textSecondary }]}>
        {topic.reasoning}
      </Text>

      <View style={styles.footer}>
        <FontAwesome name="commenting-o" size={14} color={colors.textMuted} />
        <Text style={[styles.footerText, { color: colors.textMuted }]}>
          Discuss with your counselor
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
    alignItems: 'flex-start',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  numberBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  number: {
    color: '#FFFFFF',
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.bold,
  },
  title: {
    flex: 1,
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    lineHeight: Typography.sizes.lg * 1.3,
  },
  reasoning: {
    fontSize: Typography.sizes.base,
    lineHeight: Typography.sizes.base * Typography.lineHeights.relaxed,
    marginLeft: 28 + Spacing.md, // Align with title
    marginBottom: Spacing.md,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginLeft: 28 + Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  footerText: {
    fontSize: Typography.sizes.sm,
  },
});

