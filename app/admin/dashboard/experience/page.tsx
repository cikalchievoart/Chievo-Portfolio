'use client';

import React, { useState, useEffect } from 'react';
import { experienceData } from '@/data/portfolioData';
import { ExperienceItem } from '@/types/portfolio';
import DataTable, { Column } from '@/components/admin/DataTable';
import ModalForm from '@/components/admin/ModalForm';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import { AlertTriangleIcon, CheckCircleIcon, RefreshIcon } from '@/components/ui/icons';

export default function AdminExperiencePage() {
  const [experiences, setExperiences] = useState<ExperienceItem[]>(experienceData);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ExperienceItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<ExperienceItem | null>(null);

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

  const fetchExperiences = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/experience');
      const json = await res.json();
      if (json.data && Array.isArray(json.data)) {
        setExperiences(json.data);
      }
    } catch (err) {
      console.error('Failed to fetch experiences:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperiences();
  }, []);

  const columns: Column<ExperienceItem>[] = [
    {
      header: 'Role & Institution',
      accessor: (exp) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white block text-xs">{exp.role}</span>
          <span className="text-[11px] text-cyan-600 dark:text-cyan-400 font-mono font-medium">{exp.company}</span>
        </div>
      ),
    },
    {
      header: 'Timeline Period',
      accessor: (exp) => (
        <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
          {exp.period}
        </span>
      ),
    },
    {
      header: 'Type & Location',
      accessor: (exp) => (
        <div>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/[0.06]">
            {exp.type}
          </span>
          <span className="text-[10px] font-mono text-slate-400 block mt-0.5">{exp.location}</span>
        </div>
      ),
    },
  ];

  const handleAddNew = () => {
    setEditingItem(null);
    setFormData({
      id: '',
      company: '',
      role: '',
      type: 'Full-time',
      period: 'Aug 2025 - Present',
      duration: 'Ongoing',
      location: 'Batam, Riau Islands, Indonesia',
      details: '',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (item: ExperienceItem) => {
    setEditingItem(item);
    setFormData({
      id: (item as any).id || item.company,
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
      const id = (itemToDelete as any).id || itemToDelete.company;
      const res = await fetch(`/api/experience?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setStatusMessage({ type: 'success', text: `Experience "${itemToDelete.role}" successfully deleted.` });
        setItemToDelete(null);
        fetchExperiences();
      } else {
        const json = await res.json();
        setStatusMessage({ type: 'error', text: json.error || 'Failed to delete experience' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Network error deleting experience' });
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
      id: editingItem ? (editingItem as any).id : undefined,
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
          text: editingItem ? 'Experience updated in Cloudflare D1!' : 'New experience created in Cloudflare D1!',
        });
        setIsModalOpen(false);
        fetchExperiences();
      } else {
        setStatusMessage({ type: 'error', text: json.error || 'Failed to save experience' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Network error saving experience' });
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
            Experience & Milestones Manager
          </h1>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
            Manage your career trajectory, company tenures, and key accomplishments.
          </p>
        </div>
        <button
          onClick={fetchExperiences}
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
        title="Career Milestones Timeline"
        subtitle="Chronological track of professional and educational milestones"
        data={experiences}
        columns={columns}
        onAddNew={handleAddNew}
        onEdit={handleEdit}
        onDelete={handleDeleteRequest}
        searchField="role"
      />

      {/* Add/Edit Modal Form */}
      <ModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Edit Milestone Entry' : 'Add Experience Entry'}
        subtitle={editingItem ? `Editing: ${editingItem.role}` : 'Persists to Cloudflare D1 with automatic landing page update'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Job Title / Role</label>
              <input
                type="text"
                required
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                placeholder="e.g. IT Programmer & Support"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Company / Institution</label>
              <input
                type="text"
                required
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                placeholder="e.g. PT SMOE Indonesia"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Engagement Type</label>
              <input
                type="text"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                placeholder="Full-time / Contract / Internship"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Tenure Period</label>
              <input
                type="text"
                required
                value={formData.period}
                onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                placeholder="Aug 2025 - Present"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Location</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Batam, Indonesia"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/50"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">
              Key Achievements (One per line)
            </label>
            <textarea
              rows={4}
              value={formData.details}
              onChange={(e) => setFormData({ ...formData, details: e.target.value })}
              placeholder="Engineered internal web portals for tracking fabrication drawings..."
              className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/50"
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
              className="px-5 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-white font-bold text-xs font-mono shadow-sm hover:shadow-[0_0_15px_rgba(99,102,241,0.25)] transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <RefreshIcon size={14} className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving to D1...</span>
                </>
              ) : (
                <span>{editingItem ? 'Update Milestone' : 'Save Milestone'}</span>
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
        title="Delete Milestone Entry?"
        description="Are you sure you want to delete this career milestone? The record will be permanently purged from the timeline."
        itemName={itemToDelete ? `${itemToDelete.role} at ${itemToDelete.company}` : undefined}
        confirmLabel="Delete Milestone"
        variant="danger"
        isLoading={deleting}
      />
    </div>
  );
}
