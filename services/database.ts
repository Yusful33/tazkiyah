/**
 * Database Service - Web-Compatible
 * 
 * Uses IndexedDB for web, SQLite for mobile platforms.
 * Handles all database operations for journal entries and Islamic content.
 */

import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { JournalEntry, JournalEntryInput, QuranVerse, Hadith, ThemeMapping, Insight } from '@/types';
import { quranVerses } from '@/data/quran-verses';
import { hadithCollection } from '@/data/hadith';
import { themeMappings } from '@/data/theme-mappings';
import { Platform } from 'react-native';

// Check if we're on web - prioritize window check since Platform.OS might not be set correctly
const isWeb = typeof window !== 'undefined' && typeof window.document !== 'undefined';

// Helper to safely import SQLite only on mobile - this prevents webpack from bundling it on web
async function getSQLite() {
  // Double-check we're not on web
  if (typeof window !== 'undefined' && typeof window.document !== 'undefined') {
    throw new Error('SQLite is not available on web. Use IndexedDB instead.');
  }
  // Use a string literal to help webpack tree-shake this on web
  const SQLite = await import('expo-sqlite' as any);
  return SQLite;
}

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
    if (isWeb) {
      // Use IndexedDB for web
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
    } else {
      // For mobile, use SQLite
      try {
        const SQLite = await getSQLite();
        const sqliteDb = await SQLite.openDatabaseAsync('tazkiyah.db');
      
      await sqliteDb.execAsync(`
      CREATE TABLE IF NOT EXISTS journal_entries (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        content TEXT NOT NULL,
        mood TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
        CREATE INDEX IF NOT EXISTS idx_journal_date ON journal_entries(date);

      CREATE TABLE IF NOT EXISTS quran_verses (
        id TEXT PRIMARY KEY,
        surah_number INTEGER NOT NULL,
        ayah_number INTEGER NOT NULL,
        surah_name_arabic TEXT NOT NULL,
        surah_name_english TEXT NOT NULL,
        arabic_text TEXT NOT NULL,
        translation TEXT NOT NULL,
        translator TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS hadith (
        id TEXT PRIMARY KEY,
        collection TEXT NOT NULL,
        collection_name TEXT NOT NULL,
        book_number INTEGER NOT NULL,
        hadith_number INTEGER NOT NULL,
        arabic_text TEXT NOT NULL,
        translation TEXT NOT NULL,
        grade TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS theme_mappings (
        id TEXT PRIMARY KEY,
        theme TEXT NOT NULL,
        reference_type TEXT NOT NULL,
        reference_id TEXT NOT NULL,
        relevance_score INTEGER NOT NULL
      );
        CREATE INDEX IF NOT EXISTS idx_theme_mappings_theme ON theme_mappings(theme);

      CREATE TABLE IF NOT EXISTS insights (
        id TEXT PRIMARY KEY,
        generated_at INTEGER NOT NULL,
        themes TEXT NOT NULL,
        topics TEXT NOT NULL,
        verse_ids TEXT NOT NULL,
        hadith_ids TEXT NOT NULL,
        entry_ids TEXT NOT NULL
      );
      `);

        await seedIslamicContentSQLite(sqliteDb);
        console.log('Database initialized successfully (SQLite)');
      } catch (error) {
        // Fallback to IndexedDB if SQLite fails (e.g., on web)
        console.warn('SQLite not available, falling back to IndexedDB:', error);
        db = await openDB<TazkiyahDB>('tazkiyah', 1, {
          upgrade(db) {
            if (!db.objectStoreNames.contains('journal_entries')) {
              const journalStore = db.createObjectStore('journal_entries', { keyPath: 'id' });
              journalStore.createIndex('by-date', 'date');
            }
            if (!db.objectStoreNames.contains('quran_verses')) {
              db.createObjectStore('quran_verses', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('hadith')) {
              db.createObjectStore('hadith', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('theme_mappings')) {
              const themeStore = db.createObjectStore('theme_mappings', { keyPath: 'id' });
              themeStore.createIndex('by-theme', 'theme');
            }
            if (!db.objectStoreNames.contains('insights')) {
              db.createObjectStore('insights', { keyPath: 'id' });
            }
          },
        });
    await seedIslamicContent();
        console.log('Database initialized successfully (IndexedDB fallback)');
      }
    }
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
}

/**
 * Seed the database with curated Quran verses, Hadith, and theme mappings (IndexedDB)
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

/**
 * Seed SQLite database (for mobile)
 */
async function seedIslamicContentSQLite(sqliteDb: any): Promise<void> {
  const existingVerses = await sqliteDb.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM quran_verses'
  );

  if (existingVerses && existingVerses.count > 0) {
    console.log('Islamic content already seeded');
    return;
  }

  console.log('Seeding Islamic content...');

  for (const verse of quranVerses) {
    await sqliteDb.runAsync(
      `INSERT OR REPLACE INTO quran_verses 
       (id, surah_number, ayah_number, surah_name_arabic, surah_name_english, arabic_text, translation, translator)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [verse.id, verse.surahNumber, verse.ayahNumber, verse.surahNameArabic, verse.surahNameEnglish, verse.arabicText, verse.translation, verse.translator]
    );
  }

  for (const hadith of hadithCollection) {
    await sqliteDb.runAsync(
      `INSERT OR REPLACE INTO hadith 
       (id, collection, collection_name, book_number, hadith_number, arabic_text, translation, grade)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [hadith.id, hadith.collection, hadith.collectionName, hadith.bookNumber, hadith.hadithNumber, hadith.arabicText, hadith.translation, hadith.grade]
    );
  }

  for (const mapping of themeMappings) {
    await sqliteDb.runAsync(
      `INSERT OR REPLACE INTO theme_mappings 
       (id, theme, reference_type, reference_id, relevance_score)
       VALUES (?, ?, ?, ?, ?)`,
      [mapping.id, mapping.theme, mapping.referenceType, mapping.referenceId, mapping.relevanceScore]
    );
  }

  console.log('Islamic content seeded successfully');
}

// ============================================
// Journal Entry Operations
// ============================================

/**
 * Create a new journal entry
 */
export async function createEntry(input: JournalEntryInput): Promise<JournalEntry> {
  if (!db && isWeb) throw new Error('Database not initialized');

  const id = `entry-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const now = Date.now();

  if (isWeb && db) {
    await db.put('journal_entries', {
      id,
      date: input.date,
      content: input.content,
      mood: input.mood || null,
      created_at: now,
      updated_at: now,
    });
  } else {
    // SQLite fallback
    const SQLite = await getSQLite();
    const sqliteDb = await SQLite.openDatabaseAsync('tazkiyah.db');
    await sqliteDb.runAsync(
    `INSERT INTO journal_entries (id, date, content, mood, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, input.date, input.content, input.mood || null, now, now]
  );
  }

  return {
    id,
    date: input.date,
    content: input.content,
    mood: input.mood,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Get all journal entries, sorted by date (newest first)
 */
export async function getAllEntries(): Promise<JournalEntry[]> {
  if (!db && isWeb) throw new Error('Database not initialized');

  if (isWeb && db) {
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
  } else {
    // SQLite fallback
    const SQLite = await getSQLite();
    const sqliteDb = await SQLite.openDatabaseAsync('tazkiyah.db');
    const rows = await sqliteDb.getAllAsync<{
    id: string;
    date: string;
    content: string;
    mood: string | null;
    created_at: number;
    updated_at: number;
  }>('SELECT * FROM journal_entries ORDER BY date DESC, created_at DESC');

  return rows.map(row => ({
    id: row.id,
    date: row.date,
    content: row.content,
    mood: row.mood as JournalEntry['mood'],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
  }
}

/**
 * Get a single journal entry by ID
 */
export async function getEntryById(id: string): Promise<JournalEntry | null> {
  if (!db && isWeb) throw new Error('Database not initialized');

  if (isWeb && db) {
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
  } else {
    // SQLite fallback
    const SQLite = await getSQLite();
    const sqliteDb = await SQLite.openDatabaseAsync('tazkiyah.db');
    const row = await sqliteDb.getFirstAsync<{
    id: string;
    date: string;
    content: string;
    mood: string | null;
    created_at: number;
    updated_at: number;
  }>('SELECT * FROM journal_entries WHERE id = ?', [id]);

  if (!row) return null;

  return {
    id: row.id,
    date: row.date,
    content: row.content,
    mood: row.mood as JournalEntry['mood'],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
  }
}

/**
 * Update a journal entry
 */
export async function updateEntry(id: string, input: Partial<JournalEntryInput>): Promise<JournalEntry | null> {
  if (!db && isWeb) throw new Error('Database not initialized');

  const existing = await getEntryById(id);
  if (!existing) return null;

  const now = Date.now();

  if (isWeb && db) {
    await db.put('journal_entries', {
      id: existing.id,
      date: input.date || existing.date,
      content: input.content || existing.content,
      mood: input.mood !== undefined ? input.mood : existing.mood,
      created_at: existing.createdAt,
      updated_at: now,
    });
  } else {
    // SQLite fallback
    const SQLite = await getSQLite();
    const sqliteDb = await SQLite.openDatabaseAsync('tazkiyah.db');
    await sqliteDb.runAsync(
    `UPDATE journal_entries 
     SET date = ?, content = ?, mood = ?, updated_at = ?
     WHERE id = ?`,
      [input.date || existing.date, input.content || existing.content, input.mood !== undefined ? input.mood : existing.mood, now, id]
  );
  }

  return {
    ...existing,
    date: input.date || existing.date,
    content: input.content || existing.content,
    mood: input.mood !== undefined ? input.mood : existing.mood,
    updatedAt: now,
  };
}

/**
 * Delete a journal entry
 */
export async function deleteEntry(id: string): Promise<boolean> {
  if (!db && isWeb) throw new Error('Database not initialized');

  if (isWeb && db) {
    await db.delete('journal_entries', id);
    return true;
  } else {
    // SQLite fallback
    const SQLite = await getSQLite();
    const sqliteDb = await SQLite.openDatabaseAsync('tazkiyah.db');
    const result = await sqliteDb.runAsync('DELETE FROM journal_entries WHERE id = ?', [id]);
  return result.changes > 0;
  }
}

/**
 * Get recent entries for analysis (last N entries or entries from last N days)
 */
export async function getRecentEntries(limit: number = 10): Promise<JournalEntry[]> {
  if (!db && isWeb) throw new Error('Database not initialized');

  if (isWeb && db) {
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
  } else {
    // SQLite fallback
    const SQLite = await getSQLite();
    const sqliteDb = await SQLite.openDatabaseAsync('tazkiyah.db');
    const rows = await sqliteDb.getAllAsync<{
    id: string;
    date: string;
    content: string;
    mood: string | null;
    created_at: number;
    updated_at: number;
  }>('SELECT * FROM journal_entries ORDER BY date DESC, created_at DESC LIMIT ?', [limit]);

  return rows.map(row => ({
    id: row.id,
    date: row.date,
    content: row.content,
    mood: row.mood as JournalEntry['mood'],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
  }
}

// ============================================
// Islamic Content Retrieval
// ============================================

/**
 * Get Quran verses by theme
 */
export async function getVersesByTheme(theme: string, limit: number = 3): Promise<QuranVerse[]> {
  if (!db && isWeb) throw new Error('Database not initialized');

  if (isWeb && db) {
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
  } else {
    // SQLite fallback
    const SQLite = await getSQLite();
    const sqliteDb = await SQLite.openDatabaseAsync('tazkiyah.db');
    const rows = await sqliteDb.getAllAsync<{
    id: string;
    surah_number: number;
    ayah_number: number;
    surah_name_arabic: string;
    surah_name_english: string;
    arabic_text: string;
    translation: string;
    translator: string;
  }>(`
    SELECT qv.* FROM quran_verses qv
    INNER JOIN theme_mappings tm ON qv.id = tm.reference_id
    WHERE tm.theme = ? AND tm.reference_type = 'quran'
    ORDER BY tm.relevance_score DESC
    LIMIT ?
  `, [theme, limit]);

  return rows.map(row => ({
    id: row.id,
    surahNumber: row.surah_number,
    ayahNumber: row.ayah_number,
    surahNameArabic: row.surah_name_arabic,
    surahNameEnglish: row.surah_name_english,
    arabicText: row.arabic_text,
    translation: row.translation,
    translator: row.translator,
  }));
  }
}

/**
 * Get Hadith by theme
 */
export async function getHadithByTheme(theme: string, limit: number = 2): Promise<Hadith[]> {
  if (!db && isWeb) throw new Error('Database not initialized');

  if (isWeb && db) {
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
  } else {
    // SQLite fallback
    const SQLite = await getSQLite();
    const sqliteDb = await SQLite.openDatabaseAsync('tazkiyah.db');
    const rows = await sqliteDb.getAllAsync<{
    id: string;
    collection: string;
    collection_name: string;
    book_number: number;
    hadith_number: number;
    arabic_text: string;
    translation: string;
    grade: string;
  }>(`
    SELECT h.* FROM hadith h
    INNER JOIN theme_mappings tm ON h.id = tm.reference_id
    WHERE tm.theme = ? AND tm.reference_type = 'hadith'
    ORDER BY tm.relevance_score DESC
    LIMIT ?
  `, [theme, limit]);

  return rows.map(row => ({
    id: row.id,
    collection: row.collection as 'bukhari' | 'muslim',
    collectionName: row.collection_name,
    bookNumber: row.book_number,
    hadithNumber: row.hadith_number,
    arabicText: row.arabic_text,
    translation: row.translation,
    grade: 'sahih' as const,
  }));
  }
}

/**
 * Get all references (verses and hadith) for multiple themes
 */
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

/**
 * Get a verse by ID
 */
export async function getVerseById(id: string): Promise<QuranVerse | null> {
  if (!db && isWeb) throw new Error('Database not initialized');

  if (isWeb && db) {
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
  } else {
    // SQLite fallback
    const SQLite = await getSQLite();
    const sqliteDb = await SQLite.openDatabaseAsync('tazkiyah.db');
    const row = await sqliteDb.getFirstAsync<{
    id: string;
    surah_number: number;
    ayah_number: number;
    surah_name_arabic: string;
    surah_name_english: string;
    arabic_text: string;
    translation: string;
    translator: string;
  }>('SELECT * FROM quran_verses WHERE id = ?', [id]);

  if (!row) return null;

  return {
    id: row.id,
    surahNumber: row.surah_number,
    ayahNumber: row.ayah_number,
    surahNameArabic: row.surah_name_arabic,
    surahNameEnglish: row.surah_name_english,
    arabicText: row.arabic_text,
    translation: row.translation,
    translator: row.translator,
  };
  }
}

/**
 * Get a hadith by ID
 */
export async function getHadithById(id: string): Promise<Hadith | null> {
  if (!db && isWeb) throw new Error('Database not initialized');

  if (isWeb && db) {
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
  } else {
    // SQLite fallback
    const SQLite = await getSQLite();
    const sqliteDb = await SQLite.openDatabaseAsync('tazkiyah.db');
    const row = await sqliteDb.getFirstAsync<{
    id: string;
    collection: string;
    collection_name: string;
    book_number: number;
    hadith_number: number;
    arabic_text: string;
    translation: string;
    grade: string;
  }>('SELECT * FROM hadith WHERE id = ?', [id]);

  if (!row) return null;

  return {
    id: row.id,
    collection: row.collection as 'bukhari' | 'muslim',
    collectionName: row.collection_name,
    bookNumber: row.book_number,
    hadithNumber: row.hadith_number,
    arabicText: row.arabic_text,
    translation: row.translation,
    grade: 'sahih' as const,
  };
  }
}

/**
 * Check if a theme has any mappings
 */
export async function hasThemeMapping(theme: string): Promise<boolean> {
  if (!db && isWeb) throw new Error('Database not initialized');

  if (isWeb && db) {
    const mappings = await db.getAllFromIndex('theme_mappings', 'by-theme', theme);
    return mappings.length > 0;
  } else {
    // SQLite fallback
    const SQLite = await getSQLite();
    const sqliteDb = await SQLite.openDatabaseAsync('tazkiyah.db');
    const result = await sqliteDb.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM theme_mappings WHERE theme = ?',
    [theme]
  );
  return (result?.count ?? 0) > 0;
  }
}

/**
 * Get all available themes
 */
export async function getAllThemes(): Promise<string[]> {
  if (!db && isWeb) throw new Error('Database not initialized');

  if (isWeb && db) {
    const mappings = await db.getAll('theme_mappings');
    const themes = new Set(mappings.map(m => m.theme));
    return Array.from(themes).sort();
  } else {
    // SQLite fallback
    const SQLite = await getSQLite();
    const sqliteDb = await SQLite.openDatabaseAsync('tazkiyah.db');
    const rows = await sqliteDb.getAllAsync<{ theme: string }>(
    'SELECT DISTINCT theme FROM theme_mappings ORDER BY theme'
  );
  return rows.map(row => row.theme);
}
}
