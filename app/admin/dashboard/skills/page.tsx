'use client';

import React, { useState, useEffect } from 'react';
import { skillsData } from '@/data/portfolioData';
import { Skill } from '@/types/portfolio';
import DataTable, { Column } from '@/components/admin/DataTable';
import ModalForm from '@/components/admin/ModalForm';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import { AlertTriangleIcon, CheckCircleIcon, RefreshIcon } from '@/components/ui/icons';

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState<Skill[]>(skillsData);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [skillToDelete, setSkillToDelete] = useState<Skill | null>(null);

  const [formData, setFormData] = useState({
    id: '',
    name: '',
    category: 'Game Dev & XR',
    icon: 'fa-solid fa-code',
    proficiency: 85,
  });

  const fetchSkills = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/skills');
      const json = await res.json();
      if (json.data && Array.isArray(json.data)) {
        setSkills(json.data);
      }
    } catch (err) {
      console.error('Failed to fetch skills:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const columns: Column<Skill>[] = [
    {
      header: 'Skill & Category',
      accessor: (s) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] flex items-center justify-center text-cyan-600 dark:text-cyan-400 text-xs">
            <i className={s.icon || 'fa-solid fa-code'}></i>
          </div>
          <div>
            <span className="font-bold text-slate-900 dark:text-white block text-xs">{s.name}</span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
              {s.desc || (s as any).category || 'Technical Ability'}
            </span>
          </div>
        </div>
      ),
    },
    {
      header: 'Discipline Domain',
      accessor: (s) => (
        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/20">
          {(s as any).category || s.desc || 'General'}
        </span>
      ),
    },
  ];

  const handleAddNew = () => {
    setEditingSkill(null);
    setFormData({
      id: '',
      name: '',
      category: 'Game Dev & XR',
      icon: 'fa-solid fa-gamepad',
      proficiency: 85,
    });
    setIsModalOpen(true);
  };

  const handleEdit = (s: Skill) => {
    setEditingSkill(s);
    setFormData({
      id: (s as any).id || s.name,
      name: s.name,
      category: (s as any).category || s.desc || 'Game Dev & XR',
      icon: s.icon || 'fa-solid fa-code',
      proficiency: (s as any).proficiency || 85,
    });
    setIsModalOpen(true);
  };

  const handleDeleteRequest = (s: Skill) => {
    setSkillToDelete(s);
  };

  const handleConfirmDelete = async () => {
    if (!skillToDelete) return;
    setDeleting(true);

    try {
      const idParam = (skillToDelete as any).id
        ? `id=${encodeURIComponent((skillToDelete as any).id)}`
        : `name=${encodeURIComponent(skillToDelete.name)}`;
      
      const res = await fetch(`/api/skills?${idParam}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setStatusMessage({ type: 'success', text: `Skill "${skillToDelete.name}" successfully deleted.` });
        setSkillToDelete(null);
        fetchSkills();
      } else {
        const json = await res.json();
        setStatusMessage({ type: 'error', text: json.error || 'Failed to delete skill' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Network error deleting skill' });
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    const payload = {
      id: editingSkill ? (editingSkill as any).id : undefined,
      name: formData.name,
      category: formData.category,
      desc: formData.category,
      icon: formData.icon,
      proficiency: formData.proficiency,
    };

    try {
      const method = editingSkill ? 'PUT' : 'POST';
      const res = await fetch('/api/skills', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (res.ok) {
        setStatusMessage({
          type: 'success',
          text: editingSkill ? 'Skill updated in Cloudflare D1!' : 'New skill added to Cloudflare D1!',
        });
        setIsModalOpen(false);
        fetchSkills();
      } else {
        setStatusMessage({ type: 'error', text: json.error || 'Failed to save skill' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Network error saving skill' });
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
            Technical Skills Matrix
          </h1>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
            Manage your technology proficiencies, icon identifiers, and category groupings.
          </p>
        </div>
        <button
          onClick={fetchSkills}
          disabled={loading}
          className="p-2 rounded-xl bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 border border-slate-200 dark:border-white/[0.08] text-xs font-mono flex items-center gap-1.5 self-start sm:self-auto transition-all disabled:opacity-50"
        >
          <RefreshIcon size={14} className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-emerald-500' : ''}`} />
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
        title="Skills & Technologies"
        subtitle="Filterable ability tags and domain categorizations"
        data={skills}
        columns={columns}
        onAddNew={handleAddNew}
        onEdit={handleEdit}
        onDelete={handleDeleteRequest}
        searchField="name"
      />

      {/* Add/Edit Modal Form */}
      <ModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSkill ? 'Edit Skill Definition' : 'Add Technical Skill'}
        subtitle={editingSkill ? `Editing: ${editingSkill.name}` : 'Persists directly to Cloudflare D1'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Skill Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Unity 3D, Blender, C#, MikroTik"
              className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Domain Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/50"
            >
              <option value="Game Dev & XR">Game Dev & XR</option>
              <option value="IT & Systems">IT & Systems</option>
              <option value="Multimedia & Design">Multimedia & Design</option>
              <option value="Professional & Team">Professional & Team</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">
              FontAwesome Icon Class
            </label>
            <input
              type="text"
              required
              value={formData.icon}
              onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
              placeholder="fa-solid fa-gamepad, fa-solid fa-network-wired"
              className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/50"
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
              className="px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold text-xs font-mono shadow-sm hover:shadow-[0_0_15px_rgba(16,185,129,0.25)] transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <RefreshIcon size={14} className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving to D1...</span>
                </>
              ) : (
                <span>{editingSkill ? 'Update Skill' : 'Save Skill'}</span>
              )}
            </button>
          </div>
        </form>
      </ModalForm>

      {/* Cyber Validation / Deletion Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(skillToDelete)}
        onClose={() => setSkillToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Technical Skill?"
        description="Are you sure you want to remove this skill badge from the public ability matrix? The record will be permanently deleted from Cloudflare D1."
        itemName={skillToDelete?.name}
        confirmLabel="Delete Skill"
        variant="danger"
        isLoading={deleting}
      />
    </div>
  );
}
