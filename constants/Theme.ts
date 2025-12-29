/**
 * Tazkiyah Theme Constants
 * Typography, spacing, and styling constants
 */

export const Typography = {
  // Font families
  fonts: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
    arabic: 'System', // iOS/Android have good Arabic support by default
  },
  
  // Font sizes
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    arabic: 22, // Slightly larger for Arabic readability
    arabicLarge: 28,
  },
  
  // Line heights
  lineHeights: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
    arabic: 2.0, // More space for Arabic diacritics
  },
  
  // Font weights
  weights: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
};

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
};

export const Moods = {
  peaceful: { label: 'Peaceful', emoji: '☺️', color: '#10B981' },
  grateful: { label: 'Grateful', emoji: '🤲', color: '#D4A84B' },
  hopeful: { label: 'Hopeful', emoji: '🌅', color: '#0D9488' },
  struggling: { label: 'Struggling', emoji: '😔', color: '#9CA3AF' },
  anxious: { label: 'Anxious', emoji: '😰', color: '#F59E0B' },
} as const;

export type MoodType = keyof typeof Moods;

