'use client';

import React, { useState, useEffect } from 'react';
import { galleryData } from '@/data/portfolioData';
import { GalleryItem } from '@/types/portfolio';
import DataTable, { Column } from '@/components/admin/DataTable';
import ModalForm from '@/components/admin/ModalForm';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import MultiImageUploader from '@/components/admin/MultiImageUploader';
import { formatMediaUrl } from '@/lib/media';
import { AlertTriangleIcon, CheckCircleIcon, RefreshIcon } from '@/components/ui/icons';

export default function AdminGalleryPage() {
  const [gallery, setGallery] = useState<GalleryItem[]>(galleryData);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // Modals state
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

  const fetchGallery = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/gallery');
      const json = await res.json();
      if (json.data && Array.isArray(json.data)) {
        setGallery(json.data);
      }
    } catch (err) {
      console.error('Failed to fetch gallery:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const columns: Column<GalleryItem>[] = [
    {
      header: 'Exhibition Asset',
      accessor: (item) => {
        const img = formatMediaUrl(item.images?.[0] || (item as any).image || '/images/background1.jpg');
        const count = item.images?.length || 1;
        return (
          <div className="flex items-center gap-3">
            <div className="w-14 h-9 rounded-lg overflow-hidden border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-black/60 shrink-0 relative group">
              <img src={img} alt={item.title} className="w-full h-full object-cover" />
              {count > 1 && (
                <span className="absolute bottom-0.5 right-0.5 text-[8px] font-mono px-1 py-0.2 rounded bg-black/80 text-purple-400 font-bold">
                  +{count - 1}
                </span>
              )}
            </div>
            <div>
              <span className="font-bold text-slate-900 dark:text-white block text-xs">{item.title}</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono line-clamp-1 max-w-xs">
                {item.description || `${count} image(s) registered`}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Category',
      accessor: (item) => (
        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/20">
          {(item as any).category || 'Exhibition'}
        </span>
      ),
    },
    {
      header: 'Aspect Ratio',
      accessor: (item) => (
        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/20">
          {(item as any).aspectRatio || '16:9'}
        </span>
      ),
    },
  ];

  const handleAddNew = () => {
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
    const initialImages = Array.isArray(item.images) && item.images.length > 0
      ? item.images
      : ((item as any).image ? [(item as any).image] : []);

    setFormData({
      title: item.title || '',
      description: item.description || '',
      category: (item as any).category || 'Exhibition',
      images: initialImages,
      dimensions: (item as any).dimensions || '1920x1080',
      aspectRatio: (item as any).aspectRatio || '16/9',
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
        setStatusMessage({ type: 'success', text: `Gallery item "${itemToDelete.title}" successfully deleted.` });
        setItemToDelete(null);
        fetchGallery();
      } else {
        const json = await res.json();
        setStatusMessage({ type: 'error', text: json.error || 'Failed to delete gallery item' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Network error deleting gallery item' });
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
          text: editingItem ? `Gallery item updated with ${imagesList.length} image(s)!` : `New gallery item published with ${imagesList.length} image(s)!`,
        });
        setIsModalOpen(false);
        fetchGallery();
      } else {
        setStatusMessage({ type: 'error', text: json.error || 'Failed to save gallery item' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Network error saving gallery item' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/[0.08]">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Exhibition Gallery Curator
          </h1>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
            Manage high-resolution demonstration captures, multi-image expo sets, and storytelling descriptions.
          </p>
        </div>
        <button
          onClick={fetchGallery}
          disabled={loading}
          className="p-2 rounded-xl bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 border border-slate-200 dark:border-white/[0.08] text-xs font-mono flex items-center gap-1.5 self-start sm:self-auto transition-all disabled:opacity-50"
        >
          <RefreshIcon size={14} className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-purple-500' : ''}`} />
          <span>{loading ? 'Refreshing...' : 'Refresh D1'}</span>
        </button>
      </div>

      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl text-xs font-mono flex items-center gap-2 animate-fadeIn border ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400'
              : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400'
          }`}
        >
          {statusMessage.type === 'success' ? <CheckCircleIcon size={16} className="w-4 h-4 shrink-0" /> : <AlertTriangleIcon size={16} className="w-4 h-4 shrink-0" />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Main Double-Bezel Data Table */}
      <DataTable
        title="Exhibition Gallery Items"
        subtitle="Manage photo carousels, descriptions, and exhibition titles"
        data={gallery}
        columns={columns}
        onAddNew={handleAddNew}
        onEdit={handleEdit}
        onDelete={handleDeleteRequest}
        searchField="title"
      />

      {/* Add/Edit Modal Form */}
      <ModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Edit Gallery Exhibition' : 'Add Exhibition Photo'}
        subtitle={editingItem ? `Editing: ${editingItem.title}` : 'Persists directly to Cloudflare D1 & R2 storage with description support'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Exhibition Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. INTI Gamecomm & Animation EXPO 2024"
              className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Exhibition Story / Description</label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Captured moments from the INTI Gamecomm & Animation EXPO 2024 at Jakarta International EXPO..."
              className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/50"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Category</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="Exhibition / Competition / Showcase"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Aspect Ratio</label>
              <select
                value={formData.aspectRatio}
                onChange={(e) => setFormData({ ...formData, aspectRatio: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/50"
              >
                <option value="16/9">16:9 (Landscape Standard)</option>
                <option value="21/9">21:9 (Cinematic Ultra-Wide)</option>
                <option value="4/3">4:3 (Classic Capture)</option>
                <option value="1/1">1:1 (Square)</option>
              </select>
            </div>
          </div>

          {/* Dedicated Multi-Image Uploader for Gallery Photos */}
          <div className="space-y-1.5">
            <MultiImageUploader
              images={formData.images}
              onChange={(updated) => setFormData({ ...formData, images: updated })}
              label="Exhibition Photos (Upload Multiple)"
              helperText="Upload event photographs / booth captures (PNG/JPG/WebP). Automatically converted to WebP."
            />
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-white/[0.08] flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/[0.08] text-xs font-mono transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 text-white font-bold text-xs font-mono shadow-sm hover:shadow-[0_0_15px_rgba(168,85,247,0.25)] transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <RefreshIcon size={14} className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving to D1...</span>
                </>
              ) : (
                <span>{editingItem ? 'Update Exhibition' : 'Publish to Gallery'}</span>
              )}
            </button>
          </div>
        </form>
      </ModalForm>

      {/* Cyber Validation / Deletion Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(itemToDelete)}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Exhibition Photo?"
        description="Are you sure you want to delete this exhibition entry from the public gallery? The record will be permanently purged from Cloudflare D1."
        itemName={itemToDelete?.title}
        confirmLabel="Delete Photo"
        variant="danger"
        isLoading={deleting}
      />
    </div>
  );
}
