'use client';

import React, { useState, useEffect } from 'react';
import { profileData as initialProfile, ProfileData } from '@/data/portfolioData';
import R2Uploader from '@/components/admin/R2Uploader';
import { formatMediaUrl } from '@/lib/media';
import { CheckCircleIcon, AlertTriangleIcon, RefreshIcon } from '@/components/ui/icons';

export default function AdminProfilePage() {
  const [profile, setProfile] = useState<ProfileData>(initialProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: profile.name,
    avatarUrl: profile.avatarUrl,
    headlineRoles: profile.headlineRoles.join(', '),
    bio: profile.bio,
    location: profile.location,
    status: profile.status,
  });

  const fetchProfile = async () => {
    setLoading(true);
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

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);
    setErrorMessage(null);

    const rolesArray = formData.headlineRoles.split(',').map((r) => r.trim()).filter(Boolean);

    const updatedProfile: ProfileData = {
      ...profile,
      name: formData.name,
      avatarUrl: formData.avatarUrl || '/images/profil.png',
      headlineRoles: rolesArray,
      bio: formData.bio,
      location: formData.location,
      status: formData.status,
    };

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProfile),
      });

      if (res.ok) {
        setProfile(updatedProfile);
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 4000);
      } else {
        const json = await res.json();
        setErrorMessage(json.error || 'Failed to update profile');
      }
    } catch (err) {
      setErrorMessage('Network error updating profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Profile & About Customization</h1>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">
            Configure Hero biography, avatar photo, headline role rotation, and status badge.
          </p>
        </div>
        <button
          onClick={fetchProfile}
          className="p-2 rounded-xl bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 border border-slate-200 dark:border-white/[0.08] text-xs font-mono flex items-center gap-1.5"
        >
          <RefreshIcon className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-500' : ''}`} />
          <span>Refresh D1</span>
        </button>
      </div>

      {/* Split Screen: Form Editor (Left) + Live Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form Editor */}
        <div className="lg:col-span-7 p-1 rounded-2xl bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-[inset_0_1px_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
          <div className="bg-white dark:bg-[#0c1017] rounded-xl p-6 space-y-5 border border-slate-200/60 dark:border-transparent">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
              Core Profile Identity
            </h2>

            {savedSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-mono flex items-center gap-2 animate-fadeIn">
                <CheckCircleIcon className="w-4 h-4 shrink-0" />
                <span>Profile updated in Cloudflare D1 & synced to Hero section!</span>
              </div>
            )}

            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 text-xs font-mono flex items-center gap-2 animate-fadeIn">
                <AlertTriangleIcon className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Full Display Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/50"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Location / Base</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">
                  Headline Roles (Comma separated)
                </label>
                <input
                  type="text"
                  required
                  value={formData.headlineRoles}
                  onChange={(e) => setFormData({ ...formData, headlineRoles: e.target.value })}
                  placeholder="GAME PROGRAMMER, IT PROGRAMMER, IT OFFICER"
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Hero Biography</label>
                <textarea
                  rows={4}
                  required
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Availability Status Badge</label>
                <input
                  type="text"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  placeholder="Available for Work · Batam, ID"
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              {/* R2 Avatar Photo Uploader */}
              <div className="space-y-1.5">
                <label className="block text-xs font-mono text-slate-700 dark:text-slate-300 font-semibold">Avatar Portrait</label>
                <R2Uploader
                  value={formData.avatarUrl}
                  onChange={(url) => setFormData({ ...formData, avatarUrl: url })}
                  helperText="Upload 1:1 square portrait image directly to Cloudflare R2"
                />
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold text-xs font-mono shadow-sm hover:shadow-[0_0_20px_rgba(0,240,255,0.25)] transition-all disabled:opacity-50"
                >
                  {saving ? 'Saving to D1...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Live Hero Card Preview */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-1 rounded-2xl bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08]">
            <div className="bg-white dark:bg-[#0c1017] rounded-xl p-5 border border-slate-200/60 dark:border-transparent">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-3">Live Card Preview</span>
              <div className="w-full aspect-square rounded-xl overflow-hidden bg-slate-100 dark:bg-black/60 mb-4 border border-slate-200 dark:border-white/10">
                <img
                  src={formatMediaUrl(formData.avatarUrl || profile.avatarUrl)}
                  alt={formData.name}
                  className="w-full h-full object-cover grayscale contrast-110"
                />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">{formData.name}</h3>
              <p className="text-xs text-cyan-600 dark:text-cyan-400 font-mono mt-0.5">{formData.status}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed border-l-2 border-cyan-500 pl-2">
                {formData.bio}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
