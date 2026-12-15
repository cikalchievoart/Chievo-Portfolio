'use client';

import React, { useState, useEffect, useId } from 'react';
import DataTable, { Column } from '@/components/admin/DataTable';
import ModalForm from '@/components/admin/ModalForm';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import { experienceData } from '@/data/portfolioData';
import { AlertTriangleIcon, CheckCircleIcon } from '@/components/ui/icons';

interface ExperienceItem {
  id?: string;
  company: string;
  role: string;
  type: string;
  period: string;
  duration?: string;
  location: string;
  details: string[];
  order?: number;
}

export default function AdminExperiencePage() {
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ExperienceItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [itemToDelete, setItemToDelete] = useState<ExperienceItem | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  const fetchExperiences = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/experience');
      const json = await res.json();
      if (json.data && Array.isArray(json.data)) {
        setExperiences(json.data);
      } else {
        setExperiences(experienceData as ExperienceItem[]);
      }
    } catch (err) {
      console.error('Failed to fetch experience:', err);
      setExperiences(experienceData as ExperienceItem[]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperiences();
  }, []);

  const columns: Column<ExperienceItem>[] = [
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

  const handleEdit = (item: ExperienceItem) => {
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

  const handleDeleteRequest = (item: ExperienceItem) => {
    setItemToDelete(item);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setDeleting(true);

    try {
      const id = itemToDelete.id || itemToDelete.company;
      const res = await fetch(`/api/experience?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setStatusMessage({
          type: 'success',
          text: `Experience "${itemToDelete.role}" deleted.`,
        });
        setItemToDelete(null);
        fetchExperiences();
      } else {
        setStatusMessage({ type: 'error', text: 'Failed to delete experience.' });
      }
    } catch {
      setStatusMessage({ type: 'error', text: 'Network error deleting experience.' });
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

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
      location: formData.location,
      details: detailsArray,
    };

    try {
      const method = editingItem ? 'PUT' : 'POST';
      const res = await fetch('/api/experience', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (res.ok) {
        setStatusMessage({
          type: 'success',
          text: editingItem
            ? 'Experience updated in Cloudflare D1.'
            : 'New experience created in Cloudflare D1.',
        });
        setIsModalOpen(false);
        fetchExperiences();
      } else {
        setStatusMessage({ type: 'error', text: json.error || 'Failed to save experience.' });
      }
    } catch {
      setStatusMessage({ type: 'error', text: 'Network error saving experience.' });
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
            Loading work experience...
          </p>
        </div>
      ) : (
        <DataTable
          title="Work Experience"
          subtitle="Manage roles, companies, and career accomplishments."
          data={experiences}
          columns={columns}
          searchField="company"
          filterCategories={['Full-time', 'Contract', 'Internship', 'Freelance']}
          categoryField="type"
          onAddNew={handleOpenAddModal}
          onEdit={handleEdit}
          onDelete={handleDeleteRequest}
        />
      )}

      <ModalForm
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
      </ModalForm>

      <ConfirmDialog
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
