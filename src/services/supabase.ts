import { createClient } from '@supabase/supabase-js';
import { NormalizedTerm } from '../types/ayush';
import rawDataset from '../data/ayushDataset.json';
import Fuse from 'fuse.js';

// Environment variables or fallback default URL
const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || 'https://ppfcbjrvyglbxtngaake.supabase.co';
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey || 'public-anon-key'
);

// Normalize heterogeneous records (from Supabase RPC, REST, or JSON)
export function normalizeTerm(item: any, fallbackId = 1): NormalizedTerm {
  const id = item.id || item['Sr No.'] || item.sr_no || fallbackId;
  const nameEnglish = item['Name English'] || item.name_english || '';
  const nameDevanagari = item['Namc Term Devanagari'] || item.name_devanagari || '';
  const hinglish = item['Hinglish'] || item.hinglish || '';
  const ayurvedaCode = item['Ayurveda Code'] || item['Ayurvedic Code'] || item.ayurveda_code || '';
  const tm2Code = item['TM2 Code'] || item.tm2_code || '';
  const namcDefinition = item['Namc Defination'] || item['Namc Definition'] || item.namc_definition || '';
  const bmCode = (item['BM Code'] || item.bm_code || '') === '-' ? '' : (item['BM Code'] || item.bm_code || '');
  const bmTitle = (item['Title'] || item.bm_title || '') === '-' ? '' : (item['Title'] || item.bm_title || '');
  const bmDefinition = (item['BM Definition'] || item.bm_definition || '') === '-' ? '' : (item['BM Definition'] || item.bm_definition || '');

  return {
    id,
    nameEnglish,
    nameDevanagari,
    hinglish,
    ayurvedaCode,
    tm2Code,
    namcDefinition,
    bmCode,
    bmTitle,
    bmDefinition,
    doshas: item.doshas || ['General'],
  };
}

export const LOCAL_NORMALIZED_DATASET: NormalizedTerm[] = (rawDataset as any[]).map((r, i) => normalizeTerm(r, i + 1));

const fuse = new Fuse<NormalizedTerm>(LOCAL_NORMALIZED_DATASET, {
  threshold: 0.35,
  distance: 100,
  minMatchCharLength: 1,
  keys: [
    { name: 'nameEnglish', weight: 2.5 },
    { name: 'nameDevanagari', weight: 2.5 },
    { name: 'hinglish', weight: 2.2 },
    { name: 'ayurvedaCode', weight: 3.0 },
    { name: 'tm2Code', weight: 3.0 },
    { name: 'bmCode', weight: 2.0 },
    { name: 'bmTitle', weight: 1.8 },
    { name: 'namcDefinition', weight: 1.0 },
  ],
});

export async function fetchTermSuggestions(searchTerm: string): Promise<NormalizedTerm[]> {
  const query = searchTerm ? searchTerm.trim() : '';
  if (!query) return [];

  try {
    // 1. Primary: Attempt Supabase RPC 'search_terminology'
    const { data, error } = await supabase
      .rpc('search_terminology', { search_term: query });

    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map((item: any, idx: number) => normalizeTerm(item, idx + 1));
    }

    if (error) {
      console.warn('Supabase RPC Error (falling back to fast client fuzzy search):', error.message || error);
    }
  } catch (err) {
    console.warn('Supabase request failed, using local fuzzy index:', err);
  }

  // 2. High-performance fallback: Fuse.js over 885 standardized records
  const lowerQuery = query.toLowerCase();

  // Boost exact prefix/substring matches
  const exactMatches = LOCAL_NORMALIZED_DATASET.filter((item) =>
    item.nameEnglish.toLowerCase().includes(lowerQuery) ||
    item.nameDevanagari.includes(query) ||
    item.hinglish.toLowerCase().includes(lowerQuery) ||
    item.ayurvedaCode.toLowerCase().includes(lowerQuery) ||
    item.tm2Code.toLowerCase().includes(lowerQuery) ||
    item.bmTitle.toLowerCase().includes(lowerQuery) ||
    item.bmCode.toLowerCase().includes(lowerQuery)
  );

  const fuzzyResults = fuse.search(query).map((res) => res.item);

  const resultMap = new Map<string | number, NormalizedTerm>();
  for (const item of exactMatches) {
    resultMap.set(item.id, item);
  }
  for (const item of fuzzyResults) {
    if (!resultMap.has(item.id)) {
      resultMap.set(item.id, item);
    }
  }

  return Array.from(resultMap.values()).slice(0, 10);
}
