import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TextInput,
  Pressable,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import { Insight } from '@/types';
import { getRecentEntries } from '@/services/database';
import { hasApiKey, setApiKey, testApiConnection } from '@/services/ai';
import { generateInsights, getThemeDisplayName, getThemeCategory } from '@/services/islamicContent';
import { TopicCard } from '@/components/TopicCard';
import { VerseCard } from '@/components/VerseCard';
import { HadithCard } from '@/components/HadithCard';
import { Button } from '@/components/Button';
import { Colors } from '@/constants/Colors';
import { Typography, Spacing, BorderRadius } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

type ViewState = 'checking' | 'needs_key' | 'loading' | 'success' | 'error' | 'no_entries';

export default function InsightsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [viewState, setViewState] = useState<ViewState>('checking');
  const [insight, setInsight] = useState<Insight | null>(null);
  const [error, setError] = useState<string>('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [savingKey, setSavingKey] = useState(false);

  useEffect(() => {
    checkAndGenerate();
  }, []);

  const checkAndGenerate = async () => {
    setViewState('checking');

    // Check if we have entries
    const entries = await getRecentEntries(10);
    if (entries.length === 0) {
      setViewState('no_entries');
      return;
    }

    // Check if API key is set
    const hasKey = await hasApiKey();
    if (!hasKey) {
      setViewState('needs_key');
      return;
    }

    // Generate insights
    await generateInsightsFlow();
  };

  const generateInsightsFlow = async () => {
    setViewState('loading');
    setError('');

    try {
      const entries = await getRecentEntries(10);
      if (entries.length === 0) {
        setViewState('no_entries');
        return;
      }

      const result = await generateInsights(entries);
      setInsight(result);
      setViewState('success');
    } catch (err) {
      console.error('Failed to generate insights:', err);
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setViewState('error');
    }
  };

  const handleSaveApiKey = async () => {
    if (!apiKeyInput.trim()) {
      if (Platform.OS === 'web') {
        window.alert('Please enter your API key');
      } else {
        const { Alert } = await import('react-native');
        Alert.alert('Error', 'Please enter your API key');
      }
      return;
    }

    setSavingKey(true);
    try {
      await setApiKey(apiKeyInput.trim());
      
      // Test the connection
      const isValid = await testApiConnection();
      if (!isValid) {
        if (Platform.OS === 'web') {
          window.alert('The API key appears to be invalid. Please check and try again.');
        } else {
          const { Alert } = await import('react-native');
          Alert.alert('Invalid Key', 'The API key appears to be invalid. Please check and try again.');
        }
        setSavingKey(false);
        return;
      }

      setApiKeyInput('');
      await generateInsightsFlow();
    } catch (err) {
      if (Platform.OS === 'web') {
        window.alert('Failed to save API key');
      } else {
        const { Alert } = await import('react-native');
        Alert.alert('Error', 'Failed to save API key');
      }
    } finally {
      setSavingKey(false);
    }
  };

  // Render API key input screen
  const renderNeedsKey = () => (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.centerContent}>
      <View style={[styles.keyContainer, { backgroundColor: colors.surface }]}>
        <View style={[styles.iconContainer, { backgroundColor: colors.primary + '15' }]}>
          <FontAwesome name="key" size={32} color={colors.primary} />
        </View>
        
        <Text style={[styles.keyTitle, { color: colors.text }]}>
          Connect to AI
        </Text>
        
        <Text style={[styles.keyDescription, { color: colors.textSecondary }]}>
          To analyze your journal entries and generate personalized insights, please enter your Anthropic API key.
        </Text>

        <TextInput
          style={[
            styles.keyInput,
            {
              backgroundColor: colors.background,
              color: colors.text,
              borderColor: colors.border,
            },
          ]}
          placeholder="sk-ant-..."
          placeholderTextColor={colors.textMuted}
          value={apiKeyInput}
          onChangeText={setApiKeyInput}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry
        />

        <Button
          title="Save & Continue"
          onPress={handleSaveApiKey}
          loading={savingKey}
          disabled={!apiKeyInput.trim()}
          style={styles.keyButton}
        />

        <Text style={[styles.keyHint, { color: colors.textMuted }]}>
          Get your API key from console.anthropic.com
        </Text>
      </View>
    </ScrollView>
  );

  // Render loading state
  const renderLoading = () => (
    <View style={[styles.container, styles.centerContent, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
        Analyzing your journal entries...
      </Text>
      <Text style={[styles.loadingSubtext, { color: colors.textMuted }]}>
        This may take a moment
      </Text>
    </View>
  );

  // Render no entries state
  const renderNoEntries = () => (
    <View style={[styles.container, styles.centerContent, { backgroundColor: colors.background }]}>
      <View style={[styles.iconContainer, { backgroundColor: colors.primary + '15' }]}>
        <FontAwesome name="book" size={32} color={colors.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        No Entries Yet
      </Text>
      <Text style={[styles.emptyDescription, { color: colors.textSecondary }]}>
        Start journaling to receive personalized insights and Islamic guidance.
      </Text>
      <Button
        title="Write First Entry"
        onPress={() => router.push('/entry/new')}
        style={{ marginTop: Spacing.lg }}
      />
    </View>
  );

  // Render error state
  const renderError = () => (
    <View style={[styles.container, styles.centerContent, { backgroundColor: colors.background }]}>
      <View style={[styles.iconContainer, { backgroundColor: colors.error + '15' }]}>
        <FontAwesome name="exclamation-triangle" size={32} color={colors.error} />
      </View>
      <Text style={[styles.errorTitle, { color: colors.text }]}>
        Something Went Wrong
      </Text>
      <Text style={[styles.errorDescription, { color: colors.textSecondary }]}>
        {error}
      </Text>
      <Button
        title="Try Again"
        onPress={checkAndGenerate}
        style={{ marginTop: Spacing.lg }}
      />
    </View>
  );

  // Render success state with insights
  const renderInsights = () => {
    if (!insight) return null;

    // Group themes by category
    const themesByCategory: Record<string, string[]> = {};
    for (const theme of insight.themes) {
      const category = getThemeCategory(theme);
      if (!themesByCategory[category]) {
        themesByCategory[category] = [];
      }
      themesByCategory[category].push(theme);
    }

    return (
      <ScrollView 
        style={[styles.scrollView, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Disclaimer */}
        <View style={[styles.disclaimer, { backgroundColor: colors.primary + '10' }]}>
          <FontAwesome name="info-circle" size={16} color={colors.primary} />
          <Text style={[styles.disclaimerText, { color: colors.primary }]}>
            All Quran and Hadith references are from verified sources only.
          </Text>
        </View>

        {/* Themes Identified */}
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

        {/* Discussion Topics */}
        {insight.topics.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Topics to Discuss
            </Text>
            <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
              Suggested conversation starters for your next counseling session
            </Text>
            {insight.topics.map((topic, index) => (
              <TopicCard key={topic.id} topic={topic} index={index} />
            ))}
          </View>
        )}

        {/* Quranic Guidance */}
        {insight.verses.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Quranic Guidance
            </Text>
            <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
              Relevant verses from the Quran
            </Text>
            {insight.verses.map((verse) => (
              <VerseCard key={verse.id} verse={verse} />
            ))}
          </View>
        )}

        {/* Prophetic Wisdom */}
        {insight.hadith.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Prophetic Wisdom
            </Text>
            <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
              Authentic Hadith from verified collections
            </Text>
            {insight.hadith.map((h) => (
              <HadithCard key={h.id} hadith={h} />
            ))}
          </View>
        )}

        {/* Regenerate Button */}
        <View style={styles.regenerateContainer}>
          <Pressable
            style={[styles.regenerateButton, { borderColor: colors.border }]}
            onPress={generateInsightsFlow}
          >
            <FontAwesome name="refresh" size={16} color={colors.primary} />
            <Text style={[styles.regenerateText, { color: colors.primary }]}>
              Generate New Insights
            </Text>
          </Pressable>
        </View>

        {/* Footer spacing */}
        <View style={{ height: Spacing['2xl'] }} />
      </ScrollView>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {viewState === 'checking' && renderLoading()}
      {viewState === 'needs_key' && renderNeedsKey()}
      {viewState === 'loading' && renderLoading()}
      {viewState === 'no_entries' && renderNoEntries()}
      {viewState === 'error' && renderError()}
      {viewState === 'success' && renderInsights()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.base,
  },
  loadingText: {
    fontSize: Typography.sizes.lg,
    marginTop: Spacing.lg,
  },
  loadingSubtext: {
    fontSize: Typography.sizes.sm,
    marginTop: Spacing.xs,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.sm,
  },
  emptyDescription: {
    fontSize: Typography.sizes.base,
    textAlign: 'center',
    lineHeight: Typography.sizes.base * Typography.lineHeights.relaxed,
  },
  errorTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.sm,
  },
  errorDescription: {
    fontSize: Typography.sizes.base,
    textAlign: 'center',
    lineHeight: Typography.sizes.base * Typography.lineHeights.relaxed,
  },
  keyContainer: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    maxWidth: 400,
    width: '100%',
  },
  keyTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.sm,
  },
  keyDescription: {
    fontSize: Typography.sizes.base,
    textAlign: 'center',
    lineHeight: Typography.sizes.base * Typography.lineHeights.relaxed,
    marginBottom: Spacing.lg,
  },
  keyInput: {
    width: '100%',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    fontSize: Typography.sizes.base,
    marginBottom: Spacing.md,
  },
  keyButton: {
    width: '100%',
  },
  keyHint: {
    fontSize: Typography.sizes.sm,
    marginTop: Spacing.md,
    textAlign: 'center',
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
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.xs,
  },
  sectionSubtitle: {
    fontSize: Typography.sizes.sm,
    marginBottom: Spacing.md,
  },
  themesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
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
  regenerateContainer: {
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  regenerateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  regenerateText: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.medium,
  },
});

