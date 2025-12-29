import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import { JournalEntry } from '@/types';
import { getEntryById, updateEntry, deleteEntry } from '@/services/database';
import { Button } from '@/components/Button';
import { Colors } from '@/constants/Colors';
import { Typography, Spacing, BorderRadius, Moods, MoodType } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';

export default function EntryDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState('');
  const [selectedMood, setSelectedMood] = useState<MoodType | undefined>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadEntry();
  }, [id]);

  const loadEntry = async () => {
    if (!id) return;
    try {
      const data = await getEntryById(id);
      if (data) {
        setEntry(data);
        setContent(data.content);
        setSelectedMood(data.mood);
      }
    } catch (error) {
      console.error('Failed to load entry:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to load entry.');
      } else {
        const { Alert } = await import('react-native');
        Alert.alert('Error', 'Failed to load entry.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!id || !content.trim()) return;

    setSaving(true);
    try {
      await updateEntry(id, {
        content: content.trim(),
        mood: selectedMood,
      });
      setIsEditing(false);
      loadEntry();
    } catch (error) {
      console.error('Failed to update entry:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to save changes.');
      } else {
        const { Alert } = await import('react-native');
        Alert.alert('Error', 'Failed to save changes.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm('Are you sure you want to delete this entry? This cannot be undone.');
      if (!confirmed) return;
    } else {
      const { Alert } = await import('react-native');
      Alert.alert(
        'Delete Entry',
        'Are you sure you want to delete this entry? This cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              if (!id) return;
              try {
                await deleteEntry(id);
                router.back();
              } catch (error) {
                console.error('Failed to delete entry:', error);
                Alert.alert('Error', 'Failed to delete entry.');
              }
            },
          },
        ]
      );
      return;
    }

    if (!id) return;
    try {
      await deleteEntry(id);
      router.back();
    } catch (error) {
      console.error('Failed to delete entry:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to delete entry.');
      } else {
        const { Alert } = await import('react-native');
        Alert.alert('Error', 'Failed to delete entry.');
      }
    }
  };

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!entry) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.textSecondary }]}>
          Entry not found
        </Text>
        <Button title="Go Back" onPress={() => router.back()} variant="outline" />
      </View>
    );
  }

  const mood = entry.mood ? Moods[entry.mood] : null;

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <View style={styles.headerButtons}>
              {isEditing ? (
                <Pressable onPress={() => setIsEditing(false)} style={styles.headerButton}>
                  <Text style={[styles.headerButtonText, { color: colors.textSecondary }]}>
                    Cancel
                  </Text>
                </Pressable>
              ) : (
                <>
                  <Pressable onPress={() => setIsEditing(true)} style={styles.headerButton}>
                    <FontAwesome name="pencil" size={18} color={colors.primary} />
                  </Pressable>
                  <Pressable onPress={handleDelete} style={styles.headerButton}>
                    <FontAwesome name="trash" size={18} color={colors.error} />
                  </Pressable>
                </>
              )}
            </View>
          ),
        }}
      />

      {Platform.OS === 'web' ? (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {/* Date and Mood */}
            <View style={styles.header}>
              <View style={styles.dateContainer}>
                <FontAwesome name="calendar" size={16} color={colors.textSecondary} />
                <Text style={[styles.dateText, { color: colors.textSecondary }]}>
                  {formatDate(entry.date)}
                </Text>
              </View>

              {isEditing ? (
                <View style={styles.moodContainer}>
                  {(Object.keys(Moods) as MoodType[]).map((moodKey) => {
                    const m = Moods[moodKey];
                    const isSelected = selectedMood === moodKey;
                    return (
                      <Pressable
                        key={moodKey}
                        style={[
                          styles.moodButton,
                          {
                            backgroundColor: isSelected ? m.color + '20' : colors.surface,
                            borderColor: isSelected ? m.color : colors.border,
                          },
                        ]}
                        onPress={() => setSelectedMood(isSelected ? undefined : moodKey)}
                      >
                        <Text style={styles.moodEmoji}>{m.emoji}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : mood ? (
                <View style={[styles.moodBadge, { backgroundColor: mood.color + '20' }]}>
                  <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                  <Text style={[styles.moodLabel, { color: mood.color }]}>
                    {mood.label}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Content */}
            {isEditing ? (
              <TextInput
                style={[
                  styles.textInput,
                  {
                    backgroundColor: colors.surface,
                    color: colors.text,
                    borderColor: colors.border,
                  },
                ]}
                placeholder="Write your thoughts..."
                placeholderTextColor={colors.textMuted}
                multiline
                textAlignVertical="top"
                value={content}
                onChangeText={setContent}
                autoFocus
              />
            ) : (
              <Text style={[styles.content, { color: colors.text }]}>
                {entry.content}
              </Text>
            )}
          </ScrollView>

          {/* Save Button (when editing) */}
          {isEditing && (
            <View style={[styles.footer, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
              <Button
                title="Save Changes"
                onPress={handleSave}
                loading={saving}
                disabled={!content.trim()}
                style={styles.saveButton}
              />
            </View>
          )}
        </View>
      ) : (
        <KeyboardAvoidingView
          style={[styles.container, { backgroundColor: colors.background }]}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={100}
        >
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {/* Date and Mood */}
            <View style={styles.header}>
              <View style={styles.dateContainer}>
                <FontAwesome name="calendar" size={16} color={colors.textSecondary} />
                <Text style={[styles.dateText, { color: colors.textSecondary }]}>
                  {formatDate(entry.date)}
                </Text>
              </View>

              {isEditing ? (
                <View style={styles.moodContainer}>
                  {(Object.keys(Moods) as MoodType[]).map((moodKey) => {
                    const m = Moods[moodKey];
                    const isSelected = selectedMood === moodKey;
                    return (
                      <Pressable
                        key={moodKey}
                        style={[
                          styles.moodButton,
                          {
                            backgroundColor: isSelected ? m.color + '20' : colors.surface,
                            borderColor: isSelected ? m.color : colors.border,
                          },
                        ]}
                        onPress={() => setSelectedMood(isSelected ? undefined : moodKey)}
                      >
                        <Text style={styles.moodEmoji}>{m.emoji}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : mood ? (
                <View style={[styles.moodBadge, { backgroundColor: mood.color + '20' }]}>
                  <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                  <Text style={[styles.moodLabel, { color: mood.color }]}>
                    {mood.label}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Content */}
            {isEditing ? (
              <TextInput
                style={[
                  styles.textInput,
                  {
                    backgroundColor: colors.surface,
                    color: colors.text,
                    borderColor: colors.border,
                  },
                ]}
                placeholder="Write your thoughts..."
                placeholderTextColor={colors.textMuted}
                multiline
                textAlignVertical="top"
                value={content}
                onChangeText={setContent}
                autoFocus
              />
            ) : (
              <Text style={[styles.content, { color: colors.text }]}>
                {entry.content}
              </Text>
            )}
          </ScrollView>

          {/* Save Button (when editing) */}
          {isEditing && (
            <View style={[styles.footer, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
              <Button
                title="Save Changes"
                onPress={handleSave}
                loading={saving}
                disabled={!content.trim()}
                style={styles.saveButton}
              />
            </View>
          )}
        </KeyboardAvoidingView>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.base,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing['2xl'],
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  headerButton: {
    padding: Spacing.xs,
  },
  headerButtonText: {
    fontSize: Typography.sizes.base,
  },
  header: {
    marginBottom: Spacing.lg,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  dateText: {
    fontSize: Typography.sizes.sm,
  },
  moodContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  moodButton: {
    padding: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  moodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    gap: 6,
  },
  moodEmoji: {
    fontSize: 18,
  },
  moodLabel: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  textInput: {
    minHeight: 300,
    padding: Spacing.base,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    fontSize: Typography.sizes.base,
    lineHeight: Typography.sizes.base * Typography.lineHeights.relaxed,
  },
  content: {
    fontSize: Typography.sizes.base,
    lineHeight: Typography.sizes.base * Typography.lineHeights.relaxed,
  },
  errorText: {
    fontSize: Typography.sizes.base,
  },
  footer: {
    padding: Spacing.base,
    borderTopWidth: 1,
  },
  saveButton: {
    width: '100%',
  },
});

