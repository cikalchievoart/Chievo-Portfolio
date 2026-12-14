'use client';

import React, { useState, useEffect } from 'react';
import { projectsData } from '@/data/portfolioData';
import { Project } from '@/types/portfolio';
import DataTable, { Column } from '@/components/admin/DataTable';
import ModalForm from '@/components/admin/ModalForm';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import MultiImageUploader from '@/components/admin/MultiImageUploader';
import { formatMediaUrl } from '@/lib/media';
import { AlertTriangleIcon, CheckCircleIcon, RefreshIcon } from '@/components/ui/icons';

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>(projectsData);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

  const [formData, setFormData] = useState<{
    title: string;
    fullDescription: string;
    tags: string;
    images: string[];
    embedUrl: string;
    linkUrl: string;
    modalType: 'youtube' | 'gdrive' | 'customText';
  }>({
    title: '',
    fullDescription: '',
    tags: '',
    images: [],
    embedUrl: '',
    linkUrl: '',
    modalType: 'youtube',
  });

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/projects');
      const json = await res.json();
      if (json.data && Array.isArray(json.data)) {
        setProjects(json.data);
      }
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const columns: Column<Project>[] = [
    {
      header: 'Project Details',
      accessor: (p) => {
        const coverImg = formatMediaUrl(p.images?.[0] || '/images/mahakarya1.png');
        const imgCount = p.images?.length || 1;
        return (
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-black/60 shrink-0 relative group">
              <img src={coverImg} alt={p.title} className="w-full h-full object-cover" />
              {imgCount > 1 && (
                <span className="absolute bottom-0.5 right-0.5 text-[8px] font-mono px-1 py-0.2 rounded bg-black/80 text-cyan-400 font-bold">
                  +{imgCount - 1}
                </span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 dark:text-white block text-xs">{p.title}</span>
                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-500/20">
                  {imgCount} pic{imgCount !== 1 ? 's' : ''}
                </span>
              </div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono line-clamp-1 max-w-xs">
                {p.fullDescription || 'No description provided.'}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Tags / Stack',
      accessor: (p) => {
        const tags = Array.isArray(p.tags) ? p.tags : [];
        return (
          <div className="flex flex-wrap gap-1 max-w-xs">
            {tags.map((tag, i) => (
              <span key={i} className="px-1.5 py-0.5 rounded text-[10px] bg-cyan-50 dark:bg-white/[0.03] text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/20">
                {tag}
              </span>
            ))}
          </div>
        );
      },
    },
    {
      header: 'Media Mode',
      accessor: (p) => (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono border bg-slate-50 dark:bg-white/[0.02] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-white/[0.06]">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 dark:bg-cyan-400"></span>
          {p.modalType || (p.linkUrl ? 'link' : 'standard')}
        </span>
      ),
    },
  ];

  const handleAddNew = () => {
    setEditingProject(null);
    setFormData({
      title: '',
      fullDescription: '',
      tags: '',
      images: [],
      embedUrl: '',
      linkUrl: '',
      modalType: 'youtube',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    const initialImages = Array.isArray(project.images) && project.images.length > 0
      ? project.images
      : [];

    setFormData({
      title: project.title || '',
      fullDescription: project.fullDescription || '',
      tags: Array.isArray(project.tags) ? project.tags.join(', ') : '',
      images: initialImages,
      embedUrl: project.embedUrl || '',
      linkUrl: project.linkUrl || '',
      modalType: project.modalType || 'youtube',
    });
    setIsModalOpen(true);
  };

  const handleDeleteRequest = (project: Project) => {
    setProjectToDelete(project);
  };

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;
    setDeleting(true);

    try {
      const res = await fetch(`/api/projects?id=${encodeURIComponent(projectToDelete.id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setStatusMessage({ type: 'success', text: `Project "${projectToDelete.title}" successfully deleted from Cloudflare D1.` });
        setProjectToDelete(null);
        fetchProjects();
      } else {
        const json = await res.json();
        setStatusMessage({ type: 'error', text: json.error || 'Failed to delete project' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Network error deleting project' });
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    const tagsArray = formData.tags
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const imagesList = formData.images.length > 0 ? formData.images : ['/images/mahakarya1.png'];

    const payload = {
      id: editingProject?.id,
      title: formData.title,
      fullDescription: formData.fullDescription,
      tags: tagsArray,
      imageUrl: imagesList[0],
      images: imagesList,
      embedUrl: formData.embedUrl || undefined,
      linkUrl: formData.linkUrl || undefined,
      modalType: formData.modalType,
    };

    try {
      const method = editingProject ? 'PUT' : 'POST';
      const res = await fetch('/api/projects', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (res.ok) {
        setStatusMessage({
          type: 'success',
          text: editingProject ? `Project updated in Cloudflare D1 with ${imagesList.length} image(s)!` : `New project created in Cloudflare D1 with ${imagesList.length} image(s)!`,
        });
        setIsModalOpen(false);
        fetchProjects();
      } else {
        setStatusMessage({ type: 'error', text: json.error || 'Failed to save project' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Network error saving project' });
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
            Projects Portfolio Manager
          </h1>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
            Create, update, and upload multi-image showcases stored in Cloudflare D1 & R2.
          </p>
        </div>
        <button
          onClick={fetchProjects}
          disabled={loading}
          className="p-2 rounded-xl bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 border border-slate-200 dark:border-white/[0.08] text-xs font-mono flex items-center gap-1.5 self-start sm:self-auto transition-all disabled:opacity-50"
        >
          <RefreshIcon size={14} className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-500' : ''}`} />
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
        title="Project Showcase Catalog"
        subtitle="Manage all interactive cards, multi-image carousels, videos, and demo URLs"
        data={projects}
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
        title={editingProject ? 'Edit Project Entry' : 'Create New Project'}
        subtitle={editingProject ? `Modifying: ${editingProject.title}` : 'Persists to Cloudflare D1 with multi-image carousel support'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Project Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Mahakarya XR - Virtual Reality Simulator"
              className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Full Description</label>
            <textarea
              required
              rows={3}
              value={formData.fullDescription}
              onChange={(e) => setFormData({ ...formData, fullDescription: e.target.value })}
              placeholder="Describe the architectural design, challenges, and user interaction flow..."
              className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">
              Tech Stack Tags (Comma separated)
            </label>
            <input
              type="text"
              required
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="Unity 3D, C#, VR, Embedded IoT"
              className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/50"
            />
          </div>

          {/* Dedicated Multi-Image Uploader for Project Carousel */}
          <div className="space-y-1.5">
            <MultiImageUploader
              images={formData.images}
              onChange={(updatedImages) => setFormData({ ...formData, images: updatedImages })}
              label="Project Showcase Images (Upload Multiple)"
              helperText="Upload 1-10 screenshots / renders (PNG/JPG/WebP). Reorder or set primary cover anytime."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Live Demo / Repository URL</label>
              <input
                type="url"
                value={formData.linkUrl}
                onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
                placeholder="https://github.com/..."
                className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Video Documentation Embed URL</label>
              <input
                type="text"
                value={formData.embedUrl}
                onChange={(e) => setFormData({ ...formData, embedUrl: e.target.value })}
                placeholder="https://www.youtube.com/embed/..."
                className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/50"
              />
            </div>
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
              className="px-5 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-cyan-600 dark:from-cyan-400 dark:to-cyan-500 hover:from-cyan-400 hover:to-cyan-500 text-white dark:text-black font-bold text-xs font-mono shadow-sm hover:shadow-[0_0_15px_rgba(0,240,255,0.25)] transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <RefreshIcon size={14} className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving to D1...</span>
                </>
              ) : (
                <span>{editingProject ? 'Update Project' : 'Publish Project'}</span>
              )}
            </button>
          </div>
        </form>
      </ModalForm>

      {/* Cyber Validation / Deletion Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(projectToDelete)}
        onClose={() => setProjectToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Project Entry?"
        description="Are you sure you want to permanently delete this project? This action will immediately purge the record from Cloudflare D1."
        itemName={projectToDelete?.title}
        confirmLabel="Delete Permanently"
        variant="danger"
        isLoading={deleting}
      />
    </div>
  );
}
