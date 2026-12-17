'use client';

import React, { useState, useEffect, useId } from 'react';
import { Button, Loader, Paper, SimpleGrid, Textarea, TextInput } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import type { Profile } from '@domain/entities/Profile';
import AdminR2Uploader from '@presentation/features/admin/components/AdminR2Uploader';
import AppStatusBanner from '@presentation/shared/ui/AppStatusBanner';
import { AlertTriangleIcon, CheckCircleIcon } from '@presentation/shared/ui/AppIcons';
import { adminApiService } from '@presentation/features/admin/services/adminApiService';
import { formatMediaUrl } from '@presentation/shared/lib/mediaUrlUtil';

const EMPTY_PROFILE: Profile = {
  name: '',
  bio: '',
  avatarUrl: '/images/profil.jpg',
  headlineRoles: [],
  location: '',
  status: '',
};

export default function AdminProfileView() {
  const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    avatarUrl: '/images/profil.jpg',
    headlineRoles: '',
    bio: '',
    location: '',
    status: '',
  });

  const nameId = useId();
  const locationId = useId();
  const rolesId = useId();
  const bioId = useId();
  const statusId = useId();

  useEffect(() => {
    const loadProfile = async () => {
      const res = await adminApiService.get<Profile>('/api/profile');
      if (res.success && res.data) {
        setProfile(res.data);
        setFormData({
          name: res.data.name || '',
          avatarUrl: res.data.avatarUrl || '/images/profil.jpg',
          headlineRoles: (res.data.headlineRoles || []).join(', '),
          bio: res.data.bio || '',
          location: res.data.location || '',
          status: res.data.status || '',
        });
      } else if (res.error) {
        setStatusMessage({ type: 'error', text: res.error });
      }
      setLoading(false);
    };

    loadProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    const rolesArray = formData.headlineRoles
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);

    const payload: Profile = {
      name: formData.name,
      avatarUrl: formData.avatarUrl || '/images/profil.jpg',
      headlineRoles: rolesArray,
      bio: formData.bio,
      location: formData.location,
      status: formData.status,
    };

    const res = await adminApiService.save<Profile>('/api/profile', payload, true);
    if (res.success) {
      setProfile({ ...profile, ...payload });
      const msg = 'Profile updated in Cloudflare D1.';
      setStatusMessage({ type: 'success', text: msg });
      notifications.show({
        title: 'Profile Saved',
        message: msg,
        color: 'teal',
        icon: <CheckCircleIcon className="w-4 h-4" />,
      });
    } else {
      const errMsg = res.error || 'Failed to update profile.';
      setStatusMessage({ type: 'error', text: errMsg });
      notifications.show({
        title: 'Save Failed',
        message: errMsg,
        color: 'red',
        icon: <AlertTriangleIcon className="w-4 h-4" />,
      });
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="h-64 flex flex-col items-center justify-center gap-3">
        <Loader size="sm" color="terracotta" />
        <p className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
          Loading profile data...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141619] dark:text-[#F3F2EE]">
          Profile &amp; Bio
        </h1>
        <p className="text-sm text-[#525A65] dark:text-[#9AA2AC] mt-1">
          Edit hero biography, headline roles, availability badge, and portrait photo.
        </p>
      </div>

      {statusMessage && (
        <AppStatusBanner type={statusMessage.type} text={statusMessage.text} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <Paper
          component="form"
          onSubmit={handleSubmit}
          withBorder
          radius="md"
          className="lg:col-span-2 bg-[#FFFFFF] dark:bg-[#181B1F] border-[#141619]/15 dark:border-[#F3F2EE]/15 p-5 sm:p-6 space-y-5"
        >
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            <TextInput
              id={nameId}
              label="Full Name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.currentTarget.value })}
              styles={{ input: { minHeight: 44 } }}
              classNames={{
                label:
                  'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
                input:
                  'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE]',
              }}
            />

            <TextInput
              id={locationId}
              label="Location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.currentTarget.value })}
              styles={{ input: { minHeight: 44 } }}
              classNames={{
                label:
                  'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
                input:
                  'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE]',
              }}
            />
          </SimpleGrid>

          <TextInput
            id={rolesId}
            label="Headline Roles (Comma separated)"
            required
            value={formData.headlineRoles}
            onChange={(e) => setFormData({ ...formData, headlineRoles: e.currentTarget.value })}
            placeholder="GAME PROGRAMMER, IT PROGRAMMER, IT OFFICER"
            styles={{ input: { minHeight: 44 } }}
            classNames={{
              label:
                'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
              input:
                'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm font-mono text-[#141619] dark:text-[#F3F2EE] placeholder:text-[#525A65] dark:placeholder:text-[#9AA2AC]',
            }}
          />

          <Textarea
            id={bioId}
            label="Hero Biography"
            rows={4}
            autosize
            minRows={4}
            required
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.currentTarget.value })}
            classNames={{
              label:
                'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
              input:
                'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] leading-relaxed',
            }}
          />

          <TextInput
            id={statusId}
            label="Availability Status Badge"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.currentTarget.value })}
            placeholder="Open for Projects & Collaboration · Batam, ID"
            styles={{ input: { minHeight: 44 } }}
            classNames={{
              label:
                'text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1] mb-1.5',
              input:
                'bg-[#F6F4EF] dark:bg-[#111315] border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] placeholder:text-[#525A65] dark:placeholder:text-[#9AA2AC]',
            }}
          />

          <AdminR2Uploader
            label="Portrait Photo (R2)"
            value={formData.avatarUrl}
            onChange={(url) => setFormData({ ...formData, avatarUrl: url })}
            helperText="Upload a 1:1 square portrait image directly to Cloudflare R2."
          />

          <div className="pt-2">
            <Button
              type="submit"
              fullWidth
              loading={saving}
              styles={{ root: { minHeight: 44 } }}
              className="bg-[#B83B14] hover:bg-[#9D300F] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] text-[#FFFFFF] dark:text-[#111315] text-sm font-semibold"
            >
              {saving ? 'Saving to D1...' : 'Save Profile Changes'}
            </Button>
          </div>
        </Paper>

        <Paper
          component="aside"
          withBorder
          radius="md"
          className="bg-[#FFFFFF] dark:bg-[#181B1F] border-[#141619]/15 dark:border-[#F3F2EE]/15 p-6 space-y-5"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-[#525A65] dark:text-[#9AA2AC]">
            Live Preview
          </p>

          <div className="p-5 rounded-md bg-[#F6F4EF] dark:bg-[#20242A] border border-[#141619]/12 dark:border-[#F3F2EE]/12 text-center space-y-4">
            <div className="w-24 h-24 rounded-full mx-auto overflow-hidden border border-[#141619]/20 dark:border-[#F3F2EE]/20 bg-[#ECE8DF] dark:bg-[#181B1F]">
              <img
                src={formatMediaUrl(formData.avatarUrl || profile.avatarUrl)}
                alt={formData.name || 'Profile portrait'}
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <h2 className="font-bold text-base text-[#141619] dark:text-[#F3F2EE]">
                {formData.name}
              </h2>
              <p className="text-xs font-mono text-[#A3320F] dark:text-[#F4784E] mt-1">
                {formData.status}
              </p>
            </div>

            <p className="text-xs text-[#373D45] dark:text-[#C7CCD1] leading-relaxed">
              {formData.bio}
            </p>
          </div>
        </Paper>
      </div>
    </div>
  );
}
