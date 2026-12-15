'use client';

import React, { useState, useId } from 'react';
import type { Experience } from '@domain/entities/Experience';
import AppTable, { AppTableColumn } from '@presentation/shared/ui/AppTable';
import AppModal from '@presentation/shared/ui/AppModal';
import AppConfirmDialog from '@presentation/shared/ui/AppConfirmDialog';
import AppStatusBanner from '@presentation/shared/ui/AppStatusBanner';
import { useCrudResource } from '@presentation/features/admin/hooks/useCrudResource';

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
  const locationId = useId();
  const detailsId = useId();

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
      type: 'Full-time',
      period: '',
      duration: '',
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
      type: item.type || 'Full-time',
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
      company: formData.company,
      role: formData.role,
      type: formData.type,
      period: formData.period,
      duration: formData.duration,
      location: formData.location,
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
        <div className="h-64 flex items-center justify-center rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15">
          <p className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
            Loading work experience...
          </p>
        </div>
      ) : (
        <AppTable
          title="Work Experience"
          subtitle="Manage roles, companies, and career accomplishments."
          data={experiences}
          columns={columns}
          searchField="company"
          filterCategories={['Full-time', 'Contract', 'Internship', 'Freelance']}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor={roleId}
                className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
              >
                Job Role / Title
              </label>
              <input
                id={roleId}
                type="text"
                required
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                placeholder="e.g. IT Programmer & Web Developer"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={companyId}
                className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
              >
                Company / Studio
              </label>
              <input
                id={companyId}
                type="text"
                required
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                placeholder="e.g. Batam Tourism Polytechnic"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor={typeId}
                className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
              >
                Type
              </label>
              <select
                id={typeId}
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
              >
                <option value="Full-time">Full-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
                <option value="Freelance">Freelance</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={periodId}
                className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
              >
                Period
              </label>
              <input
                id={periodId}
                type="text"
                required
                value={formData.period}
                onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                placeholder="Jan 2024 - Present"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm font-mono text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={locationId}
                className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
              >
                Location
              </label>
              <input
                id={locationId}
                type="text"
                required
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Batam, Indonesia"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={detailsId}
              className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
            >
              Bullet Points (One per line)
            </label>
            <textarea
              id={detailsId}
              rows={5}
              required
              value={formData.details}
              onChange={(e) => setFormData({ ...formData, details: e.target.value })}
              placeholder="Built automated deployment pipelines..."
              className="w-full px-3.5 py-2.5 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] leading-relaxed focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
            />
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
              {saving ? 'Saving...' : editingItem ? 'Update Experience' : 'Add Experience'}
            </button>
          </div>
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
