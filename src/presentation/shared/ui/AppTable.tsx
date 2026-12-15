'use client';

import React, { useState, useId } from 'react';
import { PlusIcon, XIcon } from './AppIcons';

export interface AppTableColumn<T> {
  header: string;
  accessor: keyof T | ((item: T) => React.ReactNode);
  className?: string;
}

interface AppTableProps<T> {
  data: T[];
  columns: AppTableColumn<T>[];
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

export default function AppTable<T extends Record<string, any>>({
  data,
  columns,
  keyExtractor = (item) => String(item.id ?? item._id ?? Math.random()),
  title,
  subtitle,
  onAddNew,
  onEdit,
  onDelete,
  searchField,
  filterCategories,
  categoryField,
}: AppTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const searchInputId = useId();

  const filteredData = data.filter((item) => {
    let matchesSearch = true;
    if (searchQuery && searchField) {
      const val = String(item[searchField] || '').toLowerCase();
      matchesSearch = val.includes(searchQuery.toLowerCase());
    }

    let matchesCategory = true;
    if (selectedCategory !== 'all' && categoryField) {
      matchesCategory =
        String(item[categoryField] || '').toLowerCase() === selectedCategory.toLowerCase();
    }

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141619] dark:text-[#F3F2EE]">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-[#525A65] dark:text-[#9AA2AC] mt-1">{subtitle}</p>
          )}
        </div>

        {onAddNew && (
          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-md bg-[#B83B14] hover:bg-[#9D300F] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] text-[#FFFFFF] dark:text-[#111315] text-sm font-semibold transition-colors shrink-0"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Add New</span>
          </button>
        )}
      </div>

      {(searchField || filterCategories) && (
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          {searchField && (
            <div className="relative w-full sm:w-80">
              <label htmlFor={searchInputId} className="sr-only">
                Search {title}
              </label>
              <input
                id={searchInputId}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${String(searchField)}...`}
                className="w-full min-h-[44px] pl-3.5 pr-11 py-2 rounded-md bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 text-sm text-[#141619] dark:text-[#F3F2EE] placeholder-[#525A65] dark:placeholder-[#9AA2AC] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-0 top-0 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-r-md text-[#525A65] dark:text-[#9AA2AC] hover:text-[#141619] dark:hover:text-[#F3F2EE]"
                >
                  <XIcon className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {filterCategories && filterCategories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {['all', ...filterCategories].map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    aria-pressed={isSelected}
                    className={`min-h-[44px] px-3.5 rounded-md text-xs font-mono uppercase tracking-wider transition-colors border ${
                      isSelected
                        ? 'bg-[#141619] text-[#F6F4EF] border-[#141619] dark:bg-[#F3F2EE] dark:text-[#111315] dark:border-[#F3F2EE]'
                        : 'bg-[#FFFFFF] dark:bg-[#181B1F] border-[#141619]/15 dark:border-[#F3F2EE]/15 text-[#373D45] dark:text-[#C7CCD1] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#141619]/15 dark:border-[#F3F2EE]/15 bg-[#ECE8DF] dark:bg-[#20242A]">
                {columns.map((col, idx) => (
                  <th
                    key={idx}
                    className={`py-3.5 px-4 text-xs font-mono uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] font-semibold ${
                      col.className || ''
                    }`}
                  >
                    {col.header}
                  </th>
                ))}
                {(onEdit || onDelete) && (
                  <th className="py-3.5 px-4 text-xs font-mono uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] font-semibold text-right">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141619]/10 dark:divide-[#F3F2EE]/10">
              {filteredData.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (onEdit || onDelete ? 1 : 0)}
                    className="py-12 px-4 text-center text-sm text-[#525A65] dark:text-[#9AA2AC]"
                  >
                    No records found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr
                    key={keyExtractor(item)}
                    className="hover:bg-[#F6F4EF] dark:hover:bg-[#20242A]/60 transition-colors"
                  >
                    {columns.map((col, idx) => (
                      <td
                        key={idx}
                        className={`py-3.5 px-4 text-sm text-[#373D45] dark:text-[#C7CCD1] align-middle ${
                          col.className || ''
                        }`}
                      >
                        {typeof col.accessor === 'function'
                          ? col.accessor(item)
                          : (item[col.accessor] as React.ReactNode)}
                      </td>
                    ))}

                    {(onEdit || onDelete) && (
                      <td className="py-3.5 px-4 text-right align-middle whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-2">
                          {onEdit && (
                            <button
                              type="button"
                              onClick={() => onEdit(item)}
                              className="min-h-[44px] px-3 rounded-md border border-[#141619]/15 dark:border-[#F3F2EE]/15 bg-[#F6F4EF] dark:bg-[#20242A] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A]/80 text-[#141619] dark:text-[#F3F2EE] text-xs font-medium transition-colors"
                            >
                              Edit
                            </button>
                          )}
                          {onDelete && (
                            <button
                              type="button"
                              onClick={() => onDelete(item)}
                              className="min-h-[44px] px-3 rounded-md border border-[#B91C1C]/25 dark:border-[#FCA5A5]/25 bg-[#FEE2E2]/60 dark:bg-[#7F1D1D]/30 hover:bg-[#FEE2E2] dark:hover:bg-[#7F1D1D]/50 text-[#991B1B] dark:text-[#FCA5A5] text-xs font-medium transition-colors"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
        <span>
          Showing {filteredData.length} of {data.length} items
        </span>
      </div>
    </div>
  );
}
