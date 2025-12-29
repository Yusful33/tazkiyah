/**
 * Tazkiyah Color Palette
 * Islamic-inspired calming colors: deep teals, warm golds, cream backgrounds
 */

// Primary colors
const teal = {
  50: '#E6F5F3',
  100: '#B3E2DC',
  200: '#80CFC4',
  300: '#4DBCAC',
  400: '#26AD99',
  500: '#0D9488', // Primary teal
  600: '#0B7A71',
  700: '#095F58',
  800: '#074540',
  900: '#042A27',
};

const gold = {
  50: '#FDF8E8',
  100: '#F9ECC6',
  200: '#F5E0A4',
  300: '#F0D382',
  400: '#ECC766',
  500: '#D4A84B', // Primary gold
  600: '#B8923F',
  700: '#9A7A34',
  800: '#7C6229',
  900: '#5E4A1F',
};

const cream = {
  50: '#FDFCFA',
  100: '#FAF8F5',
  200: '#F5F2EC',
  300: '#EDE8E0',
  400: '#E5DED4',
  500: '#DDD4C7',
};

const neutral = {
  50: '#F9FAFB',
  100: '#F3F4F6',
  200: '#E5E7EB',
  300: '#D1D5DB',
  400: '#9CA3AF',
  500: '#6B7280',
  600: '#4B5563',
  700: '#374151',
  800: '#1F2937',
  900: '#111827',
};

export const Colors = {
  light: {
    // Base
    text: neutral[800],
    textSecondary: neutral[500],
    textMuted: neutral[400],
    background: cream[100],
    backgroundSecondary: cream[200],
    surface: '#FFFFFF',
    
    // Brand
    primary: teal[500],
    primaryLight: teal[400],
    primaryDark: teal[600],
    accent: gold[500],
    accentLight: gold[400],
    
    // UI Elements
    tint: teal[500],
    tabIconDefault: neutral[400],
    tabIconSelected: teal[500],
    border: cream[400],
    borderLight: cream[300],
    
    // Semantic
    success: '#059669',
    warning: gold[500],
    error: '#DC2626',
    
    // Cards
    cardBackground: '#FFFFFF',
    verseCardBackground: cream[50],
    hadithCardBackground: '#FFFFFF',
    
    // Special
    arabicText: neutral[900],
    citation: teal[600],
  },
  dark: {
    // Base
    text: neutral[100],
    textSecondary: neutral[400],
    textMuted: neutral[500],
    background: neutral[900],
    backgroundSecondary: neutral[800],
    surface: neutral[800],
    
    // Brand
    primary: teal[400],
    primaryLight: teal[300],
    primaryDark: teal[500],
    accent: gold[400],
    accentLight: gold[300],
    
    // UI Elements
    tint: teal[400],
    tabIconDefault: neutral[500],
    tabIconSelected: teal[400],
    border: neutral[700],
    borderLight: neutral[600],
    
    // Semantic
    success: '#10B981',
    warning: gold[400],
    error: '#EF4444',
    
    // Cards
    cardBackground: neutral[800],
    verseCardBackground: neutral[800],
    hadithCardBackground: neutral[800],
    
    // Special
    arabicText: neutral[100],
    citation: teal[300],
  },
};

// Export raw palettes for custom use
export { teal, gold, cream, neutral };

export default Colors;
