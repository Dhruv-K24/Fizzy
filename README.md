# Fizzy — AYUSH Terminology Search Engine

A minimalist, high-performance **Google & Amazon-style** search engine and interoperability translation layer connecting **AYUSH NAMASTE** terminology, **WHO ICD-11 Traditional Medicine Module 2 (TM2)** codes, and **Modern BioMedicine (ICD-11 / EHR)** standards.

---

## Features

- **Minimalist Search Interface**: Pure white Google-style interface with custom-styled **AYUSH** branding.
- **Amazon-Style Live Autocomplete**: Real-time debounced recommendations displaying English term, Devanagari Sanskrit, Hinglish transliteration, and standard WHO TM2 / AYUSH codes.
- **Full Keyboard Navigation**: Navigate suggestions with <kbd>↓</kbd> / <kbd>↑</kbd> and select with <kbd>Enter</kbd>.
- **Supabase RPC & Fuzzy Matching**: Seamless integration with Supabase RPC `search_terminology` and client-side Fuse.js fallback over 885 standardized records.
- **Smooth Info Card Animation**: Slide-down & fade-in entry animation when a term is selected.
- **Dual-Action "Copy JSON"**: 1-click clipboard copy + slide-in JSON Inspector Drawer with syntax-highlighted code block.

---

## Tech Stack

- **Framework**: React 18 + Vite + TypeScript
- **Styling**: Tailwind CSS
- **Database & RPC**: Supabase (`@supabase/supabase-js`)
- **Fuzzy Search Engine**: Fuse.js + PostgreSQL `pg_trgm` RPC
- **Icons**: Lucide React

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (Optional)
Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=https://ppfcbjrvyglbxtngaake.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Run Development Server
```bash
npm run dev
```

### 4. Build for Production
```bash
npm run build
```

---

## License

MIT License
