/**
 * Tazkiyah Type Definitions
 */

import { MoodType } from '@/constants/Theme';

// ============================================
// Journal Entry Types
// ============================================

export interface JournalEntry {
  id: string;
  date: string; // ISO date string
  content: string;
  mood?: MoodType;
  createdAt: number; // Unix timestamp
  updatedAt: number; // Unix timestamp
}

export interface JournalEntryInput {
  date: string;
  content: string;
  mood?: MoodType;
}

// ============================================
// Quran & Hadith Types
// ============================================

export interface QuranVerse {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  surahNameArabic: string;
  surahNameEnglish: string;
  arabicText: string;
  translation: string;
  translator: string;
}

export interface Hadith {
  id: string;
  collection: 'bukhari' | 'muslim';
  collectionName: string; // "Sahih al-Bukhari" | "Sahih Muslim"
  bookNumber: number;
  hadithNumber: number;
  arabicText: string;
  translation: string;
  grade: 'sahih';
}

export interface ThemeMapping {
  id: string;
  theme: string;
  referenceType: 'quran' | 'hadith';
  referenceId: string;
  relevanceScore: number;
}

// ============================================
// AI Analysis Types
// ============================================

export interface TherapyTopic {
  id: string;
  title: string;
  reasoning: string;
  relatedEntryIds: string[];
}

export interface AIAnalysisResult {
  themes: string[];
  topics: TherapyTopic[];
}

export interface Insight {
  id: string;
  generatedAt: number;
  themes: string[];
  topics: TherapyTopic[];
  verses: QuranVerse[];
  hadith: Hadith[];
  entryIds: string[]; // Which entries were analyzed
}

// ============================================
// Theme Categories
// ============================================

export const ThemeCategories = {
  emotional: [
    'anxiety',
    'grief',
    'gratitude',
    'anger',
    'loneliness',
    'hope',
    'patience',
    'fear',
    'sadness',
    'joy',
    'peace',
  ],
  relational: [
    'marriage',
    'spouse_trust',
    'parenting',
    'family_conflict',
    'friendship',
    'community',
    'isolation',
  ],
  life: [
    'work_stress',
    'financial_concern',
    'health',
    'major_decisions',
    'life_transitions',
    'loss',
  ],
  character: [
    'pride',
    'humility',
    'jealousy',
    'forgiveness',
    'self_improvement',
    'honesty',
    'kindness',
  ],
  practice: [
    'prayer_struggle',
    'faith_doubt',
    'seeking_knowledge',
    'remembrance',
    'repentance',
    'trust_in_allah',
  ],
} as const;

export type ThemeCategory = keyof typeof ThemeCategories;
export type Theme = (typeof ThemeCategories)[ThemeCategory][number];

