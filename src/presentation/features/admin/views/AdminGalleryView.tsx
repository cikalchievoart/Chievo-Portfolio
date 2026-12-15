'use client';

import React, { useState, useId, useMemo } from 'react';
import {
  Button,
  Group,
  Loader,
  Paper,
  Select,
  SimpleGrid,
  Textarea,
  TextInput,
} from '@mantine/core';
import type { GalleryItem } from '@domain/entities/GalleryItem';
import AppTable, { AppTableColumn } from '@presentation/shared/ui/AppTable';
import AppModal from '@presentation/shared/ui/AppModal';
import AppConfirmDialog from '@presentation/shared/ui/AppConfirmDialog';
import AppStatusBanner from '@presentation/shared/ui/AppStatusBanner';
import AdminMultiImageUploader from '@presentation/features/admin/components/AdminMultiImageUploader';
import { useCrudResource } from '@presentation/features/admin/hooks/useCrudResource';
import { useSectionCategories } from '@presentation/features/admin/hooks/useSectionCategories';
import { formatMediaUrl } from '@presentation/shared/lib/mediaUrlUtil';

export default function AdminGalleryView() {
  const {
    items: gallery,
    loading,
    saving,
    deleting,
    statusMessage,
    saveItem,
    deleteItem,
  } = useCrudResource<GalleryItem>('/api/gallery');

  const { categoryNames } = useSectionCategories('gallery');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<GalleryItem | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Exhibition',
    images: [] as string[],
    dimensions: '1920x1080',
    aspectRatio: '16/9',
  });

  const titleId = useId();
  const descId = useId();
  const categoryId = useId();
  const aspectRatioId = useId();

  const categoryOptions = useMemo(() => {
    const base = [...categoryNames];
    if (formData.category && !base.includes(formData.category)) {
      base.unshift(formData.category);
    }
    return base;
  }, [categoryNames, formData.category]);

  const columns: AppTableColumn<GalleryItem>[] = [
    {
      header: 'Visual Preview',
      accessor: (item) => {
        const previewImg = item.images?.[0] || '/images/background1.jpg';
        return (
          <div className="flex items-center gap-3">
            <img
              src={formatMediaUrl(previewImg)}
              alt={item.title}
              className="w-16 h-10 rounded object-cover border border-[#141619]/15 dark:border-[#F3F2EE]/15 bg-[#ECE8DF] dark:bg-[#20242A] shrink-0"
            />
            <div className="min-w-0">
              <p className="font-semibold text-[#141619] dark:text-[#F3F2EE]">{item.title}</p>
              <p className="text-xs text-[#525A65] dark:text-[#9AA2AC] line-clamp-1 max-w-xs">
                {item.description}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Media',
      accessor: (item) => (
        <span className="px-2 py-0.5 rounded bg-[#ECE8DF] dark:bg-[#20242A] text-[#373D45] dark:text-[#C7CCD1] text-xs font-mono tabular-nums">
          {item.images?.length || 1} img
        </span>
      ),
    },
    {
      header: 'Category',
      accessor: (item) => (
        <span className="px-2 py-0.5 rounded bg-[#ECE8DF] dark:bg-[#20242A] text-[#A3320F] dark:text-[#F4784E] text-xs font-mono">
          {item.category || 'Exhibition'}
        </span>
      ),
    },
    {
      header: 'Aspect',
      accessor: (item) => (
        <span className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
          {item.aspectRatio || '16:9'}
        </span>
      ),
    },
  ];

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      description: '',
      category: categoryNames[0] || 'Exhibition',
      images: [],
      dimensions: '1920x1080',
      aspectRatio: '16/9',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (item: GalleryItem) => {
    setEditingItem(item);
    const initialImages =
      Array.isArray(item.images) && item.images.length > 0 ? item.images : [];

    setFormData({
      title: item.title || '',
      description: item.description || '',
      category: item.category || categoryNames[0] || 'Exhibition',
      images: initialImages,
      dimensions: item.dimensions || '1920x1080',
      aspectRatio: item.aspectRatio || '16/9',
    });
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    const deleted = await deleteItem(
      `id=${encodeURIComponent(itemToDelete.id)}`,
      `Gallery item "${itemToDelete.title}" deleted.`
    );
    if (deleted) {
      setItemToDelete(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const imagesList =
      formData.images.length > 0 ? formData.images : ['/images/background1.jpg'];

    const payload = {
      id: editingItem?.id,
      title: formData.title.trim(),
      description: formData.description.trim() || formData.title.trim(),
      category: formData.category,
      imageUrl: imagesList[0],
      images: imagesList,
      dimensions: formData.dimensions,
      aspectRatio: formData.aspectRatio,
    };

    const ok = await saveItem(
      payload,
      !!editingItem,
      editingItem
        ? `Gallery item updated with ${imagesList.length} image(s).`
        : `New gallery item published with ${imagesList.length} image(s).`
    );
    if (ok) {
      setIsModalOpen(false);
    }
  };

  return (
    <div className="space-y-6">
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
            Loading gallery...
          </p>
        </Paper>
      ) : (
        <AppTable
          title="Gallery Showcase"
          subtitle="Manage visual showcases, exhibitions, and multi-photo media albums."
          data={gallery}
          columns={columns}
          searchField="title"
          filterCategories={categoryNames}
          categoryField="category"
          onAddNew={handleOpenAddModal}
          onEdit={handleEdit}
          onDelete={(item) => setItemToDelete(item)}
        />
      )}

      <AppModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? `Edit: ${editingItem.title}` : 'Add New Gallery Entry'}
        subtitle="Upload multiple visual assets to Cloudflare R2."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <TextInput
            id={titleId}
            label="Title"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.currentTarget.value })}
            placeholder="e.g. Showcase Expo VR Experience 2025"
            styles={{ input: { minHeight: 44 } }}
            classNames={{
              label:
                'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
              input:
                'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE]',
            }}
          />

          <Textarea
            id={descId}
            label="Description"
            rows={2}
            autosize
            minRows={2}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.currentTarget.value })}
            placeholder="Caption and context for this showcase..."
            classNames={{
              label:
                'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
              input:
                'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE]',
            }}
          />

          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            <Select
              id={categoryId}
              label="Master Category"
              allowDeselect={false}
              value={formData.category}
              onChange={(val) =>
                setFormData({ ...formData, category: val || categoryNames[0] || 'Exhibition' })
              }
              data={categoryOptions}
              styles={{ input: { minHeight: 44 } }}
              classNames={{
                label:
                  'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
                input:
                  'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE]',
              }}
            />

            <Select
              id={aspectRatioId}
              label="Aspect Ratio"
              allowDeselect={false}
              value={formData.aspectRatio}
              onChange={(val) => setFormData({ ...formData, aspectRatio: val || '16/9' })}
              data={[
                { value: '16/9', label: '16:9 (Landscape Standard)' },
                { value: '21/9', label: '21:9 (Cinematic Ultra-Wide)' },
                { value: '4/3', label: '4:3 (Classic Capture)' },
                { value: '1/1', label: '1:1 (Square)' },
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

          <AdminMultiImageUploader
            label="Gallery Photos"
            images={formData.images}
            onChange={(newImages) => setFormData({ ...formData, images: newImages })}
            helperText="The first photo will serve as the cover image in the portfolio gallery."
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
              {saving ? 'Saving...' : editingItem ? 'Update Item' : 'Publish Item'}
            </Button>
          </Group>
        </form>
      </AppModal>

      <AppConfirmDialog
        isOpen={!!itemToDelete}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Gallery Item?"
        description="This permanently removes the gallery entry from Cloudflare D1 and cannot be undone."
        itemName={itemToDelete?.title}
        confirmLabel="Delete Item"
        cancelLabel="Cancel"
        variant="danger"
        isLoading={deleting}
      />
    </div>
  );
}
