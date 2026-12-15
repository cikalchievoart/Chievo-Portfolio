'use client';

import React, { useState, useEffect, useId } from 'react';
import DataTable, { Column } from '@/components/admin/DataTable';
import ModalForm from '@/components/admin/ModalForm';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import MultiImageUploader from '@/components/admin/MultiImageUploader';
import { galleryData } from '@/data/portfolioData';
import { formatMediaUrl } from '@/lib/media';
import { AlertTriangleIcon, CheckCircleIcon } from '@/components/ui/icons';

interface GalleryItem {
  id: string;
  title: string;
  description: string;
  category?: string;
  image?: string;
  images?: string[];
  dimensions?: string;
  aspectRatio?: string;
  order?: number;
}

export default function AdminGalleryPage() {
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [itemToDelete, setItemToDelete] = useState<GalleryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  const fetchGallery = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/gallery');
      const json = await res.json();
      if (json.data && Array.isArray(json.data)) {
        setGallery(json.data);
      } else {
        setGallery(galleryData as unknown as GalleryItem[]);
      }
    } catch (err) {
      console.error('Failed to fetch gallery:', err);
      setGallery(galleryData as unknown as GalleryItem[]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const columns: Column<GalleryItem>[] = [
    {
      header: 'Visual Preview',
      accessor: (item) => {
        const previewImg = item.images?.[0] || item.image || '/images/background1.jpg';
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
      category: 'Exhibition',
      images: [],
      dimensions: '1920x1080',
      aspectRatio: '16/9',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (item: GalleryItem) => {
    setEditingItem(item);
    const initialImages =
      Array.isArray(item.images) && item.images.length > 0
        ? item.images
        : item.image
        ? [item.image]
        : [];

    setFormData({
      title: item.title || '',
      description: item.description || '',
      category: item.category || 'Exhibition',
      images: initialImages,
      dimensions: item.dimensions || '1920x1080',
      aspectRatio: item.aspectRatio || '16/9',
    });
    setIsModalOpen(true);
  };

  const handleDeleteRequest = (item: GalleryItem) => {
    setItemToDelete(item);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setDeleting(true);

    try {
      const res = await fetch(`/api/gallery?id=${encodeURIComponent(itemToDelete.id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setStatusMessage({
          type: 'success',
          text: `Gallery item "${itemToDelete.title}" deleted.`,
        });
        setItemToDelete(null);
        fetchGallery();
      } else {
        setStatusMessage({ type: 'error', text: 'Failed to delete gallery item.' });
      }
    } catch {
      setStatusMessage({ type: 'error', text: 'Network error deleting gallery item.' });
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    const imagesList = formData.images.length > 0 ? formData.images : ['/images/background1.jpg'];

    const payload = {
      id: editingItem?.id,
      title: formData.title,
      description: formData.description || formData.title,
      category: formData.category,
      imageUrl: imagesList[0],
      images: imagesList,
      dimensions: formData.dimensions,
      aspectRatio: formData.aspectRatio,
    };

    try {
      const method = editingItem ? 'PUT' : 'POST';
      const res = await fetch('/api/gallery', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (res.ok) {
        setStatusMessage({
          type: 'success',
          text: editingItem
            ? `Gallery item updated with ${imagesList.length} image(s).`
            : `New gallery item published with ${imagesList.length} image(s).`,
        });
        setIsModalOpen(false);
        fetchGallery();
      } else {
        setStatusMessage({ type: 'error', text: json.error || 'Failed to save gallery item.' });
      }
    } catch {
      setStatusMessage({ type: 'error', text: 'Network error saving gallery item.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {statusMessage && (
        <div
          role={statusMessage.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center gap-2.5 p-3.5 rounded-md border text-sm font-medium ${
            statusMessage.type === 'success'
              ? 'border-[#0F6E47]/30 bg-[#E6F4ED] dark:bg-[#064E3B]/30 text-[#0F6E47] dark:text-[#34D399]'
              : 'border-[#B91C1C]/30 bg-[#FEE2E2]/70 dark:bg-[#7F1D1D]/30 text-[#991B1B] dark:text-[#FCA5A5]'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircleIcon className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangleIcon className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {loading ? (
        <div className="h-64 flex items-center justify-center rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15">
          <p className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
            Loading gallery...
          </p>
        </div>
      ) : (
        <DataTable
          title="Gallery Showcase"
          subtitle="Manage visual showcases, exhibitions, and multi-photo media albums."
          data={gallery}
          columns={columns}
          searchField="title"
          filterCategories={['Exhibition', 'Photography', 'Design', 'VR/AR']}
          categoryField="category"
          onAddNew={handleOpenAddModal}
          onEdit={handleEdit}
          onDelete={handleDeleteRequest}
        />
      )}

      <ModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? `Edit: ${editingItem.title}` : 'Add New Gallery Entry'}
        subtitle="Upload multiple visual assets to Cloudflare R2."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor={titleId}
              className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
            >
              Title
            </label>
            <input
              id={titleId}
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Showcase Expo VR Experience 2025"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={descId}
              className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
            >
              Description
            </label>
            <textarea
              id={descId}
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Caption and context for this showcase..."
              className="w-full px-3.5 py-2.5 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor={categoryId}
                className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
              >
                Category
              </label>
              <select
                id={categoryId}
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
              >
                <option value="Exhibition">Exhibition</option>
                <option value="Photography">Photography</option>
                <option value="Design">Design</option>
                <option value="VR/AR">VR / AR</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={aspectRatioId}
                className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
              >
                Aspect Ratio
              </label>
              <select
                id={aspectRatioId}
                value={formData.aspectRatio}
                onChange={(e) => setFormData({ ...formData, aspectRatio: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
              >
                <option value="16/9">16:9 (Landscape Standard)</option>
                <option value="21/9">21:9 (Cinematic Ultra-Wide)</option>
                <option value="4/3">4:3 (Classic Capture)</option>
                <option value="1/1">1:1 (Square)</option>
              </select>
            </div>
          </div>

          <MultiImageUploader
            label="Gallery Photos"
            images={formData.images}
            onChange={(newImages) => setFormData({ ...formData, images: newImages })}
            helperText="The first photo will serve as the cover image in the portfolio gallery."
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#141619]/12 dark:border-[#F3F2EE]/12">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="min-h-[44px] px-4 rounded-md border border-[#141619]/15 dark:border-[#F3F2EE]/15 bg-[#F6F4EF] dark:bg-[#20242A] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A]/80 text-sm font-medium text-[#373D45] dark:text-[#C7CCD1] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] px-5 rounded-md bg-[#B83B14] hover:bg-[#9D300F] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] text-[#FFFFFF] dark:text-[#111315] text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingItem ? 'Update Item' : 'Publish Item'}
            </button>
          </div>
        </form>
      </ModalForm>

      <ConfirmDialog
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
