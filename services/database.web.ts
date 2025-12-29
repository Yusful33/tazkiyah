/**
 * Database Service - Web-Only Version
 * 
 * Uses IndexedDB exclusively for web. This file is used instead of database.ts on web
 * to prevent any SQLite imports from being bundled.
 */

import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { JournalEntry, JournalEntryInput, QuranVerse, Hadith, ThemeMapping, Insight } from '@/types';
import { quranVerses } from '@/data/quran-verses';
import { hadithCollection } from '@/data/hadith';
import { themeMappings } from '@/data/theme-mappings';

interface TazkiyahDB extends DBSchema {
  journal_entries: {
    key: string;
    value: {
      id: string;
      date: string;
      content: string;
      mood: string | null;
      created_at: number;
      updated_at: number;
    };
    indexes: { 'by-date': string };
  };
  quran_verses: {
    key: string;
    value: {
      id: string;
      surah_number: number;
      ayah_number: number;
      surah_name_arabic: string;
      surah_name_english: string;
      arabic_text: string;
      translation: string;
      translator: string;
    };
  };
  hadith: {
    key: string;
    value: {
      id: string;
      collection: string;
      collection_name: string;
      book_number: number;
      hadith_number: number;
      arabic_text: string;
      translation: string;
      grade: string;
    };
  };
  theme_mappings: {
    key: string;
    value: {
      id: string;
      theme: string;
      reference_type: string;
      reference_id: string;
      relevance_score: number;
    };
    indexes: { 'by-theme': string };
  };
  insights: {
    key: string;
    value: {
      id: string;
      generated_at: number;
      themes: string;
      topics: string;
      verse_ids: string;
      hadith_ids: string;
      entry_ids: string;
    };
  };
}

let db: IDBPDatabase<TazkiyahDB> | null = null;

/**
 * Initialize the database connection and create stores
 */
export async function initDatabase(): Promise<void> {
  try {
    db = await openDB<TazkiyahDB>('tazkiyah', 1, {
      upgrade(db) {
        // Journal entries store
        if (!db.objectStoreNames.contains('journal_entries')) {
          const journalStore = db.createObjectStore('journal_entries', { keyPath: 'id' });
          journalStore.createIndex('by-date', 'date');
        }

        // Quran verses store
        if (!db.objectStoreNames.contains('quran_verses')) {
          db.createObjectStore('quran_verses', { keyPath: 'id' });
        }

        // Hadith store
        if (!db.objectStoreNames.contains('hadith')) {
          db.createObjectStore('hadith', { keyPath: 'id' });
        }

        // Theme mappings store
        if (!db.objectStoreNames.contains('theme_mappings')) {
          const themeStore = db.createObjectStore('theme_mappings', { keyPath: 'id' });
          themeStore.createIndex('by-theme', 'theme');
        }

        // Insights store
        if (!db.objectStoreNames.contains('insights')) {
          db.createObjectStore('insights', { keyPath: 'id' });
        }
      },
    });

    // Seed the Islamic content if not already present
    await seedIslamicContent();
    
    console.log('Database initialized successfully (IndexedDB)');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
}

/**
 * Seed the database with curated Quran verses, Hadith, and theme mappings
 */
async function seedIslamicContent(): Promise<void> {
  if (!db) throw new Error('Database not initialized');

  // Check if data already exists
  const verseCount = await db.count('quran_verses');
  if (verseCount > 0) {
    console.log('Islamic content already seeded');
    return;
  }

  console.log('Seeding Islamic content...');

  // Seed Quran verses
  for (const verse of quranVerses) {
    await db.put('quran_verses', {
      id: verse.id,
      surah_number: verse.surahNumber,
      ayah_number: verse.ayahNumber,
      surah_name_arabic: verse.surahNameArabic,
      surah_name_english: verse.surahNameEnglish,
      arabic_text: verse.arabicText,
      translation: verse.translation,
      translator: verse.translator,
    });
  }

  // Seed Hadith
  for (const hadith of hadithCollection) {
    await db.put('hadith', {
      id: hadith.id,
      collection: hadith.collection,
      collection_name: hadith.collectionName,
      book_number: hadith.bookNumber,
      hadith_number: hadith.hadithNumber,
      arabic_text: hadith.arabicText,
      translation: hadith.translation,
      grade: hadith.grade,
    });
  }

  // Seed theme mappings
  for (const mapping of themeMappings) {
    await db.put('theme_mappings', {
      id: mapping.id,
      theme: mapping.theme,
      reference_type: mapping.referenceType,
      reference_id: mapping.referenceId,
      relevance_score: mapping.relevanceScore,
    });
  }

  console.log('Islamic content seeded successfully');
}

// ============================================
// Journal Entry Operations
// ============================================

export async function createEntry(input: JournalEntryInput): Promise<JournalEntry> {
  if (!db) throw new Error('Database not initialized');

  const id = `entry-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const now = Date.now();

  await db.put('journal_entries', {
    id,
    date: input.date,
    content: input.content,
    mood: input.mood || null,
    created_at: now,
    updated_at: now,
  });

  return {
    id,
    date: input.date,
    content: input.content,
    mood: input.mood,
    createdAt: now,
    updatedAt: now,
  };
}

export async function getAllEntries(): Promise<JournalEntry[]> {
  if (!db) throw new Error('Database not initialized');

  const entries = await db.getAll('journal_entries');
  return entries
    .sort((a, b) => {
      const dateCompare = b.date.localeCompare(a.date);
      return dateCompare !== 0 ? dateCompare : b.created_at - a.created_at;
    })
    .map(entry => ({
      id: entry.id,
      date: entry.date,
      content: entry.content,
      mood: entry.mood as JournalEntry['mood'],
      createdAt: entry.created_at,
      updatedAt: entry.updated_at,
    }));
}

export async function getEntryById(id: string): Promise<JournalEntry | null> {
  if (!db) throw new Error('Database not initialized');

  const entry = await db.get('journal_entries', id);
  if (!entry) return null;

  return {
    id: entry.id,
    date: entry.date,
    content: entry.content,
    mood: entry.mood as JournalEntry['mood'],
    createdAt: entry.created_at,
    updatedAt: entry.updated_at,
  };
}

export async function updateEntry(id: string, input: Partial<JournalEntryInput>): Promise<JournalEntry | null> {
  if (!db) throw new Error('Database not initialized');

  const existing = await getEntryById(id);
  if (!existing) return null;

  const now = Date.now();

  await db.put('journal_entries', {
    id: existing.id,
    date: input.date || existing.date,
    content: input.content || existing.content,
    mood: input.mood !== undefined ? input.mood : existing.mood,
    created_at: existing.createdAt,
    updated_at: now,
  });

  return {
    ...existing,
    date: input.date || existing.date,
    content: input.content || existing.content,
    mood: input.mood !== undefined ? input.mood : existing.mood,
    updatedAt: now,
  };
}

export async function deleteEntry(id: string): Promise<boolean> {
  if (!db) throw new Error('Database not initialized');
  await db.delete('journal_entries', id);
  return true;
}

export async function getRecentEntries(limit: number = 10): Promise<JournalEntry[]> {
  if (!db) throw new Error('Database not initialized');

  const entries = await db.getAll('journal_entries');
  return entries
    .sort((a, b) => {
      const dateCompare = b.date.localeCompare(a.date);
      return dateCompare !== 0 ? dateCompare : b.created_at - a.created_at;
    })
    .slice(0, limit)
    .map(entry => ({
      id: entry.id,
      date: entry.date,
      content: entry.content,
      mood: entry.mood as JournalEntry['mood'],
      createdAt: entry.created_at,
      updatedAt: entry.updated_at,
    }));
}

// ============================================
// Islamic Content Retrieval
// ============================================

export async function getVersesByTheme(theme: string, limit: number = 3): Promise<QuranVerse[]> {
  if (!db) throw new Error('Database not initialized');

  // Get theme mappings for this theme
  const mappings = await db.getAllFromIndex('theme_mappings', 'by-theme', theme);
  const quranMappings = mappings
    .filter(m => m.reference_type === 'quran')
    .sort((a, b) => b.relevance_score - a.relevance_score)
    .slice(0, limit);

  const verses: QuranVerse[] = [];
  for (const mapping of quranMappings) {
    const verse = await db.get('quran_verses', mapping.reference_id);
    if (verse) {
      verses.push({
        id: verse.id,
        surahNumber: verse.surah_number,
        ayahNumber: verse.ayah_number,
        surahNameArabic: verse.surah_name_arabic,
        surahNameEnglish: verse.surah_name_english,
        arabicText: verse.arabic_text,
        translation: verse.translation,
        translator: verse.translator,
      });
    }
  }
  return verses;
}

export async function getHadithByTheme(theme: string, limit: number = 2): Promise<Hadith[]> {
  if (!db) throw new Error('Database not initialized');

  // Get theme mappings for this theme
  const mappings = await db.getAllFromIndex('theme_mappings', 'by-theme', theme);
  const hadithMappings = mappings
    .filter(m => m.reference_type === 'hadith')
    .sort((a, b) => b.relevance_score - a.relevance_score)
    .slice(0, limit);

  const hadithList: Hadith[] = [];
  for (const mapping of hadithMappings) {
    const h = await db.get('hadith', mapping.reference_id);
    if (h) {
      hadithList.push({
        id: h.id,
        collection: h.collection as 'bukhari' | 'muslim',
        collectionName: h.collection_name,
        bookNumber: h.book_number,
        hadithNumber: h.hadith_number,
        arabicText: h.arabic_text,
        translation: h.translation,
        grade: 'sahih' as const,
      });
    }
  }
  return hadithList;
}

export async function getReferencesByThemes(themes: string[]): Promise<{
  verses: QuranVerse[];
  hadith: Hadith[];
}> {
  const verses: QuranVerse[] = [];
  const hadith: Hadith[] = [];
  const seenVerseIds = new Set<string>();
  const seenHadithIds = new Set<string>();

  for (const theme of themes) {
    const themeVerses = await getVersesByTheme(theme, 2);
    const themeHadith = await getHadithByTheme(theme, 1);

    // Avoid duplicates
    for (const verse of themeVerses) {
      if (!seenVerseIds.has(verse.id)) {
        seenVerseIds.add(verse.id);
        verses.push(verse);
      }
    }

    for (const h of themeHadith) {
      if (!seenHadithIds.has(h.id)) {
        seenHadithIds.add(h.id);
        hadith.push(h);
      }
    }
  }

  // Limit total results
  return {
    verses: verses.slice(0, 5),
    hadith: hadith.slice(0, 3),
  };
}

export async function getVerseById(id: string): Promise<QuranVerse | null> {
  if (!db) throw new Error('Database not initialized');

  const verse = await db.get('quran_verses', id);
  if (!verse) return null;

  return {
    id: verse.id,
    surahNumber: verse.surah_number,
    ayahNumber: verse.ayah_number,
    surahNameArabic: verse.surah_name_arabic,
    surahNameEnglish: verse.surah_name_english,
    arabicText: verse.arabic_text,
    translation: verse.translation,
    translator: verse.translator,
  };
}

export async function getHadithById(id: string): Promise<Hadith | null> {
  if (!db) throw new Error('Database not initialized');

  const h = await db.get('hadith', id);
  if (!h) return null;

  return {
    id: h.id,
    collection: h.collection as 'bukhari' | 'muslim',
    collectionName: h.collection_name,
    bookNumber: h.book_number,
    hadithNumber: h.hadith_number,
    arabicText: h.arabic_text,
    translation: h.translation,
    grade: 'sahih' as const,
  };
}

export async function hasThemeMapping(theme: string): Promise<boolean> {
  if (!db) throw new Error('Database not initialized');

  const mappings = await db.getAllFromIndex('theme_mappings', 'by-theme', theme);
  return mappings.length > 0;
}

export async function getAllThemes(): Promise<string[]> {
  if (!db) throw new Error('Database not initialized');

  const mappings = await db.getAll('theme_mappings');
  const themes = new Set(mappings.map(m => m.theme));
  return Array.from(themes).sort();
}

