'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { projectsData, galleryData, skillsData, experienceData, profileData } from '@/data/portfolioData';
import { formatMediaUrl } from '@/lib/media';
import AnalyticsChart from '@/components/admin/AnalyticsChart';
import {
  DatabaseIcon,
  RefreshIcon,
  UserIcon,
  GlobeIcon,
  PlusIcon,
  BriefcaseIcon,
  PaletteIcon,
  ZapIcon,
  XIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
} from '@/components/ui/icons';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

export default function AdminDashboardOverviewPage() {
  const [isSeeding, setIsSeeding] = useState(false);
  const [showSeedDialog, setShowSeedDialog] = useState(false);
  const [seedResult, setSeedResult] = useState<string | null>(null);

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    setSeedResult(null);

    try {
      const res = await fetch('/api/db/seed', { method: 'POST' });
      const json = await res.json();

      if (res.ok) {
        setSeedResult(`✓ ${json.message || 'Database seeded successfully!'}`);
      } else {
        setSeedResult(`⚠️ ${json.error || 'Seeding failed'}`);
      }
    } catch (err) {
      setSeedResult(`⚠️ ${err instanceof Error ? err.message : 'Network error'}`);
    } finally {
      setIsSeeding(false);
      setShowSeedDialog(false);
    }
  };

  const metrics = [
    {
      title: 'Projects in D1',
      count: projectsData.length,
      unit: 'Items',
      category: 'Projects',
      href: '/admin/dashboard/projects',
      subtext: `${projectsData.length} Portfolio Showcases`,
      color: 'from-cyan-500/20 to-blue-500/10 border-cyan-200 dark:border-cyan-500/30 text-cyan-700 dark:text-cyan-400',
    },
    {
      title: 'Work Experiences',
      count: experienceData.length,
      unit: 'Entries',
      category: 'Timeline',
      href: '/admin/dashboard/experience',
      subtext: 'Latest: PT SMOE Indonesia',
      color: 'from-indigo-500/20 to-purple-500/10 border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-400',
    },
    {
      title: 'Exhibition Gallery',
      count: galleryData.length,
      unit: 'Assets',
      category: 'Media R2',
      href: '/admin/dashboard/gallery',
      subtext: '16:9 & Custom Dimensions',
      color: 'from-purple-500/20 to-pink-500/10 border-purple-200 dark:border-purple-500/30 text-purple-700 dark:text-purple-400',
    },
    {
      title: 'Skills Matrix',
      count: skillsData.length,
      unit: 'Badges',
      category: 'Proficiency',
      href: '/admin/dashboard/skills',
      subtext: '4 Technical Categories',
      color: 'from-emerald-500/20 to-teal-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Overview Top Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/[0.08]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Studio Operations Center
          </h1>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">
            Cikal Chievo Arment Portfolio Management.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowSeedDialog(true)}
            disabled={isSeeding}
            className="px-3.5 py-2 rounded-xl bg-cyan-50 dark:bg-cyan-500/10 hover:bg-cyan-100 dark:hover:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/30 text-xs font-mono transition-all flex items-center gap-2 disabled:opacity-50 shadow-xs"
          >
            {isSeeding ? <RefreshIcon className="w-3.5 h-3.5 animate-spin" /> : <DatabaseIcon className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />}
            <span>{isSeeding ? 'Syncing D1...' : 'Auto-Sync Database'}</span>
          </button>

          <Link
            href="/admin/dashboard/profile"
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-white/[0.03] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/[0.08] text-xs font-mono transition-all flex items-center gap-2 shadow-xs"
          >
            <UserIcon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span>Edit Profile</span>
          </Link>
          <Link
            href="/"
            target="_blank"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 dark:from-cyan-400 dark:to-cyan-500 hover:from-cyan-400 hover:to-cyan-500 text-white dark:text-black font-bold text-xs font-mono shadow-sm hover:shadow-[0_0_20px_rgba(0,240,255,0.2)] transition-all flex items-center gap-1.5"
          >
            <span>Live Site</span>
            <ArrowUpRightIcon className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {seedResult && (
        <div className="p-3.5 rounded-2xl bg-cyan-50 dark:bg-white/[0.03] border border-cyan-200 dark:border-cyan-500/30 text-xs font-mono text-cyan-800 dark:text-cyan-300 flex items-center justify-between animate-fadeIn">
          <span>{seedResult}</span>
          <button onClick={() => setSeedResult(null)} className="text-slate-400 hover:text-slate-900 dark:hover:text-white">
            <XIcon className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 4 Telemetry Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, idx) => (
          <div
            key={idx}
            className="p-1 rounded-2xl bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-[inset_0_1px_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)] hover:border-cyan-400 dark:hover:border-cyan-500/30 transition-all group"
          >
            <div className="bg-white dark:bg-[#0c1017] rounded-xl p-5 space-y-4 flex flex-col justify-between h-full border border-slate-200/60 dark:border-transparent">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400 font-semibold">
                  {m.category}
                </span>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border bg-slate-50 dark:bg-white/[0.02] ${m.color}`}>
                  Live
                </span>
              </div>

              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono tracking-tight group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors">
                    {m.count}
                  </span>
                  <span className="text-xs font-mono text-slate-400 dark:text-slate-500">{m.unit}</span>
                </div>
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-1">{m.title}</p>
                <p className="text-[11px] font-mono text-slate-400 dark:text-slate-500 mt-0.5">{m.subtext}</p>
              </div>

              <Link
                href={m.href}
                className="pt-3 border-t border-slate-200 dark:border-white/[0.06] text-xs font-mono text-slate-500 dark:text-slate-400 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 flex items-center justify-between transition-colors"
              >
                <span>Manage entries</span>
                <ArrowRightIcon className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Real-time Visitor Traffic & Analytics Area Chart */}
      <AnalyticsChart />

      {/* Bento Grid: Infrastructure Matrix + Quick Management Hub */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8-Columns: Infrastructure Health & Architecture Matrix */}
        <div className="lg:col-span-8 p-1 rounded-2xl bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-[inset_0_1px_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
          <div className="bg-white dark:bg-[#0c1017] rounded-xl p-6 space-y-5 border border-slate-200/60 dark:border-transparent">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.06] pb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-mono uppercase tracking-wider">
                  Edge Cloud Infrastructure Matrix
                </h3>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                  Topology state across D1 database, R2 bucket storage & ISR runtime
                </p>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
                100% Operational
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Cloudflare D1 */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 font-semibold">Cloudflare D1</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse"></span>
                </div>
                <p className="text-lg font-bold font-mono text-slate-900 dark:text-white">Serverless SQLite</p>
                <p className="text-[10px] font-mono text-slate-500">
                  drizzle-orm/sqlite-core schema sync
                </p>
              </div>

              {/* Cloudflare R2 */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 font-semibold">Cloudflare R2</span>
                  <span className="w-2 h-2 rounded-full bg-cyan-500 dark:bg-cyan-400"></span>
                </div>
                <p className="text-lg font-bold font-mono text-slate-900 dark:text-white">Media Object Store</p>
                <p className="text-[10px] font-mono text-slate-500">
                  $0.00 Egress Bandwidth Fees
                </p>
              </div>

              {/* ISR Caching */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.06] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 font-semibold">Next.js 15 ISR</span>
                  <span className="w-2 h-2 rounded-full bg-purple-500 dark:bg-purple-400"></span>
                </div>
                <p className="text-lg font-bold font-mono text-slate-900 dark:text-white">revalidateTag</p>
                <p className="text-[10px] font-mono text-slate-500">
                  Sub-second dynamic cache invalidation
                </p>
              </div>
            </div>

            {/* Public Identity Summary Box */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={formatMediaUrl(profileData.avatarUrl)}
                  alt={profileData.name}
                  className="w-10 h-10 rounded-lg object-cover border border-slate-200 dark:border-white/10"
                />
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">{profileData.name}</h4>
                  <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{profileData.status}</p>
                </div>
              </div>

              <Link
                href="/admin/dashboard/profile"
                className="px-3 py-1.5 rounded-lg bg-cyan-50 dark:bg-cyan-500/10 hover:bg-cyan-100 dark:hover:bg-cyan-500/20 text-cyan-700 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-500/20 text-xs font-mono transition-all flex items-center gap-1.5"
              >
                <span>Configure Hero & About</span>
                <ArrowRightIcon className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right 4-Columns: Quick Command Panel */}
        <div className="lg:col-span-4 p-1 rounded-2xl bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-[inset_0_1px_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
          <div className="bg-white dark:bg-[#0c1017] rounded-xl p-6 space-y-4 border border-slate-200/60 dark:border-transparent">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white font-mono uppercase tracking-wider pb-3 border-b border-slate-200 dark:border-white/[0.06]">
              Quick Actions
            </h3>

            <div className="space-y-2">
              <Link
                href="/admin/dashboard/projects"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] hover:bg-cyan-50 dark:hover:bg-cyan-500/10 border border-slate-200 dark:border-white/[0.06] hover:border-cyan-300 dark:hover:border-cyan-500/30 text-xs font-mono text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <PlusIcon className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <span>Add New Project</span>
                </div>
                <ArrowRightIcon className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <Link
                href="/admin/dashboard/experience"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] hover:bg-indigo-50 dark:hover:bg-indigo-500/10 border border-slate-200 dark:border-white/[0.06] hover:border-indigo-300 dark:hover:border-indigo-500/30 text-xs font-mono text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <BriefcaseIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Add Experience Entry</span>
                </div>
                <ArrowRightIcon className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <Link
                href="/admin/dashboard/gallery"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] hover:bg-purple-50 dark:hover:bg-purple-500/10 border border-slate-200 dark:border-white/[0.06] hover:border-purple-300 dark:hover:border-purple-500/30 text-xs font-mono text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <PaletteIcon className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span>Upload Gallery Artwork</span>
                </div>
                <ArrowRightIcon className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <Link
                href="/api-doc"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] hover:bg-amber-50 dark:hover:bg-amber-500/10 border border-slate-200 dark:border-white/[0.06] hover:border-amber-300 dark:hover:border-amber-500/30 text-xs font-mono text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <ZapIcon className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Inspect Swagger API</span>
                </div>
                <ArrowRightIcon className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-600 dark:group-hover:text-amber-400 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Cyber Database Sync Confirmation Modal */}
      <ConfirmDialog
        isOpen={showSeedDialog}
        onClose={() => setShowSeedDialog(false)}
        onConfirm={handleSeedDatabase}
        title="Sync Cloudflare D1 Database?"
        description="This will populate and sync Cloudflare D1 / SQLite with initial portfolio records, career timeline, and gallery collections. Existing live data will be preserved and synchronized."
        confirmLabel="Start Synchronization"
        variant="info"
        isLoading={isSeeding}
      />
    </div>
  );
}
