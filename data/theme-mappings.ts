/**
 * Theme Mappings - Connect themes to verified Quran verses and Hadith
 * 
 * This file maps emotional, relational, and situational themes
 * to their corresponding verified Islamic references.
 */

import { ThemeMapping } from '@/types';

export const themeMappings: ThemeMapping[] = [
  // ============================================
  // EMOTIONAL: Anxiety
  // ============================================
  { id: 'tm-1', theme: 'anxiety', referenceType: 'quran', referenceId: 'quran-13-28', relevanceScore: 10 },
  { id: 'tm-2', theme: 'anxiety', referenceType: 'quran', referenceId: 'quran-94-5-6', relevanceScore: 9 },
  { id: 'tm-3', theme: 'anxiety', referenceType: 'quran', referenceId: 'quran-2-286', relevanceScore: 8 },
  { id: 'tm-4', theme: 'anxiety', referenceType: 'hadith', referenceId: 'bukhari-6369', relevanceScore: 10 },
  
  // ============================================
  // EMOTIONAL: Patience
  // ============================================
  { id: 'tm-5', theme: 'patience', referenceType: 'quran', referenceId: 'quran-2-153', relevanceScore: 10 },
  { id: 'tm-6', theme: 'patience', referenceType: 'quran', referenceId: 'quran-2-45', relevanceScore: 9 },
  { id: 'tm-7', theme: 'patience', referenceType: 'quran', referenceId: 'quran-3-200', relevanceScore: 8 },
  { id: 'tm-8', theme: 'patience', referenceType: 'hadith', referenceId: 'bukhari-5641', relevanceScore: 10 },
  { id: 'tm-9', theme: 'patience', referenceType: 'hadith', referenceId: 'muslim-2999', relevanceScore: 9 },
  
  // ============================================
  // EMOTIONAL: Gratitude
  // ============================================
  { id: 'tm-10', theme: 'gratitude', referenceType: 'quran', referenceId: 'quran-14-7', relevanceScore: 10 },
  { id: 'tm-11', theme: 'gratitude', referenceType: 'quran', referenceId: 'quran-31-12', relevanceScore: 9 },
  { id: 'tm-12', theme: 'gratitude', referenceType: 'quran', referenceId: 'quran-2-152', relevanceScore: 8 },
  { id: 'tm-13', theme: 'gratitude', referenceType: 'hadith', referenceId: 'bukhari-5641', relevanceScore: 8 },
  
  // ============================================
  // EMOTIONAL: Hope
  // ============================================
  { id: 'tm-14', theme: 'hope', referenceType: 'quran', referenceId: 'quran-39-53', relevanceScore: 10 },
  { id: 'tm-15', theme: 'hope', referenceType: 'quran', referenceId: 'quran-12-87', relevanceScore: 9 },
  { id: 'tm-16', theme: 'hope', referenceType: 'quran', referenceId: 'quran-94-5-6', relevanceScore: 8 },
  
  // ============================================
  // EMOTIONAL: Grief & Loss
  // ============================================
  { id: 'tm-17', theme: 'grief', referenceType: 'quran', referenceId: 'quran-2-155-156', relevanceScore: 10 },
  { id: 'tm-18', theme: 'grief', referenceType: 'quran', referenceId: 'quran-2-156', relevanceScore: 10 },
  { id: 'tm-19', theme: 'grief', referenceType: 'hadith', referenceId: 'muslim-2999', relevanceScore: 9 },
  { id: 'tm-20', theme: 'loss', referenceType: 'quran', referenceId: 'quran-2-155-156', relevanceScore: 10 },
  { id: 'tm-21', theme: 'loss', referenceType: 'quran', referenceId: 'quran-2-156', relevanceScore: 10 },
  
  // ============================================
  // EMOTIONAL: Fear
  // ============================================
  { id: 'tm-22', theme: 'fear', referenceType: 'quran', referenceId: 'quran-41-30', relevanceScore: 10 },
  { id: 'tm-23', theme: 'fear', referenceType: 'quran', referenceId: 'quran-65-3', relevanceScore: 8 },
  { id: 'tm-24', theme: 'fear', referenceType: 'hadith', referenceId: 'bukhari-6369', relevanceScore: 8 },
  
  // ============================================
  // EMOTIONAL: Sadness
  // ============================================
  { id: 'tm-25', theme: 'sadness', referenceType: 'quran', referenceId: 'quran-94-5-6', relevanceScore: 9 },
  { id: 'tm-26', theme: 'sadness', referenceType: 'quran', referenceId: 'quran-13-28', relevanceScore: 9 },
  { id: 'tm-27', theme: 'sadness', referenceType: 'hadith', referenceId: 'muslim-2999', relevanceScore: 9 },
  
  // ============================================
  // EMOTIONAL: Loneliness
  // ============================================
  { id: 'tm-28', theme: 'loneliness', referenceType: 'quran', referenceId: 'quran-13-28', relevanceScore: 9 },
  { id: 'tm-29', theme: 'loneliness', referenceType: 'hadith', referenceId: 'bukhari-6011', relevanceScore: 8 },
  { id: 'tm-30', theme: 'loneliness', referenceType: 'quran', referenceId: 'quran-2-152', relevanceScore: 7 },
  
  // ============================================
  // EMOTIONAL: Anger
  // ============================================
  { id: 'tm-31', theme: 'anger', referenceType: 'quran', referenceId: 'quran-3-134', relevanceScore: 10 },
  { id: 'tm-32', theme: 'anger', referenceType: 'quran', referenceId: 'quran-3-134-anger', relevanceScore: 10 },
  { id: 'tm-33', theme: 'anger', referenceType: 'hadith', referenceId: 'bukhari-6116', relevanceScore: 10 },
  { id: 'tm-34', theme: 'anger', referenceType: 'hadith', referenceId: 'bukhari-6114', relevanceScore: 9 },
  
  // ============================================
  // RELATIONAL: Marriage
  // ============================================
  { id: 'tm-35', theme: 'marriage', referenceType: 'quran', referenceId: 'quran-30-21', relevanceScore: 10 },
  { id: 'tm-36', theme: 'marriage', referenceType: 'quran', referenceId: 'quran-2-187', relevanceScore: 9 },
  { id: 'tm-37', theme: 'marriage', referenceType: 'quran', referenceId: 'quran-4-19', relevanceScore: 9 },
  { id: 'tm-38', theme: 'marriage', referenceType: 'hadith', referenceId: 'bukhari-5186', relevanceScore: 10 },
  { id: 'tm-39', theme: 'marriage', referenceType: 'hadith', referenceId: 'muslim-1468', relevanceScore: 9 },
  
  // ============================================
  // RELATIONAL: Spouse Trust
  // ============================================
  { id: 'tm-40', theme: 'spouse_trust', referenceType: 'quran', referenceId: 'quran-4-19', relevanceScore: 10 },
  { id: 'tm-41', theme: 'spouse_trust', referenceType: 'quran', referenceId: 'quran-2-187', relevanceScore: 9 },
  { id: 'tm-42', theme: 'spouse_trust', referenceType: 'quran', referenceId: 'quran-30-21', relevanceScore: 9 },
  { id: 'tm-43', theme: 'spouse_trust', referenceType: 'hadith', referenceId: 'bukhari-5186', relevanceScore: 10 },
  
  // ============================================
  // RELATIONAL: Parenting
  // ============================================
  { id: 'tm-44', theme: 'parenting', referenceType: 'quran', referenceId: 'quran-17-24', relevanceScore: 10 },
  { id: 'tm-45', theme: 'parenting', referenceType: 'quran', referenceId: 'quran-46-15', relevanceScore: 9 },
  { id: 'tm-46', theme: 'parenting', referenceType: 'hadith', referenceId: 'bukhari-5997', relevanceScore: 10 },
  { id: 'tm-47', theme: 'parenting', referenceType: 'hadith', referenceId: 'bukhari-5998', relevanceScore: 9 },
  
  // ============================================
  // RELATIONAL: Family Conflict
  // ============================================
  { id: 'tm-48', theme: 'family_conflict', referenceType: 'quran', referenceId: 'quran-42-40', relevanceScore: 10 },
  { id: 'tm-49', theme: 'family_conflict', referenceType: 'quran', referenceId: 'quran-24-22', relevanceScore: 9 },
  { id: 'tm-50', theme: 'family_conflict', referenceType: 'hadith', referenceId: 'muslim-2588', relevanceScore: 9 },
  
  // ============================================
  // RELATIONAL: Community
  // ============================================
  { id: 'tm-51', theme: 'community', referenceType: 'hadith', referenceId: 'bukhari-6011', relevanceScore: 10 },
  { id: 'tm-52', theme: 'community', referenceType: 'hadith', referenceId: 'muslim-2564', relevanceScore: 10 },
  
  // ============================================
  // CHARACTER: Pride
  // ============================================
  { id: 'tm-53', theme: 'pride', referenceType: 'hadith', referenceId: 'muslim-91', relevanceScore: 10 },
  { id: 'tm-54', theme: 'pride', referenceType: 'quran', referenceId: 'quran-31-18', relevanceScore: 9 },
  { id: 'tm-55', theme: 'pride', referenceType: 'quran', referenceId: 'quran-17-37', relevanceScore: 9 },
  
  // ============================================
  // CHARACTER: Humility
  // ============================================
  { id: 'tm-56', theme: 'humility', referenceType: 'quran', referenceId: 'quran-17-37', relevanceScore: 10 },
  { id: 'tm-57', theme: 'humility', referenceType: 'quran', referenceId: 'quran-31-18', relevanceScore: 9 },
  { id: 'tm-58', theme: 'humility', referenceType: 'hadith', referenceId: 'muslim-2588', relevanceScore: 10 },
  
  // ============================================
  // CHARACTER: Forgiveness
  // ============================================
  { id: 'tm-59', theme: 'forgiveness', referenceType: 'quran', referenceId: 'quran-24-22', relevanceScore: 10 },
  { id: 'tm-60', theme: 'forgiveness', referenceType: 'quran', referenceId: 'quran-3-134', relevanceScore: 9 },
  { id: 'tm-61', theme: 'forgiveness', referenceType: 'quran', referenceId: 'quran-42-40', relevanceScore: 9 },
  { id: 'tm-62', theme: 'forgiveness', referenceType: 'hadith', referenceId: 'muslim-2586', relevanceScore: 10 },
  { id: 'tm-63', theme: 'forgiveness', referenceType: 'hadith', referenceId: 'muslim-2588', relevanceScore: 9 },
  
  // ============================================
  // CHARACTER: Jealousy
  // ============================================
  { id: 'tm-64', theme: 'jealousy', referenceType: 'quran', referenceId: 'quran-14-7', relevanceScore: 8 },
  { id: 'tm-65', theme: 'jealousy', referenceType: 'hadith', referenceId: 'bukhari-6446', relevanceScore: 8 },
  
  // ============================================
  // CHARACTER: Self Improvement
  // ============================================
  { id: 'tm-66', theme: 'self_improvement', referenceType: 'quran', referenceId: 'quran-13-28', relevanceScore: 8 },
  { id: 'tm-67', theme: 'self_improvement', referenceType: 'hadith', referenceId: 'muslim-2588', relevanceScore: 9 },
  { id: 'tm-68', theme: 'self_improvement', referenceType: 'quran', referenceId: 'quran-66-8', relevanceScore: 8 },
  
  // ============================================
  // CHARACTER: Kindness
  // ============================================
  { id: 'tm-69', theme: 'kindness', referenceType: 'hadith', referenceId: 'muslim-2593', relevanceScore: 10 },
  { id: 'tm-70', theme: 'kindness', referenceType: 'hadith', referenceId: 'bukhari-5997', relevanceScore: 9 },
  
  // ============================================
  // LIFE: Trust in Allah
  // ============================================
  { id: 'tm-71', theme: 'trust_in_allah', referenceType: 'quran', referenceId: 'quran-65-3', relevanceScore: 10 },
  { id: 'tm-72', theme: 'trust_in_allah', referenceType: 'quran', referenceId: 'quran-65-2-3', relevanceScore: 10 },
  { id: 'tm-73', theme: 'trust_in_allah', referenceType: 'quran', referenceId: 'quran-3-159', relevanceScore: 9 },
  { id: 'tm-74', theme: 'trust_in_allah', referenceType: 'hadith', referenceId: 'tirmidhi-2517', relevanceScore: 10 },
  
  // ============================================
  // LIFE: Financial Concern
  // ============================================
  { id: 'tm-75', theme: 'financial_concern', referenceType: 'quran', referenceId: 'quran-65-2-3', relevanceScore: 10 },
  { id: 'tm-76', theme: 'financial_concern', referenceType: 'hadith', referenceId: 'bukhari-6446', relevanceScore: 10 },
  { id: 'tm-77', theme: 'financial_concern', referenceType: 'hadith', referenceId: 'muslim-1054', relevanceScore: 9 },
  { id: 'tm-78', theme: 'financial_concern', referenceType: 'hadith', referenceId: 'tirmidhi-2517', relevanceScore: 8 },
  
  // ============================================
  // LIFE: Major Decisions
  // ============================================
  { id: 'tm-79', theme: 'major_decisions', referenceType: 'quran', referenceId: 'quran-3-159-shura', relevanceScore: 10 },
  { id: 'tm-80', theme: 'major_decisions', referenceType: 'quran', referenceId: 'quran-42-38', relevanceScore: 10 },
  { id: 'tm-81', theme: 'major_decisions', referenceType: 'quran', referenceId: 'quran-3-159', relevanceScore: 9 },
  { id: 'tm-82', theme: 'major_decisions', referenceType: 'quran', referenceId: 'quran-65-3', relevanceScore: 8 },
  
  // ============================================
  // LIFE: Work Stress
  // ============================================
  { id: 'tm-83', theme: 'work_stress', referenceType: 'quran', referenceId: 'quran-94-5-6', relevanceScore: 9 },
  { id: 'tm-84', theme: 'work_stress', referenceType: 'quran', referenceId: 'quran-2-286', relevanceScore: 9 },
  { id: 'tm-85', theme: 'work_stress', referenceType: 'hadith', referenceId: 'bukhari-6369', relevanceScore: 9 },
  
  // ============================================
  // LIFE: Health
  // ============================================
  { id: 'tm-86', theme: 'health', referenceType: 'hadith', referenceId: 'muslim-2999', relevanceScore: 10 },
  { id: 'tm-87', theme: 'health', referenceType: 'quran', referenceId: 'quran-2-286', relevanceScore: 8 },
  
  // ============================================
  // PRACTICE: Prayer Struggle
  // ============================================
  { id: 'tm-88', theme: 'prayer_struggle', referenceType: 'quran', referenceId: 'quran-2-45', relevanceScore: 10 },
  { id: 'tm-89', theme: 'prayer_struggle', referenceType: 'hadith', referenceId: 'muslim-2702', relevanceScore: 10 },
  { id: 'tm-90', theme: 'prayer_struggle', referenceType: 'quran', referenceId: 'quran-2-153', relevanceScore: 8 },
  
  // ============================================
  // PRACTICE: Faith Doubt
  // ============================================
  { id: 'tm-91', theme: 'faith_doubt', referenceType: 'quran', referenceId: 'quran-13-28', relevanceScore: 10 },
  { id: 'tm-92', theme: 'faith_doubt', referenceType: 'quran', referenceId: 'quran-39-53', relevanceScore: 9 },
  
  // ============================================
  // PRACTICE: Remembrance (Dhikr)
  // ============================================
  { id: 'tm-93', theme: 'remembrance', referenceType: 'quran', referenceId: 'quran-33-41', relevanceScore: 10 },
  { id: 'tm-94', theme: 'remembrance', referenceType: 'quran', referenceId: 'quran-2-152', relevanceScore: 10 },
  { id: 'tm-95', theme: 'remembrance', referenceType: 'quran', referenceId: 'quran-13-28', relevanceScore: 9 },
  { id: 'tm-96', theme: 'remembrance', referenceType: 'hadith', referenceId: 'bukhari-6407', relevanceScore: 10 },
  
  // ============================================
  // PRACTICE: Repentance
  // ============================================
  { id: 'tm-97', theme: 'repentance', referenceType: 'quran', referenceId: 'quran-66-8', relevanceScore: 10 },
  { id: 'tm-98', theme: 'repentance', referenceType: 'quran', referenceId: 'quran-39-53', relevanceScore: 10 },
  { id: 'tm-99', theme: 'repentance', referenceType: 'quran', referenceId: 'quran-4-110', relevanceScore: 9 },
  { id: 'tm-100', theme: 'repentance', referenceType: 'hadith', referenceId: 'muslim-2747', relevanceScore: 10 },
  { id: 'tm-101', theme: 'repentance', referenceType: 'hadith', referenceId: 'bukhari-6309', relevanceScore: 9 },
  
  // ============================================
  // PRACTICE: Seeking Knowledge
  // ============================================
  { id: 'tm-102', theme: 'seeking_knowledge', referenceType: 'quran', referenceId: 'quran-3-159-shura', relevanceScore: 7 },
  
  // ============================================
  // Additional theme aliases for flexibility
  // ============================================
  { id: 'tm-103', theme: 'peace', referenceType: 'quran', referenceId: 'quran-13-28', relevanceScore: 10 },
  { id: 'tm-104', theme: 'peace', referenceType: 'quran', referenceId: 'quran-30-21', relevanceScore: 8 },
  { id: 'tm-105', theme: 'hardship', referenceType: 'quran', referenceId: 'quran-94-5-6', relevanceScore: 10 },
  { id: 'tm-106', theme: 'hardship', referenceType: 'hadith', referenceId: 'bukhari-5641', relevanceScore: 10 },
  { id: 'tm-107', theme: 'hardship', referenceType: 'hadith', referenceId: 'muslim-2999', relevanceScore: 9 },
];

export default themeMappings;

