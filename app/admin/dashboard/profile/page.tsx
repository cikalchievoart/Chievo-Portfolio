'use client';

import React, { useState, useEffect, useId } from 'react';
import { profileData as initialProfile, ProfileData } from '@/data/portfolioData';
import R2Uploader from '@/components/admin/R2Uploader';
import { formatMediaUrl } from '@/lib/media';
import { AlertTriangleIcon, CheckCircleIcon } from '@/components/ui/icons';

export default function AdminProfilePage() {
  const [profile, setProfile] = useState<ProfileData>(initialProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [formData, setFormData] = useState({
    name: initialProfile.name,
    avatarUrl: initialProfile.avatarUrl,
    headlineRoles: initialProfile.headlineRoles.join(', '),
    bio: initialProfile.bio,
    location: initialProfile.location,
    status: initialProfile.status,
  });

  const nameId = useId();
  const locationId = useId();
  const rolesId = useId();
  const bioId = useId();
  const statusId = useId();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/profile');
        const json = await res.json();
        if (json.data) {
          setProfile(json.data);
          setFormData({
            name: json.data.name || initialProfile.name,
            avatarUrl: json.data.avatarUrl || initialProfile.avatarUrl,
            headlineRoles: (json.data.headlineRoles || initialProfile.headlineRoles).join(', '),
            bio: json.data.bio || initialProfile.bio,
            location: json.data.location || initialProfile.location,
            status: json.data.status || initialProfile.status,
          });
        }
      } catch (err) {
        console.error('Failed to fetch profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    const rolesArray = formData.headlineRoles
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);

    const payload = {
      name: formData.name,
      avatarUrl: formData.avatarUrl || '/images/profil.jpg',
      headlineRoles: rolesArray,
      bio: formData.bio,
      location: formData.location,
      status: formData.status,
    };

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (res.ok) {
        setProfile({ ...profile, ...payload });
        setStatusMessage({ type: 'success', text: 'Profile updated in Cloudflare D1.' });
      } else {
        setStatusMessage({ type: 'error', text: json.error || 'Failed to update profile.' });
      }
    } catch {
      setStatusMessage({ type: 'error', text: 'Network error updating profile.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-5 sm:p-6 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor={nameId}
                className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
              >
                Full Name
              </label>
              <input
                id={nameId}
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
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
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={rolesId}
              className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
            >
              Headline Roles (Comma separated)
            </label>
            <input
              id={rolesId}
              type="text"
              required
              value={formData.headlineRoles}
              onChange={(e) => setFormData({ ...formData, headlineRoles: e.target.value })}
              placeholder="GAME PROGRAMMER, IT PROGRAMMER, IT OFFICER"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm font-mono text-[#141619] dark:text-[#F3F2EE] placeholder-[#525A65] dark:placeholder-[#9AA2AC] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={bioId}
              className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
            >
              Hero Biography
            </label>
            <textarea
              id={bioId}
              rows={4}
              required
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] leading-relaxed focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={statusId}
              className="block text-xs font-semibold uppercase tracking-wider text-[#373D45] dark:text-[#C7CCD1]"
            >
              Availability Status Badge
            </label>
            <input
              id={statusId}
              type="text"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              placeholder="Available for Work · Batam, ID"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-md bg-[#F6F4EF] dark:bg-[#111315] border border-[#141619]/20 dark:border-[#F3F2EE]/20 text-sm text-[#141619] dark:text-[#F3F2EE] placeholder-[#525A65] dark:placeholder-[#9AA2AC] focus:border-[#B83B14] dark:focus:border-[#E85D2F] transition-colors"
            />
          </div>

          <R2Uploader
            label="Portrait Photo (R2)"
            value={formData.avatarUrl}
            onChange={(url) => setFormData({ ...formData, avatarUrl: url })}
            helperText="Upload a 1:1 square portrait image directly to Cloudflare R2."
          />

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full min-h-[44px] px-4 rounded-md bg-[#B83B14] hover:bg-[#9D300F] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] text-[#FFFFFF] dark:text-[#111315] text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving to D1...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>

        <aside className="rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-6 space-y-5">
          <p className="text-xs font-mono uppercase tracking-wider text-[#525A65] dark:text-[#9AA2AC]">
            Live Preview
          </p>

          <div className="p-5 rounded-md bg-[#F6F4EF] dark:bg-[#20242A] border border-[#141619]/12 dark:border-[#F3F2EE]/12 text-center space-y-4">
            <div className="w-24 h-24 rounded-full mx-auto overflow-hidden border border-[#141619]/20 dark:border-[#F3F2EE]/20 bg-[#ECE8DF] dark:bg-[#181B1F]">
              <img
                src={formatMediaUrl(formData.avatarUrl || profile.avatarUrl)}
                alt={formData.name}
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
        </aside>
      </div>
    </div>
  );
}
