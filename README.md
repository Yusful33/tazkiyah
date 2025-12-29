# Tazkiyah - Faith-Centered Mental Health Journaling

A React Native journaling app for Muslims that helps prepare for therapy sessions by analyzing journal entries and providing verified Islamic guidance.

## Features

- **Journal Entries**: Write and track your thoughts with mood indicators
- **AI-Powered Analysis**: Claude identifies themes from your entries
- **Therapy Topics**: Generates specific discussion topics for your counselor
- **Verified Islamic Content**: Quran verses and Sahih Hadith mapped to your identified themes
- **No Hallucinations**: All Islamic references come from a curated, verified database - never AI-generated

## Tech Stack

- React Native + Expo
- Expo Router for navigation
- SQLite for local storage
- Anthropic Claude for theme analysis
- TypeScript

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI
- iOS Simulator or Android Emulator (or Expo Go on your phone)
- Anthropic API key (for AI features)

### Installation

```bash
# Install dependencies
npm install

# Start the development server
npx expo start
```

### Running the App

- Press `i` to open in iOS Simulator
- Press `a` to open in Android Emulator
- Scan QR code with Expo Go app on your phone

## Usage

1. **Add Journal Entries**: Tap the + button to write about your day, thoughts, or feelings
2. **Set Your Mood**: Optionally select how you're feeling
3. **Generate Insights**: Go to the Insights tab and tap "Generate Insights"
4. **Add API Key**: On first use, enter your Anthropic API key
5. **Review Topics**: See suggested discussion topics and relevant Islamic guidance

## Privacy

- All journal entries are stored locally on your device
- Your API key is stored securely using expo-secure-store
- Only journal content is sent to Claude for analysis (no personal identifiers)
- Islamic content is pre-loaded and never fetched from external sources

## Islamic Content Sources

- Quran translations: Sahih International
- Hadith collections: Sahih al-Bukhari, Sahih Muslim
- All hadith are graded Sahih (authentic)

## Project Structure

```
tazkiyah/
├── app/                    # Screens (Expo Router)
├── components/             # Reusable UI components
├── constants/              # Colors, theme, typography
├── data/                   # Curated Quran/Hadith data
├── services/               # Database, AI, Islamic content
└── types/                  # TypeScript definitions
```

## License

MIT

