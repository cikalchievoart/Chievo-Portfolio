'use client';

import React, { useState } from 'react';
import { PlusIcon, XIcon } from '@/components/ui/icons';

export interface Column<T> {
  header: string;
  accessor: keyof T | ((item: T) => React.ReactNode);
  className?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor?: (item: T) => string;
  title: string;
  subtitle?: string;
  onAddNew?: () => void;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  searchField?: keyof T;
  filterCategories?: string[];
  categoryField?: keyof T;
}

export default function DataTable<T extends Record<string, any>>({
  data,
  columns,
  keyExtractor = (item: T) => item.id || item.slug || item.title || item.name || item.company || String(Math.random()),
  title,
  subtitle,
  onAddNew,
  onEdit,
  onDelete,
  searchField,
  filterCategories,
  categoryField,
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const filteredData = data.filter((item) => {
    // 1. Category Filter
    if (selectedCategory !== 'ALL' && categoryField) {
      const itemCategory = item[categoryField];
      if (typeof itemCategory === 'string' && itemCategory !== selectedCategory) {
        return false;
      }
    }

    // 2. Search Filter
    if (!searchTerm || !searchField) return true;
    const value = item[searchField];
    if (typeof value === 'string') {
      return value.toLowerCase().includes(searchTerm.toLowerCase());
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Outer Double-Bezel Frame */}
      <div className="p-1 rounded-2xl bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-[inset_0_1px_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)] transition-colors duration-300">
        <div className="bg-white dark:bg-[#0c1017] rounded-xl p-5 sm:p-6 space-y-5 border border-slate-200/60 dark:border-transparent">
          {/* Header Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/[0.06]">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">{title}</h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-500/20">
                  {filteredData.length} records
                </span>
              </div>
              {subtitle && <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Search Bar with Key Hint */}
              {searchField && (
                <div className="relative w-full sm:w-64">
                  <svg className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Filter records..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    >
                      <XIcon className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}

              {/* Add New Button */}
              {onAddNew && (
                <button
                  onClick={onAddNew}
                  className="group relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-cyan-600 dark:from-cyan-400 dark:to-cyan-500 hover:from-cyan-400 hover:to-cyan-500 text-white dark:text-black font-mono font-bold text-xs shadow-sm hover:shadow-[0_0_15px_rgba(0,240,255,0.2)] active:scale-95 transition-all"
                >
                  <PlusIcon className="w-3.5 h-3.5" />
                  <span>Add Record</span>
                </button>
              )}
            </div>
          </div>

          {/* Optional Category Filter Pills */}
          {filterCategories && filterCategories.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pb-2">
              <button
                onClick={() => setSelectedCategory('ALL')}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all ${
                  selectedCategory === 'ALL'
                    ? 'bg-cyan-50 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/30 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.05]'
                }`}
              >
                All Categories
              </button>
              {filterCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all ${
                    selectedCategory === cat
                      ? 'bg-cyan-50 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/30 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.05]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* Table Container */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50/50 dark:bg-black/20">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-100 dark:bg-[#07090e] text-slate-600 dark:text-slate-400 uppercase tracking-wider text-[10px] font-semibold border-b border-slate-200 dark:border-white/[0.06]">
                <tr>
                  {columns.map((col, idx) => (
                    <th key={idx} className={`py-3 px-4 ${col.className || ''}`}>
                      {col.header}
                    </th>
                  ))}
                  {(onEdit || onDelete) && <th className="py-3 px-4 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/[0.04] text-slate-700 dark:text-slate-300">
                {filteredData.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length + 1} className="py-12 text-center text-slate-400 dark:text-slate-500">
                      <div className="space-y-1">
                        <p className="font-semibold text-slate-600 dark:text-slate-400">No matching records found</p>
                        <p className="text-[11px] text-slate-400 dark:text-slate-600">Try changing your search filter query</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredData.map((item) => (
                    <tr
                      key={keyExtractor(item)}
                      className="hover:bg-slate-100/70 dark:hover:bg-white/[0.03] transition-colors group"
                    >
                      {columns.map((col, idx) => (
                        <td key={idx} className={`py-3.5 px-4 ${col.className || ''}`}>
                          {typeof col.accessor === 'function'
                            ? col.accessor(item)
                            : (item[col.accessor] as React.ReactNode)}
                        </td>
                      ))}
                      {(onEdit || onDelete) && (
                        <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                          {onEdit && (
                            <button
                              onClick={() => onEdit(item)}
                              className="px-2.5 py-1 rounded-md bg-white dark:bg-white/[0.04] hover:bg-cyan-50 dark:hover:bg-cyan-500/10 text-slate-700 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-300 border border-slate-200 dark:border-white/[0.08] hover:border-cyan-300 dark:hover:border-cyan-500/30 text-[11px] transition-all shadow-sm"
                            >
                              Edit
                            </button>
                          )}
                          {onDelete && (
                            <button
                              onClick={() => onDelete(item)}
                              className="px-2.5 py-1 rounded-md bg-rose-50 dark:bg-rose-500/5 hover:bg-rose-100 dark:hover:bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20 text-[11px] transition-all shadow-sm"
                            >
                              Delete
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
