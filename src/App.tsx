import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Copy, Check, FileJson, Code2 } from 'lucide-react';
import { NormalizedTerm } from './types/ayush';
import { fetchTermSuggestions } from './services/supabase';

export const App: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState<NormalizedTerm[]>([]);
  const [selectedTerm, setSelectedTerm] = useState<NormalizedTerm | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isJsonDrawerOpen, setIsJsonDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const skipSearchRef = useRef(false);

  // Debounced search query (skipped when a selection populates the input)
  useEffect(() => {
    if (skipSearchRef.current) {
      skipSearchRef.current = false;
      return;
    }

    const query = searchTerm.trim();
    if (!query) {
      setSuggestions([]);
      setIsOpen(false);
      setHighlightedIndex(-1);
      return;
    }

    let cancel = false;
    setIsLoading(true);

    const timer = setTimeout(async () => {
      try {
        const results = await fetchTermSuggestions(query);
        if (!cancel) {
          setSuggestions(results);
          setIsOpen(results.length > 0);
          setHighlightedIndex(-1);
        }
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        if (!cancel) setIsLoading(false);
      }
    }, 150);

    return () => {
      cancel = true;
      clearTimeout(timer);
    };
  }, [searchTerm]);

  // Document mousedown listener to instantly close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < suggestions.length) {
        handleSelectSuggestion(suggestions[highlightedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setHighlightedIndex(-1);
    }
  };

  // Immediate State Reset on Selection: closes dropdown instantly, populates input, blurs
  const handleSelectSuggestion = (term: NormalizedTerm) => {
    skipSearchRef.current = true;
    setSelectedTerm(term);
    setSearchTerm(term.nameEnglish);
    setSuggestions([]);
    setIsOpen(false);
    setHighlightedIndex(-1);
    setIsLoading(false);
    inputRef.current?.blur();
  };

  const handleClear = () => {
    skipSearchRef.current = false;
    setSearchTerm('');
    setSuggestions([]);
    setSelectedTerm(null);
    setIsOpen(false);
    setIsJsonDrawerOpen(false);
    setHighlightedIndex(-1);
    inputRef.current?.focus();
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleCopyCode = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    triggerToast(`Copied ${key.toUpperCase()} code!`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Dual-Action: Copy JSON and open JSON side drawer
  const handleDualActionCopyJson = () => {
    if (!selectedTerm) return;

    const fullRecordJson = {
      "Sr No.": selectedTerm.id,
      "TM2 Code": selectedTerm.tm2Code,
      "Ayurveda Code": selectedTerm.ayurvedaCode,
      "Name English": selectedTerm.nameEnglish,
      "Namc Term Devanagari": selectedTerm.nameDevanagari,
      "Hinglish": selectedTerm.hinglish,
      "Namc Defination": selectedTerm.namcDefinition,
      "BM Code": selectedTerm.bmCode || "-",
      "Title": selectedTerm.bmTitle || "-",
      "BM Definition": selectedTerm.bmDefinition || "-"
    };

    const formattedJson = JSON.stringify(fullRecordJson, null, 2);

    navigator.clipboard.writeText(formattedJson);
    setCopiedKey('full_json');
    triggerToast('JSON copied to clipboard!');
    setTimeout(() => setCopiedKey(null), 2000);

    setIsJsonDrawerOpen(true);
  };

  const getRecordJsonString = () => {
    if (!selectedTerm) return '';
    const fullRecordJson = {
      "Sr No.": selectedTerm.id,
      "TM2 Code": selectedTerm.tm2Code,
      "Ayurveda Code": selectedTerm.ayurvedaCode,
      "Name English": selectedTerm.nameEnglish,
      "Namc Term Devanagari": selectedTerm.nameDevanagari,
      "Hinglish": selectedTerm.hinglish,
      "Namc Defination": selectedTerm.namcDefinition,
      "BM Code": selectedTerm.bmCode || "-",
      "Title": selectedTerm.bmTitle || "-",
      "BM Definition": selectedTerm.bmDefinition || "-"
    };
    return JSON.stringify(fullRecordJson, null, 2);
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col items-center justify-start pt-16 sm:pt-24 px-4 pb-16 relative overflow-x-hidden">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 z-50 bg-gray-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Centered Max-Width Container (680px) */}
      <div className="w-full max-w-[680px] space-y-6" ref={containerRef}>
        
        {/* Custom Header Branding: "AYUSH" Logo with crisp borders */}
        <div className="text-center space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] flex items-center justify-center gap-2 flex-wrap">
            {/* Custom AYUSH Segments (20% larger than adjacent text with crisp strokes) */}
            <span className="font-black text-[1.22em] tracking-tight inline-flex items-baseline select-none">
              <span className="ay-letter-stroke">AY</span>
              <span className="u-letter-stroke mx-[0.5px]">U</span>
              <span className="sh-letter-stroke">SH</span>
            </span>
            <span>Terminology Search</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 font-normal">
            Ayurveda (NAMASTE) • WHO ICD-11 TM2 • Modern BioMedicine
          </p>
        </div>

        {/* Search Input with Amazon-style Autocomplete Dropdown */}
        <div className="relative">
          
          <div className="relative flex items-center bg-white border border-gray-300 rounded-full shadow-sm hover:shadow-md focus-within:shadow-md focus-within:border-blue-500 transition-all duration-200">
            
            {/* Search Icon */}
            <div className="pl-4 pr-2 text-gray-400 flex items-center justify-center">
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Search className="w-4 h-4 text-gray-400" />
              )}
            </div>

            {/* Input Element */}
            <input
              ref={inputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => {
                skipSearchRef.current = false;
                setSearchTerm(e.target.value);
              }}
              onFocus={() => {
                if (searchTerm.trim() && suggestions.length > 0) {
                  setIsOpen(true);
                }
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search terms, symptoms, Hinglish, or Devanagari (e.g., Vata, Jwara, ज्वर)..."
              className="w-full py-3.5 pr-10 text-sm sm:text-base text-gray-900 placeholder-gray-400 bg-transparent focus:outline-none"
              autoComplete="off"
              spellCheck="false"
            />

            {/* Clear Button */}
            {searchTerm && (
              <button
                onClick={handleClear}
                className="absolute right-4 p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
                title="Clear"
              >
                <X className="w-4 h-4" />
              </button>
            )}

          </div>

          {/* Autocomplete Dropdown (Amazon Style - Unmounts instantly on selection) */}
          {isOpen && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-[#E5E7EB] rounded-2xl shadow-xl overflow-hidden z-50 divide-y divide-gray-100 max-h-96 overflow-y-auto">
              {suggestions.map((item, index) => {
                const isHighlighted = index === highlightedIndex;
                return (
                  <div
                    key={item.id || index}
                    onMouseDown={(e) => {
                      e.preventDefault(); // Prevents input blur race condition
                      handleSelectSuggestion(item);
                    }}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    className={`px-4 py-3 cursor-pointer flex items-center justify-between gap-3 transition-colors ${
                      isHighlighted ? 'bg-blue-50/70 text-blue-950' : 'hover:bg-gray-50 text-gray-900'
                    }`}
                  >
                    {/* Left: Primary English Name */}
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-sm text-[#111827] truncate">
                        {item.nameEnglish}
                      </div>

                      {/* Middle/Sub-text: Hinglish & Hindi Devanagari */}
                      <div className="text-xs text-[#6B7280] flex items-center gap-1.5 mt-0.5">
                        {item.nameDevanagari && (
                          <span className="font-medium text-gray-700">{item.nameDevanagari}</span>
                        )}
                        {item.nameDevanagari && item.hinglish && <span>•</span>}
                        {item.hinglish && <span>{item.hinglish}</span>}
                      </div>
                    </div>

                    {/* Right: Codes Badge */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.tm2Code && (
                        <span className="px-2 py-0.5 rounded-md bg-gray-100 border border-gray-200 text-gray-700 font-mono text-[11px] font-medium">
                          {item.tm2Code}
                        </span>
                      )}
                      {item.ayurvedaCode && (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 font-mono text-[11px] font-medium">
                          {item.ayurvedaCode}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* Selected Term Details Card (with smooth slideDownFade entry animation) */}
        {selectedTerm && (
          <div
            key={selectedTerm.id}
            className="info-card-animate mt-8 bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm space-y-6"
          >
            
            {/* Header: Title & Devanagari */}
            <div className="border-b border-gray-100 pb-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#111827]">
                  {selectedTerm.nameEnglish}
                </h2>
                <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                  <span className="font-semibold text-gray-800">{selectedTerm.nameDevanagari}</span>
                  {selectedTerm.hinglish && <span>({selectedTerm.hinglish})</span>}
                </div>
              </div>

              {/* Record ID */}
              <div className="text-xs text-gray-400 font-mono">
                Record #{selectedTerm.id}
              </div>
            </div>

            {/* Standard Codes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              
              {/* Ayurveda Code */}
              <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200/80 flex flex-col justify-between">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                  Ayurveda Code (NAMASTE)
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-mono font-bold text-sm text-emerald-700">
                    {selectedTerm.ayurvedaCode || 'NAMC'}
                  </span>
                  <button
                    onClick={() => handleCopyCode(selectedTerm.ayurvedaCode, 'ayush')}
                    className="p-1 rounded text-gray-400 hover:text-gray-700"
                    title="Copy Code"
                  >
                    {copiedKey === 'ayush' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* WHO TM2 Code */}
              <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200/80 flex flex-col justify-between">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                  WHO ICD-11 TM2 Code
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-mono font-bold text-sm text-blue-700">
                    {selectedTerm.tm2Code || '—'}
                  </span>
                  <button
                    onClick={() => handleCopyCode(selectedTerm.tm2Code, 'tm2')}
                    className="p-1 rounded text-gray-400 hover:text-gray-700"
                    title="Copy Code"
                  >
                    {copiedKey === 'tm2' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* BioMedicine Code */}
              <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200/80 flex flex-col justify-between">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                  Biomedical (ICD-11)
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-mono font-bold text-sm text-purple-700 truncate">
                    {selectedTerm.bmCode || 'Exclusive Concept'}
                  </span>
                  {selectedTerm.bmCode && (
                    <button
                      onClick={() => handleCopyCode(selectedTerm.bmCode, 'bm')}
                      className="p-1 rounded text-gray-400 hover:text-gray-700"
                      title="Copy Code"
                    >
                      {copiedKey === 'bm' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
              </div>

            </div>

            {/* Ayurvedic Clinical Definition */}
            {selectedTerm.namcDefinition && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Ayurvedic Pathological Definition
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed bg-gray-50/70 p-3.5 rounded-xl border border-gray-200/60">
                  {selectedTerm.namcDefinition}
                </p>
              </div>
            )}

            {/* Biomedical Definition / Correlation */}
            {selectedTerm.bmDefinition && selectedTerm.bmDefinition !== '-' && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                    Modern BioMedicine Correlation ({selectedTerm.bmTitle || 'ICD-11'})
                  </h3>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed bg-gray-50/70 p-3.5 rounded-xl border border-gray-200/60">
                  {selectedTerm.bmDefinition}
                </p>
              </div>
            )}

            {/* Dual-Action Copy JSON & Open Drawer Footer */}
            <div className="pt-3 flex items-center justify-between text-xs text-gray-400 border-t border-gray-100">
              <span className="font-medium">ABDM & WHO ICD-11 TM2 Standard</span>
              
              <button
                onClick={handleDualActionCopyJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-blue-50 text-gray-700 hover:text-blue-700 font-semibold border border-gray-200 hover:border-blue-200 transition shadow-2xs cursor-pointer"
                title="Copy full JSON record and open JSON inspector drawer"
              >
                {copiedKey === 'full_json' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <FileJson className="w-3.5 h-3.5 text-blue-600" />
                )}
                <span>{copiedKey === 'full_json' ? 'JSON Copied!' : 'Copy JSON'}</span>
              </button>
            </div>

          </div>
        )}

      </div>

      {/* JSON Side/Bottom Drawer */}
      {isJsonDrawerOpen && selectedTerm && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-xs animate-in fade-in duration-200">
          
          {/* Backdrop Click to close */}
          <div className="fixed inset-0" onClick={() => setIsJsonDrawerOpen(false)} />

          {/* Drawer Container */}
          <div className="drawer-animate relative z-10 w-full max-w-lg bg-white h-full shadow-2xl border-l border-gray-200 flex flex-col p-6 space-y-4">
            
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <Code2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900">
                    Record JSON Inspector
                  </h3>
                  <p className="text-xs text-gray-500">
                    {selectedTerm.nameEnglish} (#{selectedTerm.id})
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsJsonDrawerOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
                title="Close Drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Code Block Container */}
            <div className="flex-1 min-h-0 bg-gray-950 text-emerald-400 p-4 rounded-xl font-mono text-xs overflow-auto border border-gray-800 leading-relaxed shadow-inner">
              <pre>{getRecordJsonString()}</pre>
            </div>

            {/* Drawer Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <span className="text-[11px] text-gray-400 font-mono">
                UTF-8 JSON Payload
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(getRecordJsonString());
                    triggerToast('JSON copied to clipboard!');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Again</span>
                </button>
                <button
                  onClick={() => setIsJsonDrawerOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold transition"
                >
                  Close
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
