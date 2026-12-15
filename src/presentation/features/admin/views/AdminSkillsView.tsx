'use client';

import React, { useState, useId } from 'react';
import type { Skill } from '@domain/entities/Skill';
import AppTable, { AppTableColumn } from '@presentation/shared/ui/AppTable';
import AppModal from '@presentation/shared/ui/AppModal';
import AppConfirmDialog from '@presentation/shared/ui/AppConfirmDialog';
import AppStatusBanner from '@presentation/shared/ui/AppStatusBanner';
import { useCrudResource } from '@presentation/features/admin/hooks/useCrudResource';

export default function AdminSkillsView() {
  const {
    items: skills,
    loading,
    saving,
    deleting,
    statusMessage,
    saveItem,
    deleteItem,
  } = useCrudResource<Skill>('/api/skills');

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

  const nameId = useId();
  const categoryId = useId();
  const iconId = useId();

  const columns: AppTableColumn<Skill>[] = [
    {
      header: 'Skill',
      accessor: (s) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-[#ECE8DF] dark:bg-[#20242A] border border-[#141619]/12 dark:border-[#F3F2EE]/12 flex items-center justify-center text-[#A3320F] dark:text-[#F4784E] shrink-0">
            <i className={`${s.icon || 'fa-solid fa-code'} text-sm`} aria-hidden="true"></i>
          </div>
          <span className="font-semibold text-[#141619] dark:text-[#F3F2EE]">{s.name}</span>
        </div>
      ),
    },
    {
      header: 'Domain Category',
      accessor: (s) => (
        <span className="px-2 py-0.5 rounded bg-[#ECE8DF] dark:bg-[#20242A] text-[#373D45] dark:text-[#C7CCD1] text-xs font-mono">
          {s.category || s.desc || 'Technical'}
        </span>
      ),
    },
    {
      header: 'Icon Class',
      accessor: (s) => (
        <span className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">{s.icon}</span>
      ),
    },
  ];

  const handleOpenAddModal = () => {
    setEditingSkill(null);
    setFormData({
      id: '',
      name: '',
      category: 'Game Dev & XR',
      icon: 'fa-solid fa-code',
      proficiency: 85,
    });
    setIsModalOpen(true);
  };

  const handleEdit = (s: Skill) => {
    setEditingSkill(s);
    setFormData({
      id: s.id || s.name,
      name: s.name,
      category: s.category || s.desc || 'Game Dev & XR',
      icon: s.icon || 'fa-solid fa-code',
      proficiency: s.proficiency || 85,
    });
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!skillToDelete) return;
    const idParam = skillToDelete.id
      ? `id=${encodeURIComponent(skillToDelete.id)}`
      : `name=${encodeURIComponent(skillToDelete.name)}`;

    const deleted = await deleteItem(idParam, `Skill "${skillToDelete.name}" deleted.`);
    if (deleted) {
      setSkillToDelete(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      id: editingSkill?.id,
      name: formData.name,
      category: formData.category,
      desc: formData.category,
      icon: formData.icon,
      proficiency: formData.proficiency,
    };

    const ok = await saveItem(
      payload,
      !!editingSkill,
      editingSkill
        ? 'Skill updated in Cloudflare D1.'
        : 'New skill added to Cloudflare D1.'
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
            Loading skills...
          </p>
        </div>
      ) : (
        <AppTable
          title="Skills Matrix"
          subtitle="Manage technical skills, domains, and icon identifiers."
          data={skills}
          columns={columns}
          searchField="name"
          filterCategories={[
            'Game Dev & XR',
            'IT & Systems',
            'Multimedia & Design',
            'Professional & Team',
          ]}
          categoryField="category"
          onAddNew={handleOpenAddModal}
          onEdit={handleEdit}
          onDelete={(s) => setSkillToDelete(s)}
        />
      )}

      <AppModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSkill ? `Edit: ${editingSkill.name}` : 'Add New Skill'}
        subtitle="Update skill proficiency and icon metadata in Cloudflare D1."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor={nameId}
              className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
            >
              Skill Name
            </label>
            <input
              id={nameId}
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Unity 3D, React.js, Network Infrastructure"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={categoryId}
              className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
            >
              Domain Category
            </label>
            <select
              id={categoryId}
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
            >
              <option value="Game Dev & XR">Game Dev &amp; XR</option>
              <option value="IT & Systems">IT &amp; Systems</option>
              <option value="Multimedia & Design">Multimedia &amp; Design</option>
              <option value="Professional & Team">Professional &amp; Team</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={iconId}
              className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
            >
              FontAwesome Icon Class
            </label>
            <input
              id={iconId}
              type="text"
              required
              value={formData.icon}
              onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
              placeholder="fa-solid fa-code or fa-brands fa-unity"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-xs font-mono text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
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
              {saving ? 'Saving...' : editingSkill ? 'Update Skill' : 'Add Skill'}
            </button>
          </div>
        </form>
      </AppModal>

      <AppConfirmDialog
        isOpen={!!skillToDelete}
        onClose={() => setSkillToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Skill?"
        description="This permanently removes the skill record from Cloudflare D1 and cannot be undone."
        itemName={skillToDelete?.name}
        confirmLabel="Delete Skill"
        cancelLabel="Cancel"
        variant="danger"
        isLoading={deleting}
      />
    </div>
  );
}
