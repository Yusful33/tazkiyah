/**
 * Islamic Content Service
 * 
 * Retrieves verified Quran verses and Hadith based on identified themes.
 * This is the RAG (Retrieval-Augmented Generation) component that ensures
 * we only show 100% verified Islamic content.
 */

import { QuranVerse, Hadith, AIAnalysisResult, Insight, JournalEntry } from '@/types';
import { getReferencesByThemes, hasThemeMapping } from '@/services/database';
import { analyzeEntries } from '@/services/ai';

/**
 * Generate full insights from journal entries
 * 
 * This is the main function that:
 * 1. Uses AI to identify themes from entries
 * 2. Retrieves verified Quran/Hadith from database
 * 3. Returns a complete Insight object
 */
export async function generateInsights(entries: JournalEntry[]): Promise<Insight> {
  if (entries.length === 0) {
    throw new Error('No entries to analyze');
  }

  // Step 1: Get AI analysis (themes + topics)
  const aiResult = await analyzeEntries(entries);

  // Step 2: Filter themes to only those with database mappings
  const validThemes: string[] = [];
  for (const theme of aiResult.themes) {
    const hasMapping = await hasThemeMapping(theme);
    if (hasMapping) {
      validThemes.push(theme);
    }
  }

  // Step 3: Retrieve verified Islamic content
  const { verses, hadith } = await getReferencesByThemes(validThemes);

  // Step 4: Build and return the insight
  const insight: Insight = {
    id: `insight-${Date.now()}`,
    generatedAt: Date.now(),
    themes: validThemes,
    topics: aiResult.topics,
    verses,
    hadith,
    entryIds: entries.map(e => e.id),
  };

  return insight;
}

/**
 * Get Islamic content for specific themes (without AI analysis)
 * Useful when themes are already known
 */
export async function getContentForThemes(themes: string[]): Promise<{
  verses: QuranVerse[];
  hadith: Hadith[];
}> {
  // Filter to valid themes
  const validThemes: string[] = [];
  for (const theme of themes) {
    const hasMapping = await hasThemeMapping(theme);
    if (hasMapping) {
      validThemes.push(theme);
    }
  }

  return getReferencesByThemes(validThemes);
}

/**
 * Format a Quran verse citation
 */
export function formatVerseCitation(verse: QuranVerse): string {
  return `Surah ${verse.surahNameEnglish} (${verse.surahNumber}:${verse.ayahNumber})`;
}

/**
 * Format a Hadith citation
 */
export function formatHadithCitation(hadith: Hadith): string {
  return `${hadith.collectionName}, Hadith ${hadith.hadithNumber}`;
}

/**
 * Get a display-friendly theme name
 */
export function getThemeDisplayName(theme: string): string {
  const displayNames: Record<string, string> = {
    // Emotional
    anxiety: 'Anxiety & Worry',
    grief: 'Grief & Loss',
    gratitude: 'Gratitude',
    anger: 'Anger',
    loneliness: 'Loneliness',
    hope: 'Hope',
    patience: 'Patience',
    fear: 'Fear',
    sadness: 'Sadness',
    joy: 'Joy',
    peace: 'Inner Peace',
    
    // Relational
    marriage: 'Marriage',
    spouse_trust: 'Trust in Marriage',
    parenting: 'Parenting',
    family_conflict: 'Family Conflict',
    friendship: 'Friendship',
    community: 'Community',
    isolation: 'Isolation',
    
    // Life
    work_stress: 'Work Stress',
    financial_concern: 'Financial Concerns',
    health: 'Health',
    major_decisions: 'Major Decisions',
    life_transitions: 'Life Transitions',
    loss: 'Loss',
    hardship: 'Hardship',
    
    // Character
    pride: 'Pride',
    humility: 'Humility',
    jealousy: 'Jealousy',
    forgiveness: 'Forgiveness',
    self_improvement: 'Self-Improvement',
    honesty: 'Honesty',
    kindness: 'Kindness',
    
    // Practice
    prayer_struggle: 'Prayer Struggles',
    faith_doubt: 'Faith & Doubt',
    seeking_knowledge: 'Seeking Knowledge',
    remembrance: 'Remembrance of Allah',
    repentance: 'Repentance',
    trust_in_allah: 'Trust in Allah (Tawakkul)',
  };

  return displayNames[theme] || theme.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

/**
 * Get theme category
 */
export function getThemeCategory(theme: string): string {
  const categories: Record<string, string[]> = {
    'Emotional': ['anxiety', 'grief', 'gratitude', 'anger', 'loneliness', 'hope', 'patience', 'fear', 'sadness', 'joy', 'peace'],
    'Relational': ['marriage', 'spouse_trust', 'parenting', 'family_conflict', 'friendship', 'community', 'isolation'],
    'Life Situations': ['work_stress', 'financial_concern', 'health', 'major_decisions', 'life_transitions', 'loss', 'hardship'],
    'Character': ['pride', 'humility', 'jealousy', 'forgiveness', 'self_improvement', 'honesty', 'kindness'],
    'Islamic Practice': ['prayer_struggle', 'faith_doubt', 'seeking_knowledge', 'remembrance', 'repentance', 'trust_in_allah'],
  };

  for (const [category, themes] of Object.entries(categories)) {
    if (themes.includes(theme)) {
      return category;
    }
  }

  return 'Other';
}

