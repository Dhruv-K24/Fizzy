export interface AyushTerm {
  id?: number;
  sr_no?: string;
  ayurveda_code?: string;
  tm2_code?: string;
  name_english: string;
  name_devanagari: string;
  hinglish?: string;
  namc_definition?: string;
  bm_code?: string;
  bm_title?: string;
  bm_definition?: string;
  doshas?: string[];
  // Direct Supabase RPC field aliases
  "Sr No."?: number | string;
  "Ayurveda Code"?: string;
  "Ayurvedic Code"?: string;
  "TM2 Code"?: string;
  "Name English"?: string;
  "Namc Term Devanagari"?: string;
  "Hinglish"?: string;
  "Namc Defination"?: string;
  "Namc Definition"?: string;
  "BM Code"?: string;
  "Title"?: string;
  "BM Definition"?: string;
}

export interface NormalizedTerm {
  id: string | number;
  nameEnglish: string;
  nameDevanagari: string;
  hinglish: string;
  ayurvedaCode: string;
  tm2Code: string;
  namcDefinition: string;
  bmCode: string;
  bmTitle: string;
  bmDefinition: string;
  doshas: string[];
}
