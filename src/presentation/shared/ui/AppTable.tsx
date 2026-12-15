'use client';

import React, { useState, useId } from 'react';
import { ActionIcon, Button, Paper, Table, TextInput } from '@mantine/core';
import { PiMagnifyingGlass } from 'react-icons/pi';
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
          <Button
            type="button"
            onClick={onAddNew}
            leftSection={<PlusIcon className="w-4 h-4" />}
            styles={{ root: { minHeight: 44 } }}
            className="bg-[#B83B14] hover:bg-[#9D300F] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] text-[#FFFFFF] dark:text-[#111315] font-semibold shrink-0"
          >
            Add New
          </Button>
        )}
      </div>

      {(searchField || filterCategories) && (
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          {searchField && (
            <div className="w-full sm:w-80">
              <TextInput
                id={searchInputId}
                aria-label={`Search ${title}`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.currentTarget.value)}
                placeholder={`Search ${String(searchField)}...`}
                leftSection={<PiMagnifyingGlass size={16} aria-hidden="true" />}
                rightSection={
                  searchQuery ? (
                    <ActionIcon
                      type="button"
                      variant="subtle"
                      color="gray"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      styles={{ root: { minWidth: 36, minHeight: 36 } }}
                    >
                      <XIcon className="w-4 h-4" />
                    </ActionIcon>
                  ) : null
                }
                styles={{
                  input: { minHeight: 44 },
                }}
                classNames={{
                  input:
                    'bg-[#FFFFFF] dark:bg-[#181B1F] border-[#141619]/15 dark:border-[#F3F2EE]/15 text-[#141619] dark:text-[#F3F2EE] placeholder:text-[#525A65] dark:placeholder:text-[#9AA2AC]',
                }}
              />
            </div>
          )}

          {filterCategories && filterCategories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {['all', ...filterCategories].map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <Button
                    key={cat}
                    type="button"
                    variant={isSelected ? 'filled' : 'default'}
                    onClick={() => setSelectedCategory(cat)}
                    aria-pressed={isSelected}
                    styles={{ root: { minHeight: 44 } }}
                    className={`font-mono text-xs uppercase tracking-wider ${
                      isSelected
                        ? 'bg-[#141619] text-[#F6F4EF] border-[#141619] dark:bg-[#F3F2EE] dark:text-[#111315] dark:border-[#F3F2EE]'
                        : 'bg-[#FFFFFF] dark:bg-[#181B1F] border-[#141619]/15 dark:border-[#F3F2EE]/15 text-[#373D45] dark:text-[#C7CCD1] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A]'
                    }`}
                  >
                    {cat}
                  </Button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <Paper
        withBorder
        radius="md"
        className="bg-[#FFFFFF] dark:bg-[#181B1F] border-[#141619]/15 dark:border-[#F3F2EE]/15 overflow-hidden"
      >
        <Table.ScrollContainer minWidth={600}>
          <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md">
            <Table.Thead className="bg-[#ECE8DF] dark:bg-[#20242A] border-b border-[#141619]/15 dark:border-[#F3F2EE]/15">
              <Table.Tr>
                {columns.map((col, idx) => (
                  <Table.Th
                    key={idx}
                    className={`text-xs font-mono uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] font-semibold ${
                      col.className || ''
                    }`}
                  >
                    {col.header}
                  </Table.Th>
                ))}
                {(onEdit || onDelete) && (
                  <Table.Th className="text-xs font-mono uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] font-semibold text-right">
                    Actions
                  </Table.Th>
                )}
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {filteredData.length === 0 ? (
                <Table.Tr>
                  <Table.Td
                    colSpan={columns.length + (onEdit || onDelete ? 1 : 0)}
                    className="py-12 px-4 text-center text-sm text-[#525A65] dark:text-[#9AA2AC]"
                  >
                    No records found matching your criteria.
                  </Table.Td>
                </Table.Tr>
              ) : (
                filteredData.map((item) => (
                  <Table.Tr
                    key={keyExtractor(item)}
                    className="border-b border-[#141619]/10 dark:border-[#F3F2EE]/10 hover:bg-[#F6F4EF] dark:hover:bg-[#20242A]/60"
                  >
                    {columns.map((col, idx) => (
                      <Table.Td
                        key={idx}
                        className={`text-sm text-[#373D45] dark:text-[#C7CCD1] ${col.className || ''}`}
                      >
                        {typeof col.accessor === 'function'
                          ? col.accessor(item)
                          : (item[col.accessor] as React.ReactNode)}
                      </Table.Td>
                    ))}

                    {(onEdit || onDelete) && (
                      <Table.Td className="text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-2">
                          {onEdit && (
                            <Button
                              type="button"
                              variant="default"
                              size="xs"
                              onClick={() => onEdit(item)}
                              styles={{ root: { minHeight: 44, paddingLeft: 12, paddingRight: 12 } }}
                              className="border-[#141619]/15 dark:border-[#F3F2EE]/15 bg-[#F6F4EF] dark:bg-[#20242A] hover:bg-[#ECE8DF] text-[#141619] dark:text-[#F3F2EE] font-medium"
                            >
                              Edit
                            </Button>
                          )}
                          {onDelete && (
                            <Button
                              type="button"
                              variant="light"
                              color="red"
                              size="xs"
                              onClick={() => onDelete(item)}
                              styles={{ root: { minHeight: 44, paddingLeft: 12, paddingRight: 12 } }}
                              className="border border-[#B91C1C]/25 dark:border-[#FCA5A5]/25 bg-[#FEE2E2]/60 dark:bg-[#7F1D1D]/30 hover:bg-[#FEE2E2] text-[#991B1B] dark:text-[#FCA5A5] font-medium"
                            >
                              Delete
                            </Button>
                          )}
                        </div>
                      </Table.Td>
                    )}
                  </Table.Tr>
                ))
              )}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Paper>

      <div className="flex items-center justify-between text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
        <span>
          Showing {filteredData.length} of {data.length} items
        </span>
      </div>
    </div>
  );
}
