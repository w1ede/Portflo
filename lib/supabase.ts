/**
 * Supabase Client Konfiguration
 * 
 * Für die Verwendung müssen die Umgebungsvariablen gesetzt werden:
 * EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
 * EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
 */

import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl || process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// Fallback für Development (ohne echte Supabase-Instanz)
const defaultUrl = 'https://placeholder.supabase.co';
const defaultKey = 'placeholder-key';

export const supabase = createClient(
  supabaseUrl || defaultUrl,
  supabaseAnonKey || defaultKey
);

