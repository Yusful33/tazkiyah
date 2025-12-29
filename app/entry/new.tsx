import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import { createEntry } from '@/services/database';
import { Button } from '@/components/Button';
import { Colors } from '@/constants/Colors';
import { Typography, Spacing, BorderRadius, Moods, MoodType } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

export default function NewEntryScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [content, setContent] = useState('');
  const [selectedMood, setSelectedMood] = useState<MoodType | undefined>();
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!content.trim()) {
      if (Platform.OS === 'web') {
        window.alert('Please write something before saving.');
      } else {
        const { Alert } = await import('react-native');
        Alert.alert('Empty Entry', 'Please write something before saving.');
      }
      return;
    }

    setSaving(true);
    try {
      await createEntry({
        date,
        content: content.trim(),
        mood: selectedMood,
      });
      router.back();
    } catch (error) {
      console.error('Failed to save entry:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to save your entry. Please try again.');
      } else {
        const { Alert } = await import('react-native');
        Alert.alert('Error', 'Failed to save your entry. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  const formatDateForDisplay = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const containerContent = (
    <>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Date Display */}
        <View style={styles.dateContainer}>
          <FontAwesome name="calendar" size={16} color={colors.textSecondary} />
          <Text style={[styles.dateText, { color: colors.textSecondary }]}>
            {formatDateForDisplay(date)}
          </Text>
        </View>

        {/* Mood Selector */}
        <View style={styles.moodSection}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
            How are you feeling?
          </Text>
          <View style={styles.moodContainer}>
            {(Object.keys(Moods) as MoodType[]).map((moodKey) => {
              const mood = Moods[moodKey];
              const isSelected = selectedMood === moodKey;
              return (
                <Pressable
                  key={moodKey}
                  style={[
                    styles.moodButton,
                    {
                      backgroundColor: isSelected ? mood.color + '20' : colors.surface,
                      borderColor: isSelected ? mood.color : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedMood(isSelected ? undefined : moodKey)}
                >
                  <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                  <Text
                    style={[
                      styles.moodLabel,
                      { color: isSelected ? mood.color : colors.textSecondary },
                    ]}
                  >
                    {mood.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Journal Entry Input */}
        <View style={styles.inputSection}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
            What's on your mind?
          </Text>
          <TextInput
            style={[
              styles.textInput,
              {
                backgroundColor: colors.surface,
                color: colors.text,
                borderColor: colors.border,
              },
            ]}
            placeholder="Write your thoughts here..."
            placeholderTextColor={colors.textMuted}
            multiline
            textAlignVertical="top"
            value={content}
            onChangeText={setContent}
            autoFocus
          />
        </View>

        {/* Prompts/Suggestions */}
        <View style={styles.promptsSection}>
          <Text style={[styles.promptsTitle, { color: colors.textSecondary }]}>
            Need inspiration?
          </Text>
          <View style={styles.promptsContainer}>
            {[
              'What am I grateful for today?',
              'What challenged me recently?',
              'How did I feel during prayer?',
              'What would I like to discuss with my counselor?',
            ].map((prompt, index) => (
              <Pressable
                key={index}
                style={[styles.promptChip, { backgroundColor: colors.primary + '10' }]}
                onPress={() => setContent(prev => prev + (prev ? '\n\n' : '') + prompt + '\n')}
              >
                <Text style={[styles.promptText, { color: colors.primary }]}>
                  {prompt}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Save Button */}
      <View style={[styles.footer, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <Button
          title="Save Entry"
          onPress={handleSave}
          loading={saving}
          disabled={!content.trim()}
          style={styles.saveButton}
        />
      </View>
    </>
  );

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {containerContent}
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={100}
    >
      {containerContent}
    </KeyboardAvoidingView>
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
    paddingBottom: Spacing['2xl'],
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  dateText: {
    fontSize: Typography.sizes.sm,
  },
  moodSection: {
    marginBottom: Spacing.lg,
  },
  sectionLabel: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    marginBottom: Spacing.sm,
  },
  moodContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  moodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    gap: 6,
  },
  moodEmoji: {
    fontSize: 16,
  },
  moodLabel: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  inputSection: {
    marginBottom: Spacing.lg,
  },
  textInput: {
    minHeight: 200,
    padding: Spacing.base,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    fontSize: Typography.sizes.base,
    lineHeight: Typography.sizes.base * Typography.lineHeights.relaxed,
  },
  promptsSection: {
    marginBottom: Spacing.lg,
  },
  promptsTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    marginBottom: Spacing.sm,
  },
  promptsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  promptChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  promptText: {
    fontSize: Typography.sizes.sm,
  },
  footer: {
    padding: Spacing.base,
    borderTopWidth: 1,
  },
  saveButton: {
    width: '100%',
  },
});

