import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, Copy, Check, Search } from 'lucide-react';
import { DictionaryEntry } from '../types';

interface TranslatorProps {
  data: DictionaryEntry[];
}

export const Translator: React.FC<TranslatorProps> = ({ data }) => {
  const [inputText, setInputText] = useState('');
  const [debouncedText, setDebouncedText] = useState('');
  const [result, setResult] = useState<DictionaryEntry | null>(null);
  const [similarResults, setSimilarResults] = useState<DictionaryEntry[]>([]);
  const [isCopied, setIsCopied] = useState(false);

  // Debounce input to avoid searching on every keystroke immediately
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedText(inputText);
    }, 300);
    return () => clearTimeout(timer);
  }, [inputText]);

  // Search logic
  useEffect(() => {
    if (!debouncedText.trim()) {
      setResult(null);
      setSimilarResults([]);
      return;
    }

    const query = debouncedText.toLowerCase().trim();

    // 1. Exact Match
    const exactMatch = data.find(
      (entry) => entry.indonesian.toLowerCase() === query || entry.notes === query
    );

    if (exactMatch) {
      setResult(exactMatch);
      // Find others that contain the string but aren't the exact match
      const similar = data.filter(
        (entry) =>
          entry.id !== exactMatch.id &&
          entry.indonesian.toLowerCase().includes(query)
      ).slice(0, 5); // Limit to 5 suggestions
      setSimilarResults(similar);
    } else {
      setResult(null);
      // 2. Partial Match / Contains
      const partialMatches = data.filter((entry) =>
        entry.indonesian.toLowerCase().includes(query)
      );
      setSimilarResults(partialMatches);
    }
  }, [debouncedText, data]);

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result.mee);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Penerjemah Bahasa
        </h2>
        <p className="text-lg text-slate-600">
          Indonesia ke Bahasa Suku Mee (Papua)
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-xl overflow-hidden border border-slate-200">
        <div className="p-6 md:p-8 space-y-6">
          {/* Input Section */}
          <div className="space-y-2">
            <label htmlFor="input-text" className="block text-sm font-medium text-slate-700">
              Bahasa Indonesia / Angka
            </label>
            <div className="relative">
              <textarea
                id="input-text"
                rows={3}
                className="block w-full rounded-lg border-slate-300 border p-4 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none text-lg shadow-sm"
                placeholder="Ketik kata atau angka di sini (contoh: Makan, 10, Saya)..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
               {inputText && (
                  <button
                    onClick={() => setInputText('')}
                    className="absolute top-2 right-2 text-slate-400 hover:text-slate-600 text-xs bg-slate-100 px-2 py-1 rounded"
                  >
                    Clear
                  </button>
                )}
            </div>
          </div>

          <div className="flex justify-center">
            <div className="bg-slate-50 rounded-full p-2 border border-slate-200 text-slate-400">
              <ArrowRightLeft className="h-6 w-6" />
            </div>
          </div>

          {/* Output Section - Primary Result */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
              Bahasa Suku Mee
            </label>
            <div className={`relative rounded-lg border p-6 min-h-[8rem] flex flex-col justify-center items-center text-center transition-colors ${result ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}>
              
              {result ? (
                <>
                  <p className="text-3xl font-bold text-emerald-800 mb-2">{result.mee}</p>
                  <p className="text-sm text-emerald-600">{result.category}</p>
                  <button
                    onClick={handleCopy}
                    className="absolute top-4 right-4 p-2 text-emerald-600 hover:bg-emerald-100 rounded-md transition-colors"
                    title="Salin terjemahan"
                  >
                    {isCopied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                  </button>
                </>
              ) : debouncedText ? (
                <div className="text-slate-400 flex flex-col items-center">
                  <Search className="h-8 w-8 mb-2 opacity-50" />
                  <p>Tidak ada terjemahan langsung ditemukan.</p>
                  {similarResults.length > 0 && <p className="text-sm mt-1">Lihat saran di bawah.</p>}
                </div>
              ) : (
                <p className="text-slate-400 italic">Terjemahan akan muncul di sini...</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Suggestions / Similar Results */}
      {similarResults.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            {result ? 'Kata Terkait Lainnya' : 'Mungkin maksud Anda:'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {similarResults.map((item) => (
              <button
                key={item.id}
                onClick={() => setInputText(item.indonesian)}
                className="text-left group p-4 rounded-lg border border-slate-100 hover:border-emerald-300 hover:bg-emerald-50 transition-all"
              >
                <div className="flex justify-between items-center">
                  <span className="font-medium text-slate-700 group-hover:text-emerald-900">
                    {item.indonesian}
                  </span>
                  <span className="text-sm text-slate-400 group-hover:text-emerald-600">
                    {item.category}
                  </span>
                </div>
                <div className="mt-1 text-emerald-600 font-bold">
                  {item.mee}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};