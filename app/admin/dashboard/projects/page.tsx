'use client';

import React, { useState, useEffect, useId } from 'react';
import DataTable, { Column } from '@/components/admin/DataTable';
import ModalForm from '@/components/admin/ModalForm';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import { projectsData } from '@/data/portfolioData';
import MultiImageUploader from '@/components/admin/MultiImageUploader';
import { formatMediaUrl } from '@/lib/media';
import { AlertTriangleIcon, CheckCircleIcon } from '@/components/ui/icons';

interface Project {
  id: string;
  title: string;
  fullDescription: string;
  tags: string[];
  images: string[];
  embedUrl?: string;
  linkUrl?: string;
  modalType?: 'youtube' | 'gdrive' | 'customText';
  order: number;
}

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    fullDescription: '',
    tags: '',
    images: [] as string[],
    embedUrl: '',
    linkUrl: '',
    modalType: 'youtube' as 'youtube' | 'gdrive' | 'customText',
  });

  const titleId = useId();
  const descId = useId();
  const tagsId = useId();
  const linkUrlId = useId();
  const embedUrlId = useId();
  const modalTypeId = useId();

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/projects');
      const json = await res.json();
      if (json.data && Array.isArray(json.data)) {
        setProjects(json.data);
      } else {
        setProjects(projectsData as unknown as Project[]);
      }
    } catch (err) {
      console.error('Failed to fetch projects:', err);
      setProjects(projectsData as unknown as Project[]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const columns: Column<Project>[] = [
    {
      header: 'Project',
      accessor: (p) => (
        <div className="flex items-center gap-3">
          {p.images?.[0] ? (
            <img
              src={formatMediaUrl(p.images[0])}
              alt={p.title}
              className="w-12 h-8 rounded object-cover border border-[#141619]/15 dark:border-[#F3F2EE]/15 bg-[#ECE8DF] dark:bg-[#20242A] shrink-0"
            />
          ) : (
            <div className="w-12 h-8 rounded bg-[#ECE8DF] dark:bg-[#20242A] border border-[#141619]/15 dark:border-[#F3F2EE]/15 shrink-0" />
          )}
          <div className="min-w-0">
            <p className="font-semibold text-[#141619] dark:text-[#F3F2EE]">{p.title}</p>
            <p className="text-xs text-[#525A65] dark:text-[#9AA2AC] line-clamp-1 max-w-xs">
              {p.fullDescription}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: 'Media',
      accessor: (p) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#ECE8DF] dark:bg-[#20242A] text-[#373D45] dark:text-[#C7CCD1] font-mono text-xs tabular-nums">
          {p.images?.length || 1} img
        </span>
      ),
    },
    {
      header: 'Tags',
      accessor: (p) => (
        <div className="flex flex-wrap gap-1.5 max-w-xs">
          {(p.tags || []).slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded bg-[#F6F4EF] dark:bg-[#20242A] border border-[#141619]/12 dark:border-[#F3F2EE]/12 text-[#373D45] dark:text-[#C7CCD1] text-xs font-mono"
            >
              {tag}
            </span>
          ))}
        </div>
      ),
    },
    {
      header: 'Modal',
      accessor: (p) => (
        <span className="inline-flex px-2 py-0.5 rounded bg-[#ECE8DF] dark:bg-[#20242A] text-[#A3320F] dark:text-[#F4784E] text-xs font-mono uppercase">
          {p.modalType || (p.linkUrl ? 'link' : 'standard')}
        </span>
      ),
    },
  ];

  const handleOpenAddModal = () => {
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
    const initialImages = Array.isArray(project.images) && project.images.length > 0 ? project.images : [];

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
        setStatusMessage({
          type: 'success',
          text: `Project "${projectToDelete.title}" deleted from Cloudflare D1.`,
        });
        setProjectToDelete(null);
        fetchProjects();
      } else {
        setStatusMessage({ type: 'error', text: 'Failed to delete project.' });
      }
    } catch {
      setStatusMessage({ type: 'error', text: 'Network error while deleting project.' });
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

    const imagesList =
      formData.images.length > 0 ? formData.images : ['/images/mahakarya1.png'];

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
          text: editingProject
            ? `Project updated with ${imagesList.length} image(s).`
            : `New project created with ${imagesList.length} image(s).`,
        });
        setIsModalOpen(false);
        fetchProjects();
      } else {
        setStatusMessage({ type: 'error', text: json.error || 'Failed to save project.' });
      }
    } catch {
      setStatusMessage({ type: 'error', text: 'Network error saving project.' });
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
            Loading projects...
          </p>
        </div>
      ) : (
        <DataTable
          title="Projects Matrix"
          subtitle="Manage featured projects, case studies, tags, and galleries."
          data={projects}
          columns={columns}
          searchField="title"
          onAddNew={handleOpenAddModal}
          onEdit={handleEdit}
          onDelete={handleDeleteRequest}
        />
      )}

      <ModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProject ? `Edit: ${editingProject.title}` : 'Create New Project'}
        subtitle="Configure case study details and upload preview media to Cloudflare R2."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor={titleId}
              className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
            >
              Project Title
            </label>
            <input
              id={titleId}
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Mahakarya XR - Virtual Reality Simulator"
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
              rows={3}
              required
              value={formData.fullDescription}
              onChange={(e) => setFormData({ ...formData, fullDescription: e.target.value })}
              placeholder="Project overview, architecture, and impact..."
              className="w-full px-3.5 py-2.5 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={tagsId}
              className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
            >
              Tags (Comma separated)
            </label>
            <input
              id={tagsId}
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="Unity, C#, VR, Next.js"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm font-mono text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
            />
          </div>

          <MultiImageUploader
            label="Project Media Slides"
            images={formData.images}
            onChange={(newImages) => setFormData({ ...formData, images: newImages })}
            helperText="The first image is used as the primary project card thumbnail."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor={linkUrlId}
                className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
              >
                External Link URL
              </label>
              <input
                id={linkUrlId}
                type="text"
                value={formData.linkUrl}
                onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
                placeholder="https://github.com/..."
                className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-xs font-mono text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={embedUrlId}
                className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
              >
                Embed URL (YouTube / Drive)
              </label>
              <input
                id={embedUrlId}
                type="text"
                value={formData.embedUrl}
                onChange={(e) => setFormData({ ...formData, embedUrl: e.target.value })}
                placeholder="https://www.youtube.com/embed/..."
                className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-xs font-mono text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={modalTypeId}
              className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
            >
              Detail Modal Format
            </label>
            <select
              id={modalTypeId}
              value={formData.modalType}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  modalType: e.target.value as 'youtube' | 'gdrive' | 'customText',
                })
              }
              className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
            >
              <option value="youtube">YouTube Embed</option>
              <option value="gdrive">Google Drive Embed</option>
              <option value="customText">Rich Details View</option>
            </select>
          </div>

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
              {saving ? 'Saving...' : editingProject ? 'Update Project' : 'Publish Project'}
            </button>
          </div>
        </form>
      </ModalForm>

      <ConfirmDialog
        isOpen={!!projectToDelete}
        onClose={() => setProjectToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Project?"
        description="This permanently removes the project from Cloudflare D1 and cannot be undone."
        itemName={projectToDelete?.title}
        confirmLabel="Delete Project"
        cancelLabel="Cancel"
        variant="danger"
        isLoading={deleting}
      />
    </div>
  );
}
