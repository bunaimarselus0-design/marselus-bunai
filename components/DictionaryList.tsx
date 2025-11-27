import React, { useState, useMemo } from 'react';
import { Search, Filter } from 'lucide-react';
import { DictionaryEntry, Category } from '../types';

interface DictionaryListProps {
  data: DictionaryEntry[];
}

export const DictionaryList: React.FC<DictionaryListProps> = ({ data }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');

  const categories = ['All', ...Object.values(Category)];

  const filteredData = useMemo(() => {
    return data.filter((entry) => {
      const matchesSearch =
        entry.indonesian.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.mee.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        selectedCategory === 'All' || entry.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [data, searchTerm, selectedCategory]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:space-x-4 space-y-4 md:space-y-0">
        {/* Search Input */}
        <div className="relative flex-grow">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm shadow-sm"
            placeholder="Cari kata Indonesia atau Mee..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Category Filter */}
        <div className="relative min-w-[200px]">
           <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Filter className="h-4 w-4 text-gray-400" />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as Category | 'All')}
            className="block w-full pl-10 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm rounded-lg shadow-sm"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'Semua Kategori' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredData.length > 0 ? (
          filteredData.map((entry) => (
            <div
              key={entry.id}
              className="bg-white rounded-lg shadow-sm border border-slate-100 hover:shadow-md transition-shadow duration-200 p-5 flex flex-col"
            >
              <div className="flex justify-between items-start mb-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                  {entry.category}
                </span>
                {entry.notes && (
                    <span className="text-xs text-slate-400 font-mono">{entry.notes}</span>
                )}
              </div>
              <div className="mt-1">
                <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Indonesia</p>
                <p className="text-lg font-medium text-slate-900">{entry.indonesian}</p>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100">
                 <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Suku Mee</p>
                <p className="text-xl font-bold text-emerald-700">{entry.mee}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-slate-500 text-lg">Tidak ada kata yang ditemukan.</p>
          </div>
        )}
      </div>
    </div>
  );
};