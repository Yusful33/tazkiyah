import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import { Insight } from '@/types';
import { getRecentEntries } from '@/services/database';
import { hasApiKey } from '@/services/ai';
import { generateInsights, getThemeDisplayName } from '@/services/islamicContent';
import { TopicCard } from '@/components/TopicCard';
import { VerseCard } from '@/components/VerseCard';
import { HadithCard } from '@/components/HadithCard';
import { Button } from '@/components/Button';
import { Colors } from '@/constants/Colors';
import { Typography, Spacing, BorderRadius } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

type ViewState = 'checking' | 'needs_key' | 'needs_entries' | 'ready' | 'loading' | 'success' | 'error';

export default function InsightsTabScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [viewState, setViewState] = useState<ViewState>('checking');
  const [insight, setInsight] = useState<Insight | null>(null);
  const [error, setError] = useState<string>('');
  const [refreshing, setRefreshing] = useState(false);
  const [entryCount, setEntryCount] = useState(0);

  const checkStatus = useCallback(async () => {
    const entries = await getRecentEntries(10);
    setEntryCount(entries.length);

    if (entries.length === 0) {
      setViewState('needs_entries');
      return;
    }

    const hasKey = await hasApiKey();
    if (!hasKey) {
      setViewState('needs_key');
      return;
    }

    setViewState('ready');
  }, []);

  useFocusEffect(
    useCallback(() => {
      checkStatus();
    }, [checkStatus])
  );

  const handleGenerate = async () => {
    setViewState('loading');
    setError('');

    try {
      const entries = await getRecentEntries(10);
      const result = await generateInsights(entries);
      setInsight(result);
      setViewState('success');
    } catch (err) {
      console.error('Failed to generate insights:', err);
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setViewState('error');
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (viewState === 'success') {
      await handleGenerate();
    } else {
      await checkStatus();
    }
    setRefreshing(false);
  }, [viewState, checkStatus]);

  // Render based on state
  const renderContent = () => {
    switch (viewState) {
      case 'checking':
        return (
          <View style={styles.centerContent}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        );

      case 'needs_entries':
        return (
          <View style={styles.centerContent}>
            <View style={[styles.iconContainer, { backgroundColor: colors.primary + '15' }]}>
              <FontAwesome name="book" size={40} color={colors.primary} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              Start Your Journey
            </Text>
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              Write journal entries to receive personalized insights and Islamic guidance for your therapy sessions.
            </Text>
            <Button
              title="Write First Entry"
              onPress={() => router.push('/entry/new')}
              style={{ marginTop: Spacing.lg }}
            />
          </View>
        );

      case 'needs_key':
        return (
          <View style={styles.centerContent}>
            <View style={[styles.iconContainer, { backgroundColor: colors.accent + '15' }]}>
              <FontAwesome name="key" size={40} color={colors.accent} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              Connect to AI
            </Text>
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              Add your Anthropic API key to analyze your journal entries and generate personalized insights.
            </Text>
            <Button
              title="Setup API Key"
              onPress={() => router.push('/insights')}
              style={{ marginTop: Spacing.lg }}
            />
          </View>
        );

      case 'ready':
        return (
          <View style={styles.centerContent}>
            <View style={[styles.iconContainer, { backgroundColor: colors.primary + '15' }]}>
              <FontAwesome name="lightbulb-o" size={40} color={colors.primary} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              Ready for Insights
            </Text>
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              You have {entryCount} journal {entryCount === 1 ? 'entry' : 'entries'} ready to analyze.
            </Text>
            <Button
              title="Generate Insights"
              onPress={handleGenerate}
              style={{ marginTop: Spacing.lg }}
            />
          </View>
        );

      case 'loading':
        return (
          <View style={styles.centerContent}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              Analyzing your journal entries...
            </Text>
            <Text style={[styles.loadingSubtext, { color: colors.textMuted }]}>
              This may take a moment
            </Text>
          </View>
        );

      case 'error':
        return (
          <View style={styles.centerContent}>
            <View style={[styles.iconContainer, { backgroundColor: colors.error + '15' }]}>
              <FontAwesome name="exclamation-triangle" size={40} color={colors.error} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              Something Went Wrong
            </Text>
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              {error}
            </Text>
            <Button
              title="Try Again"
              onPress={handleGenerate}
              style={{ marginTop: Spacing.lg }}
            />
          </View>
        );

      case 'success':
        if (!insight) return null;
        return (
          <>
            {/* Disclaimer */}
            <View style={[styles.disclaimer, { backgroundColor: colors.primary + '10' }]}>
              <FontAwesome name="info-circle" size={14} color={colors.primary} />
              <Text style={[styles.disclaimerText, { color: colors.primary }]}>
                All Islamic references are from verified sources only.
              </Text>
            </View>

            {/* Themes */}
            {insight.themes.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Themes Identified
                </Text>
                <View style={styles.themesContainer}>
                  {insight.themes.map((theme) => (
                    <View
                      key={theme}
                      style={[styles.themeChip, { backgroundColor: colors.primary + '15' }]}
                    >
                      <Text style={[styles.themeText, { color: colors.primary }]}>
                        {getThemeDisplayName(theme)}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Topics */}
            {insight.topics.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Discussion Topics
                </Text>
                {insight.topics.map((topic, index) => (
                  <TopicCard key={topic.id} topic={topic} index={index} />
                ))}
              </View>
            )}

            {/* Verses */}
            {insight.verses.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Quranic Guidance
                </Text>
                {insight.verses.map((verse) => (
                  <VerseCard key={verse.id} verse={verse} />
                ))}
              </View>
            )}

            {/* Hadith */}
            {insight.hadith.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Prophetic Wisdom
                </Text>
                {insight.hadith.map((h) => (
                  <HadithCard key={h.id} hadith={h} />
                ))}
              </View>
            )}

            {/* Regenerate */}
            <Pressable
              style={[styles.regenerateButton, { borderColor: colors.border }]}
              onPress={handleGenerate}
            >
              <FontAwesome name="refresh" size={14} color={colors.primary} />
              <Text style={[styles.regenerateText, { color: colors.primary }]}>
                Generate New Insights
              </Text>
            </Pressable>
          </>
        );
    }
  };

  const isScrollable = viewState === 'success';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {isScrollable ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          {renderContent()}
        </ScrollView>
      ) : (
        <View style={styles.nonScrollContent}>
          {renderContent()}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing['3xl'],
  },
  nonScrollContent: {
    flex: 1,
    padding: Spacing.base,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  description: {
    fontSize: Typography.sizes.base,
    textAlign: 'center',
    lineHeight: Typography.sizes.base * Typography.lineHeights.relaxed,
  },
  loadingText: {
    fontSize: Typography.sizes.lg,
    marginTop: Spacing.lg,
  },
  loadingSubtext: {
    fontSize: Typography.sizes.sm,
    marginTop: Spacing.xs,
  },
  disclaimer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  disclaimerText: {
    flex: 1,
    fontSize: Typography.sizes.sm,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.md,
  },
  themesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  themeChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  themeText: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  regenerateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  regenerateText: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.medium,
  },
});
