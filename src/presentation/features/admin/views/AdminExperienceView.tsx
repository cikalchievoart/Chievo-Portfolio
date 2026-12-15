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
import type { Experience } from '@domain/entities/Experience';
import AppTable, { AppTableColumn } from '@presentation/shared/ui/AppTable';
import AppModal from '@presentation/shared/ui/AppModal';
import AppConfirmDialog from '@presentation/shared/ui/AppConfirmDialog';
import AppStatusBanner from '@presentation/shared/ui/AppStatusBanner';
import { useCrudResource } from '@presentation/features/admin/hooks/useCrudResource';
import { useSectionCategories } from '@presentation/features/admin/hooks/useSectionCategories';

export default function AdminExperienceView() {
  const {
    items: experiences,
    loading,
    saving,
    deleting,
    statusMessage,
    saveItem,
    deleteItem,
  } = useCrudResource<Experience>('/api/experience');

  const { categoryNames } = useSectionCategories('experience');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Experience | null>(null);
  const [itemToDelete, setItemToDelete] = useState<Experience | null>(null);

  const [formData, setFormData] = useState({
    id: '',
    company: '',
    role: '',
    type: 'Full-time',
    period: '',
    duration: '',
    location: '',
    details: '',
  });

  const roleId = useId();
  const companyId = useId();
  const typeId = useId();
  const periodId = useId();
  const durationId = useId();
  const locationId = useId();
  const detailsId = useId();

  const categoryOptions = useMemo(() => {
    const base = [...categoryNames];
    if (formData.type && !base.includes(formData.type)) {
      base.unshift(formData.type);
    }
    return base;
  }, [categoryNames, formData.type]);

  const columns: AppTableColumn<Experience>[] = [
    {
      header: 'Role & Company',
      accessor: (exp) => (
        <div>
          <p className="font-semibold text-[#141619] dark:text-[#F3F2EE]">{exp.role}</p>
          <p className="text-xs font-mono text-[#A3320F] dark:text-[#F4784E] mt-0.5">
            {exp.company}
          </p>
        </div>
      ),
    },
    {
      header: 'Type',
      accessor: (exp) => (
        <span className="px-2 py-0.5 rounded bg-[#ECE8DF] dark:bg-[#20242A] text-[#373D45] dark:text-[#C7CCD1] text-xs font-mono">
          {exp.type}
        </span>
      ),
    },
    {
      header: 'Period',
      accessor: (exp) => (
        <div className="text-xs font-mono text-[#373D45] dark:text-[#C7CCD1]">
          <p>{exp.period}</p>
          <p className="text-[#525A65] dark:text-[#9AA2AC]">{exp.location}</p>
        </div>
      ),
    },
  ];

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      id: '',
      company: '',
      role: '',
      type: categoryNames[0] || 'Full-time',
      period: '',
      duration: '1 yr',
      location: 'Batam, Indonesia',
      details: '',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (item: Experience) => {
    setEditingItem(item);
    setFormData({
      id: item.id || item.company,
      company: item.company || '',
      role: item.role || '',
      type: item.type || categoryNames[0] || 'Full-time',
      period: item.period || '',
      duration: item.duration || '',
      location: item.location || '',
      details: Array.isArray(item.details) ? item.details.join('\n') : '',
    });
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    const id = itemToDelete.id || itemToDelete.company;
    const deleted = await deleteItem(
      `id=${encodeURIComponent(id)}`,
      `Experience "${itemToDelete.role}" deleted.`
    );
    if (deleted) {
      setItemToDelete(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const detailsArray = formData.details
      .split('\n')
      .map((d) => d.trim())
      .filter(Boolean);

    const payload = {
      id: editingItem?.id,
      company: formData.company.trim(),
      role: formData.role.trim(),
      type: formData.type,
      period: formData.period.trim(),
      duration: formData.duration.trim() || '1 yr',
      location: formData.location.trim(),
      details: detailsArray,
    };

    const ok = await saveItem(
      payload,
      !!editingItem,
      editingItem
        ? 'Experience updated in Cloudflare D1.'
        : 'New experience created in Cloudflare D1.'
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
            Loading work experience...
          </p>
        </Paper>
      ) : (
        <AppTable
          title="Work Experience"
          subtitle="Manage roles, companies, and career accomplishments."
          data={experiences}
          columns={columns}
          searchField="company"
          filterCategories={categoryNames}
          categoryField="type"
          onAddNew={handleOpenAddModal}
          onEdit={handleEdit}
          onDelete={(item) => setItemToDelete(item)}
        />
      )}

      <AppModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? `Edit: ${editingItem.role}` : 'Add Work Experience'}
        subtitle="Update career history stored in Cloudflare D1."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            <TextInput
              id={roleId}
              label="Job Role / Title"
              required
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.currentTarget.value })}
              placeholder="e.g. IT Programmer & Web Developer"
              styles={{ input: { minHeight: 44 } }}
              classNames={{
                label:
                  'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
                input:
                  'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE]',
              }}
            />

            <TextInput
              id={companyId}
              label="Company / Studio"
              required
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.currentTarget.value })}
              placeholder="e.g. Batam Tourism Polytechnic"
              styles={{ input: { minHeight: 44 } }}
              classNames={{
                label:
                  'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
                input:
                  'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE]',
              }}
            />
          </SimpleGrid>

          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            <Select
              id={typeId}
              label="Master Category / Type"
              allowDeselect={false}
              value={formData.type}
              onChange={(val) =>
                setFormData({ ...formData, type: val || categoryNames[0] || 'Full-time' })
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

            <TextInput
              id={periodId}
              label="Period"
              required
              value={formData.period}
              onChange={(e) => setFormData({ ...formData, period: e.currentTarget.value })}
              placeholder="Jan 2024 - Present"
              styles={{ input: { minHeight: 44 } }}
              classNames={{
                label:
                  'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
                input:
                  'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm font-mono text-[#141619] dark:text-[#F3F2EE]',
              }}
            />

            <TextInput
              id={durationId}
              label="Duration"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.currentTarget.value })}
              placeholder="1 yr 2 mos"
              styles={{ input: { minHeight: 44 } }}
              classNames={{
                label:
                  'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
                input:
                  'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm font-mono text-[#141619] dark:text-[#F3F2EE]',
              }}
            />

            <TextInput
              id={locationId}
              label="Location"
              required
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.currentTarget.value })}
              placeholder="Batam, Indonesia"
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
            id={detailsId}
            label="Bullet Points (One per line)"
            rows={5}
            autosize
            minRows={5}
            required
            value={formData.details}
            onChange={(e) => setFormData({ ...formData, details: e.currentTarget.value })}
            placeholder="Built automated deployment pipelines..."
            classNames={{
              label:
                'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
              input:
                'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] leading-relaxed',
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
              {saving ? 'Saving...' : editingItem ? 'Update Experience' : 'Add Experience'}
            </Button>
          </Group>
        </form>
      </AppModal>

      <AppConfirmDialog
        isOpen={!!itemToDelete}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Work Experience?"
        description="This permanently removes the experience record from Cloudflare D1 and cannot be undone."
        itemName={itemToDelete ? `${itemToDelete.role} at ${itemToDelete.company}` : undefined}
        confirmLabel="Delete Experience"
        cancelLabel="Cancel"
        variant="danger"
        isLoading={deleting}
      />
    </div>
  );
}
