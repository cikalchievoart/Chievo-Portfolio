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
import type { Project, ProjectModalType } from '@domain/entities/Project';
import AppTable, { AppTableColumn } from '@presentation/shared/ui/AppTable';
import AppModal from '@presentation/shared/ui/AppModal';
import AppConfirmDialog from '@presentation/shared/ui/AppConfirmDialog';
import AppStatusBanner from '@presentation/shared/ui/AppStatusBanner';
import AdminMultiImageUploader from '@presentation/features/admin/components/AdminMultiImageUploader';
import { useCrudResource } from '@presentation/features/admin/hooks/useCrudResource';
import { useSectionCategories } from '@presentation/features/admin/hooks/useSectionCategories';
import { formatMediaUrl } from '@presentation/shared/lib/mediaUrlUtil';
import { normalizeEmbedUrl } from '@presentation/shared/lib/embedUrlUtil';

export default function AdminProjectsView() {
  const {
    items: projects,
    loading,
    saving,
    deleting,
    statusMessage,
    saveItem,
    deleteItem,
  } = useCrudResource<Project>('/api/projects');

  const { categoryNames } = useSectionCategories('projects');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    category: 'IT & Software',
    fullDescription: '',
    tags: '',
    images: [] as string[],
    embedUrl: '',
    linkUrl: '',
    modalType: 'youtube' as ProjectModalType,
    customText: '',
  });

  const titleId = useId();
  const categoryId = useId();
  const descId = useId();
  const tagsId = useId();
  const linkUrlId = useId();
  const embedUrlId = useId();
  const modalTypeId = useId();
  const customTextId = useId();

  const categoryOptions = useMemo(() => {
    const base = [...categoryNames];
    if (formData.category && !base.includes(formData.category)) {
      base.unshift(formData.category);
    }
    return base;
  }, [categoryNames, formData.category]);

  const columns: AppTableColumn<Project>[] = [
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
      header: 'Category',
      accessor: (p) => (
        <span className="inline-flex px-2 py-0.5 rounded bg-[#ECE8DF] dark:bg-[#20242A] text-[#A3320F] dark:text-[#F4784E] text-xs font-mono">
          {p.category || 'IT & Software'}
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
      header: 'Format',
      accessor: (p) => (
        <span className="inline-flex px-2 py-0.5 rounded bg-[#ECE8DF] dark:bg-[#20242A] text-[#373D45] dark:text-[#C7CCD1] text-xs font-mono uppercase">
          {p.modalType || 'youtube'}
        </span>
      ),
    },
  ];

  const handleOpenAddModal = () => {
    setEditingProject(null);
    setFormData({
      title: '',
      category: categoryNames[0] || 'IT & Software',
      fullDescription: '',
      tags: '',
      images: [],
      embedUrl: '',
      linkUrl: '',
      modalType: 'youtube',
      customText: '',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    const initialImages =
      Array.isArray(project.images) && project.images.length > 0 ? project.images : [];

    setFormData({
      title: project.title || '',
      category: project.category || categoryNames[0] || 'IT & Software',
      fullDescription: project.fullDescription || '',
      tags: Array.isArray(project.tags) ? project.tags.join(', ') : '',
      images: initialImages,
      embedUrl: project.embedUrl || '',
      linkUrl: project.linkUrl || '',
      modalType: project.modalType || 'youtube',
      customText: project.customText || '',
    });
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;
    const deleted = await deleteItem(
      `id=${encodeURIComponent(projectToDelete.id)}`,
      `Project "${projectToDelete.title}" deleted from Cloudflare D1.`
    );
    if (deleted) {
      setProjectToDelete(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const tagsArray = formData.tags
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const imagesList =
      formData.images.length > 0 ? formData.images : ['/images/mahakarya1.png'];

    const payload = {
      id: editingProject?.id,
      title: formData.title.trim(),
      category: formData.category,
      fullDescription: formData.fullDescription.trim(),
      tags: tagsArray,
      imageUrl: imagesList[0],
      images: imagesList,
      embedUrl: normalizeEmbedUrl(formData.embedUrl, formData.modalType),
      linkUrl: formData.linkUrl.trim(),
      modalType: formData.modalType,
      customText: formData.customText.trim(),
    };

    const ok = await saveItem(
      payload,
      !!editingProject,
      editingProject
        ? `Project updated with ${imagesList.length} image(s).`
        : `New project created with ${imagesList.length} image(s).`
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
            Loading projects...
          </p>
        </Paper>
      ) : (
        <AppTable
          title="Projects Matrix"
          subtitle="Manage featured projects, master categories, tags, and galleries."
          data={projects}
          columns={columns}
          searchField="title"
          filterCategories={categoryNames}
          categoryField="category"
          onAddNew={handleOpenAddModal}
          onEdit={handleEdit}
          onDelete={(project) => setProjectToDelete(project)}
        />
      )}

      <AppModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProject ? `Edit: ${editingProject.title}` : 'Create New Project'}
        subtitle="Configure case study details and upload preview media to Cloudflare R2."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            <TextInput
              id={titleId}
              label="Project Title"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.currentTarget.value })}
              placeholder="e.g. Mahakarya XR - Virtual Reality Simulator"
              styles={{ input: { minHeight: 44 } }}
              classNames={{
                label:
                  'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
                input:
                  'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE]',
              }}
            />

            <Select
              id={categoryId}
              label="Master Category"
              allowDeselect={false}
              value={formData.category}
              onChange={(val) =>
                setFormData({
                  ...formData,
                  category: val || categoryNames[0] || 'IT & Software',
                })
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
          </SimpleGrid>

          <Textarea
            id={descId}
            label="Description"
            rows={3}
            autosize
            minRows={3}
            required
            value={formData.fullDescription}
            onChange={(e) =>
              setFormData({ ...formData, fullDescription: e.currentTarget.value })
            }
            placeholder="Project overview, architecture, and impact..."
            classNames={{
              label:
                'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
              input:
                'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE]',
            }}
          />

          <TextInput
            id={tagsId}
            label="Tags (Comma separated)"
            value={formData.tags}
            onChange={(e) => setFormData({ ...formData, tags: e.currentTarget.value })}
            placeholder="Unity, C#, VR, Next.js"
            styles={{ input: { minHeight: 44 } }}
            classNames={{
              label:
                'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
              input:
                'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm font-mono text-[#141619] dark:text-[#F3F2EE]',
            }}
          />

          <AdminMultiImageUploader
            label="Project Media Slides"
            images={formData.images}
            onChange={(newImages) => setFormData({ ...formData, images: newImages })}
            helperText="The first image is used as the primary project card thumbnail."
          />

          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            <TextInput
              id={linkUrlId}
              label="External Link URL"
              value={formData.linkUrl}
              onChange={(e) => setFormData({ ...formData, linkUrl: e.currentTarget.value })}
              placeholder="https://github.com/..."
              styles={{ input: { minHeight: 44 } }}
              classNames={{
                label:
                  'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
                input:
                  'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-xs font-mono text-[#141619] dark:text-[#F3F2EE]',
              }}
            />

            <TextInput
              id={embedUrlId}
              label="Embed URL (YouTube / Drive)"
              value={formData.embedUrl}
              onChange={(e) => setFormData({ ...formData, embedUrl: e.currentTarget.value })}
              placeholder="https://www.youtube.com/embed/..."
              styles={{ input: { minHeight: 44 } }}
              classNames={{
                label:
                  'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
                input:
                  'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-xs font-mono text-[#141619] dark:text-[#F3F2EE]',
              }}
            />
          </SimpleGrid>

          <Select
            id={modalTypeId}
            label="Detail Modal Format"
            allowDeselect={false}
            value={formData.modalType}
            onChange={(val) =>
              setFormData({
                ...formData,
                modalType: (val || 'youtube') as ProjectModalType,
              })
            }
            data={[
              { value: 'youtube', label: 'YouTube Embed' },
              { value: 'gdrive', label: 'Google Drive Embed' },
              { value: 'customText', label: 'Rich Details View' },
            ]}
            styles={{ input: { minHeight: 44 } }}
            classNames={{
              label:
                'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
              input:
                'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE]',
            }}
          />

          {formData.modalType === 'customText' && (
            <Textarea
              id={customTextId}
              label="Custom Modal Highlight Text"
              autosize
              minRows={2}
              value={formData.customText}
              onChange={(e) => setFormData({ ...formData, customText: e.currentTarget.value })}
              placeholder="Summary shown when opening customText detail dialog..."
              classNames={{
                label:
                  'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
                input:
                  'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE]',
              }}
            />
          )}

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
              {saving ? 'Saving...' : editingProject ? 'Update Project' : 'Publish Project'}
            </Button>
          </Group>
        </form>
      </AppModal>

      <AppConfirmDialog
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
