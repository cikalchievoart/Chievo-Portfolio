'use client';

import React, { useState, useId } from 'react';
import {
  Badge,
  Button,
  Group,
  Loader,
  NumberInput,
  Paper,
  SegmentedControl,
  Select,
  SimpleGrid,
  TextInput,
} from '@mantine/core';
import type { Category, CategorySection } from '@domain/entities/Category';
import AppTable, { AppTableColumn } from '@presentation/shared/ui/AppTable';
import AppModal from '@presentation/shared/ui/AppModal';
import AppConfirmDialog from '@presentation/shared/ui/AppConfirmDialog';
import AppStatusBanner from '@presentation/shared/ui/AppStatusBanner';
import { TagIcon } from '@presentation/shared/ui/AppIcons';
import { useCrudResource } from '@presentation/features/admin/hooks/useCrudResource';

const SECTION_LABELS: Record<CategorySection, string> = {
  projects: 'Projects',
  skills: 'Skills',
  gallery: 'Gallery',
  experience: 'Work Experience',
};

const SECTION_BADGE_CLASS: Record<CategorySection, string> = {
  projects: 'bg-[#FEE2E2]/70 text-[#991B1B] dark:bg-[#7F1D1D]/40 dark:text-[#FCA5A5]',
  skills: 'bg-[#FEF3C7]/80 text-[#92400E] dark:bg-[#78350F]/40 dark:text-[#FCD34D]',
  gallery: 'bg-[#E0F2FE]/80 text-[#075985] dark:bg-[#0C4A6E]/40 dark:text-[#7DD3FC]',
  experience: 'bg-[#D1FAE5]/80 text-[#065F46] dark:bg-[#064E3B]/40 dark:text-[#6EE7B7]',
};

export default function AdminCategoriesView() {
  const {
    items: categories,
    loading,
    saving,
    deleting,
    statusMessage,
    saveItem,
    deleteItem,
  } = useCrudResource<Category>('/api/categories');

  const [sectionTab, setSectionTab] = useState<'all' | CategorySection>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    section: 'projects' as CategorySection,
    description: '',
    order: 1,
  });

  const nameId = useId();
  const sectionId = useId();
  const descId = useId();
  const orderId = useId();

  const filteredCategories =
    sectionTab === 'all'
      ? categories
      : categories.filter((c) => c.section === sectionTab);

  const columns: AppTableColumn<Category>[] = [
    {
      header: 'Category Name',
      accessor: (c) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-[#ECE8DF] dark:bg-[#20242A] border border-[#141619]/12 dark:border-[#F3F2EE]/12 flex items-center justify-center text-[#A3320F] dark:text-[#F4784E] shrink-0">
            <TagIcon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-[#141619] dark:text-[#F3F2EE]">{c.name}</p>
            <p className="text-[11px] font-mono text-[#525A65] dark:text-[#9AA2AC]">{c.slug}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Section',
      accessor: (c) => (
        <span
          className={`inline-flex px-2.5 py-0.5 rounded text-xs font-mono font-medium ${
            SECTION_BADGE_CLASS[c.section] || SECTION_BADGE_CLASS.projects
          }`}
        >
          {SECTION_LABELS[c.section] || c.section}
        </span>
      ),
    },
    {
      header: 'Description',
      accessor: (c) => (
        <span className="text-xs text-[#373D45] dark:text-[#C7CCD1] line-clamp-1 max-w-xs">
          {c.description || '—'}
        </span>
      ),
    },
    {
      header: 'Order',
      accessor: (c) => (
        <Badge
          size="sm"
          radius="sm"
          variant="outline"
          className="font-mono tabular-nums border-[#141619]/15 dark:border-[#F3F2EE]/15 text-[#373D45] dark:text-[#C7CCD1]"
        >
          #{c.order ?? 0}
        </Badge>
      ),
    },
  ];

  const handleOpenAddModal = () => {
    const defaultSection = sectionTab === 'all' ? 'projects' : sectionTab;
    const sectionItems = categories.filter((c) => c.section === defaultSection);
    setEditingCategory(null);
    setFormData({
      name: '',
      section: defaultSection,
      description: '',
      order: sectionItems.length + 1,
    });
    setIsModalOpen(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name || '',
      section: category.section || 'projects',
      description: category.description || '',
      order: category.order ?? 1,
    });
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;
    const ok = await deleteItem(
      `id=${encodeURIComponent(categoryToDelete.id)}`,
      `Category "${categoryToDelete.name}" deleted from Cloudflare D1.`
    );
    if (ok) {
      setCategoryToDelete(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      id: editingCategory?.id,
      name: formData.name.trim(),
      section: formData.section,
      description: formData.description.trim(),
      order: Number(formData.order) || 1,
    };

    const ok = await saveItem(
      payload,
      !!editingCategory,
      editingCategory
        ? `Category "${payload.name}" updated.`
        : `Master category "${payload.name}" created.`
    );
    if (ok) {
      setIsModalOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-[#A3320F] dark:text-[#F4784E]">
            Master Data Reference
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#141619] dark:text-[#F3F2EE] mt-0.5">
            Master Categories
          </h1>
          <p className="text-sm text-[#525A65] dark:text-[#9AA2AC] mt-1">
            Centralized categories dynamically used across Projects, Skills, Gallery, and Work Experience.
          </p>
        </div>

        <div className="overflow-x-auto pb-1">
          <SegmentedControl
            value={sectionTab}
            onChange={(val) => setSectionTab(val as 'all' | CategorySection)}
            data={[
              { label: 'All', value: 'all' },
              { label: 'Projects', value: 'projects' },
              { label: 'Skills', value: 'skills' },
              { label: 'Gallery', value: 'gallery' },
              { label: 'Experience', value: 'experience' },
            ]}
            className="bg-[#ECE8DF] dark:bg-[#20242A]"
            styles={{
              label: {
                minHeight: 36,
                display: 'flex',
                alignItems: 'center',
                fontSize: 12,
                fontWeight: 600,
              },
            }}
          />
        </div>
      </div>

      {statusMessage && (
        <AppStatusBanner type={statusMessage.type} text={statusMessage.text} />
      )}

      {loading ? (
        <Paper
          withBorder
          radius="md"
          className="h-64 flex flex-col items-center justify-center gap-3 bg-[#FFFFFF] dark:bg-[#181B1F] border-[#141619]/15 dark:border-[#F3F2EE]/15"
        >
          <Loader size="sm" color="terracotta" />
          <p className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
            Loading master categories...
          </p>
        </Paper>
      ) : (
        <AppTable
          title={`Master Categories (${filteredCategories.length})`}
          subtitle="Changes here immediately update category dropdowns and public portfolio filter tabs."
          data={filteredCategories}
          columns={columns}
          searchField="name"
          onAddNew={handleOpenAddModal}
          onEdit={handleEdit}
          onDelete={(cat) => setCategoryToDelete(cat)}
        />
      )}

      <AppModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? `Edit: ${editingCategory.name}` : 'Add Master Category'}
        subtitle="Define a reusable category option for a portfolio content section."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            <TextInput
              id={nameId}
              label="Category Name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.currentTarget.value })}
              placeholder="e.g. VR & Games"
              styles={{ input: { minHeight: 44 } }}
              classNames={{
                label:
                  'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
                input:
                  'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE]',
              }}
            />

            <Select
              id={sectionId}
              label="Target Section"
              allowDeselect={false}
              value={formData.section}
              onChange={(val) =>
                setFormData({
                  ...formData,
                  section: (val || 'projects') as CategorySection,
                })
              }
              data={[
                { value: 'projects', label: 'Projects' },
                { value: 'skills', label: 'Skills' },
                { value: 'gallery', label: 'Gallery' },
                { value: 'experience', label: 'Work Experience' },
              ]}
              styles={{ input: { minHeight: 44 } }}
              classNames={{
                label:
                  'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
                input:
                  'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE]',
              }}
            />
          </SimpleGrid>

          <TextInput
            id={descId}
            label="Description (Optional)"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.currentTarget.value })}
            placeholder="Brief explanation of what belongs in this category"
            styles={{ input: { minHeight: 44 } }}
            classNames={{
              label:
                'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
              input:
                'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE]',
            }}
          />

          <NumberInput
            id={orderId}
            label="Sort Order"
            min={1}
            max={99}
            value={formData.order}
            onChange={(val) => setFormData({ ...formData, order: Number(val) || 1 })}
            styles={{ input: { minHeight: 44 } }}
            classNames={{
              label:
                'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
              input:
                'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm font-mono text-[#141619] dark:text-[#F3F2EE]',
            }}
          />

          <Group
            justify="flex-end"
            gap="sm"
            className="pt-4 border-t border-[#141619]/12 dark:border-[#F3F2EE]/12"
          >
            <Button
              type="button"
              variant="default"
              onClick={() => setIsModalOpen(false)}
              styles={{ root: { minHeight: 44 } }}
              className="border-[#141619]/15 dark:border-[#F3F2EE]/15 bg-[#F6F4EF] dark:bg-[#20242A] hover:bg-[#ECE8DF] text-[#373D45] dark:text-[#C7CCD1]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={saving}
              styles={{ root: { minHeight: 44 } }}
              className="bg-[#B83B14] hover:bg-[#9D300F] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] text-[#FFFFFF] dark:text-[#111315] font-semibold"
            >
              {saving ? 'Saving...' : editingCategory ? 'Update Category' : 'Add Category'}
            </Button>
          </Group>
        </form>
      </AppModal>

      <AppConfirmDialog
        isOpen={!!categoryToDelete}
        onClose={() => setCategoryToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Master Category?"
        description="Items currently tagged with this category keep their label, but this option will be removed from dropdowns and filter tabs."
        itemName={categoryToDelete ? `${categoryToDelete.name} (${categoryToDelete.section})` : undefined}
        confirmLabel="Delete Category"
        cancelLabel="Cancel"
        variant="danger"
        isLoading={deleting}
      />
    </div>
  );
}
