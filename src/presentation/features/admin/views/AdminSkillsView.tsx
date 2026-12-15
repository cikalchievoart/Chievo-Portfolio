'use client';

import React, { useState, useId, useMemo } from 'react';
import { Button, Group, Loader, Paper, Select, TextInput } from '@mantine/core';
import type { Skill } from '@domain/entities/Skill';
import AppTable, { AppTableColumn } from '@presentation/shared/ui/AppTable';
import AppModal from '@presentation/shared/ui/AppModal';
import AppConfirmDialog from '@presentation/shared/ui/AppConfirmDialog';
import AppStatusBanner from '@presentation/shared/ui/AppStatusBanner';
import AppSkillIcon, { SKILL_ICON_PRESETS } from '@presentation/shared/ui/AppSkillIcon';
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
    icon: 'pi:code',
    proficiency: 85,
  });

  const nameId = useId();
  const categoryId = useId();
  const iconId = useId();

  const iconOptions = useMemo(() => {
    const exists = SKILL_ICON_PRESETS.some((item) => item.value === formData.icon);
    if (exists || !formData.icon) return SKILL_ICON_PRESETS;
    return [
      { value: formData.icon, label: `Current (${formData.icon})` },
      ...SKILL_ICON_PRESETS,
    ];
  }, [formData.icon]);

  const columns: AppTableColumn<Skill>[] = [
    {
      header: 'Skill',
      accessor: (s) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-[#ECE8DF] dark:bg-[#20242A] border border-[#141619]/12 dark:border-[#F3F2EE]/12 flex items-center justify-center text-[#A3320F] dark:text-[#F4784E] shrink-0">
            <AppSkillIcon icon={s.icon} size={18} />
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
      header: 'Icon Key',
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
      icon: 'pi:code',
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
      icon: s.icon || 'pi:code',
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
        <Paper
          withBorder
          radius="md"
          className="h-64 flex flex-col items-center justify-center gap-3 bg-[#FFFFFF] dark:bg-[#181B1F] border-[#141619]/15 dark:border-[#F3F2EE]/15"
        >
          <Loader size="sm" color="terracotta" />
          <p className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
            Loading skills...
          </p>
        </Paper>
      ) : (
        <AppTable
          title="Skills Matrix"
          subtitle="Manage technical skills, domains, and Phosphor icon identifiers."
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
        subtitle="Update skill metadata and Phosphor icon preset in Cloudflare D1."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <TextInput
            id={nameId}
            label="Skill Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.currentTarget.value })}
            placeholder="e.g. Unity 3D, React.js, Network Infrastructure"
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
            label="Domain Category"
            allowDeselect={false}
            value={formData.category}
            onChange={(val) => setFormData({ ...formData, category: val || 'Game Dev & XR' })}
            data={[
              'Game Dev & XR',
              'IT & Systems',
              'Multimedia & Design',
              'Professional & Team',
            ]}
            styles={{ input: { minHeight: 44 } }}
            classNames={{
              label:
                'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
              input:
                'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE]',
            }}
          />

          <Select
            id={iconId}
            label="Phosphor Icon (react-icons/pi)"
            searchable
            allowDeselect={false}
            value={formData.icon}
            onChange={(val) => setFormData({ ...formData, icon: val || 'pi:code' })}
            data={iconOptions}
            leftSection={
              <AppSkillIcon
                icon={formData.icon}
                size={18}
                className="text-[#A3320F] dark:text-[#F4784E]"
              />
            }
            styles={{ input: { minHeight: 44 } }}
            classNames={{
              label:
                'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
              input:
                'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm font-mono text-[#141619] dark:text-[#F3F2EE]',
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
              {saving ? 'Saving...' : editingSkill ? 'Update Skill' : 'Add Skill'}
            </Button>
          </Group>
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
