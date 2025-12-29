/**
 * AI Service for Theme Analysis
 * 
 * Uses Claude to identify themes from journal entries.
 * IMPORTANT: Claude only identifies themes - it does NOT generate any Islamic text.
 * All Quran/Hadith content comes from the verified database.
 */

import { Platform } from 'react-native';
import { JournalEntry, AIAnalysisResult, TherapyTopic } from '@/types';

const API_KEY_STORAGE_KEY = 'anthropic_api_key';
const API_URL = 'https://api.anthropic.com/v1/messages';

const isWeb = Platform.OS === 'web';

/**
 * Store the API key securely
 */
export async function setApiKey(apiKey: string): Promise<void> {
  if (isWeb) {
    localStorage.setItem(API_KEY_STORAGE_KEY, apiKey);
  } else {
    const SecureStore = await import('expo-secure-store');
    await SecureStore.setItemAsync(API_KEY_STORAGE_KEY, apiKey);
  }
}

/**
 * Get the stored API key
 */
export async function getApiKey(): Promise<string | null> {
  if (isWeb) {
    return localStorage.getItem(API_KEY_STORAGE_KEY);
  } else {
    const SecureStore = await import('expo-secure-store');
    return await SecureStore.getItemAsync(API_KEY_STORAGE_KEY);
  }
}

/**
 * Check if an API key is stored
 */
export async function hasApiKey(): Promise<boolean> {
  const key = await getApiKey();
  return !!key;
}

/**
 * Clear the stored API key
 */
export async function clearApiKey(): Promise<void> {
  if (isWeb) {
    localStorage.removeItem(API_KEY_STORAGE_KEY);
  } else {
    const SecureStore = await import('expo-secure-store');
    await SecureStore.deleteItemAsync(API_KEY_STORAGE_KEY);
  }
}

/**
 * The system prompt for theme analysis
 */
const SYSTEM_PROMPT = `You are helping analyze journal entries to identify themes - both emotional AND situational. This includes life circumstances, relationships, and everyday situations the person is navigating.

Your tasks:
1. Identify themes from the journal entries. These can be:
   - Emotional: anxiety, grief, gratitude, anger, loneliness, hope, patience, fear, sadness, joy, peace
   - Relational: marriage, spouse_trust, parenting, family_conflict, friendship, community, isolation
   - Life situations: work_stress, financial_concern, health, major_decisions, life_transitions, loss
   - Character/growth: pride, humility, jealousy, forgiveness, self_improvement, honesty, kindness
   - Islamic practice: prayer_struggle, faith_doubt, seeking_knowledge, remembrance, repentance, trust_in_allah

2. Suggest 3-5 specific topics to discuss with a therapist/counselor. These should be:
   - Specific and actionable (not vague)
   - Based on patterns you notice
   - Supportive and non-judgmental in tone

3. Return theme tags that will be used to look up verified Quran verses and Hadith from our database.

CRITICAL RULES:
- Do NOT generate any Quran verses or Hadith yourself
- Do NOT make up Islamic references
- Only return theme tags from the approved list
- The app will retrieve verified Islamic text separately using your theme tags

Return ONLY valid JSON in this exact format:
{
  "themes": ["theme1", "theme2", "theme3"],
  "topics": [
    {
      "title": "Clear topic title",
      "reasoning": "Brief explanation of why this might be worth discussing"
    }
  ]
}`;

/**
 * Analyze journal entries and extract themes
 */
export async function analyzeEntries(entries: JournalEntry[]): Promise<AIAnalysisResult> {
  const apiKey = await getApiKey();
  
  if (!apiKey) {
    throw new Error('API key not configured. Please add your Anthropic API key in settings.');
  }

  if (entries.length === 0) {
    throw new Error('No entries to analyze.');
  }

  // Format entries for analysis
  const entriesText = entries
    .map((entry, index) => {
      const date = new Date(entry.date).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
      const mood = entry.mood ? ` (Mood: ${entry.mood})` : '';
      return `--- Entry ${index + 1} (${date}${mood}) ---\n${entry.content}`;
    })
    .join('\n\n');

  const userMessage = `Please analyze these journal entries and identify themes for therapy discussion. Remember: only return theme tags, do not generate any Islamic text.

${entriesText}`;

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: 'user',
            content: userMessage,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      if (response.status === 401) {
        throw new Error('Invalid API key. Please check your Anthropic API key in settings.');
      }
      throw new Error(errorData.error?.message || `API request failed: ${response.status}`);
    }

    const data = await response.json();
    const content = data.content?.[0]?.text;

    if (!content) {
      throw new Error('No response from AI');
    }

    // Parse the JSON response
    const result = parseAIResponse(content, entries);
    return result;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to analyze entries. Please try again.');
  }
}

/**
 * Parse and validate the AI response
 */
function parseAIResponse(content: string, entries: JournalEntry[]): AIAnalysisResult {
  // Try to extract JSON from the response
  let jsonStr = content;
  
  // Handle case where response might have markdown code blocks
  const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (jsonMatch) {
    jsonStr = jsonMatch[1];
  }

  try {
    const parsed = JSON.parse(jsonStr);

    // Validate structure
    if (!Array.isArray(parsed.themes)) {
      throw new Error('Invalid themes format');
    }

    if (!Array.isArray(parsed.topics)) {
      throw new Error('Invalid topics format');
    }

    // Validate and clean themes (only allow known themes)
    const validThemes = new Set([
      // Emotional
      'anxiety', 'grief', 'gratitude', 'anger', 'loneliness', 'hope', 'patience',
      'fear', 'sadness', 'joy', 'peace',
      // Relational
      'marriage', 'spouse_trust', 'parenting', 'family_conflict', 'friendship',
      'community', 'isolation',
      // Life
      'work_stress', 'financial_concern', 'health', 'major_decisions',
      'life_transitions', 'loss', 'hardship',
      // Character
      'pride', 'humility', 'jealousy', 'forgiveness', 'self_improvement',
      'honesty', 'kindness',
      // Practice
      'prayer_struggle', 'faith_doubt', 'seeking_knowledge', 'remembrance',
      'repentance', 'trust_in_allah',
    ]);

    const themes = parsed.themes
      .filter((t: unknown): t is string => typeof t === 'string')
      .filter((t: string) => validThemes.has(t.toLowerCase()))
      .map((t: string) => t.toLowerCase());

    // Validate and format topics
    const topics: TherapyTopic[] = parsed.topics
      .filter((t: unknown): t is { title: string; reasoning: string } => 
        typeof t === 'object' && 
        t !== null && 
        typeof (t as Record<string, unknown>).title === 'string' && 
        typeof (t as Record<string, unknown>).reasoning === 'string'
      )
      .slice(0, 5) // Limit to 5 topics
      .map((t: { title: string; reasoning: string }, index: number) => ({
        id: `topic-${Date.now()}-${index}`,
        title: t.title,
        reasoning: t.reasoning,
        relatedEntryIds: entries.map(e => e.id), // All analyzed entries
      }));

    return {
      themes: themes.slice(0, 10), // Limit themes
      topics,
    };
  } catch (parseError) {
    console.error('Failed to parse AI response:', parseError);
    console.error('Raw content:', content);
    
    // Return a fallback result
    return {
      themes: [],
      topics: [{
        id: `topic-${Date.now()}-fallback`,
        title: 'Review your recent journal entries',
        reasoning: 'We were unable to fully analyze your entries. Consider reviewing them with your counselor to identify key themes together.',
        relatedEntryIds: entries.map(e => e.id),
      }],
    };
  }
}

/**
 * Test the API connection
 */
export async function testApiConnection(): Promise<boolean> {
  const apiKey = await getApiKey();
  
  if (!apiKey) {
    return false;
  }

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 10,
        messages: [
          {
            role: 'user',
            content: 'Say "ok" and nothing else.',
          },
        ],
      }),
    });

    return response.ok;
  } catch {
    return false;
  }
}

