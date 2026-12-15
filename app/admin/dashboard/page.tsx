'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AnalyticsChart from '@/components/admin/AnalyticsChart';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import { projectsData, galleryData, skillsData, experienceData, profileData } from '@/data/portfolioData';
import {
  DatabaseIcon,
  GlobeIcon,
  BriefcaseIcon,
  PaletteIcon,
  ZapIcon,
  ArrowUpRightIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
} from '@/components/ui/icons';

export default function AdminDashboardOverview() {
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [isSeedModalOpen, setIsSeedModalOpen] = useState(false);

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setSeedResult(null);

    try {
      const res = await fetch('/api/db/seed', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setSeedResult({
          type: 'success',
          text: 'Database synchronized with default portfolio data.',
        });
      } else {
        setSeedResult({
          type: 'error',
          text: data.error || 'Failed to sync database.',
        });
      }
    } catch {
      setSeedResult({
        type: 'error',
        text: 'Network error communicating with database endpoint.',
      });
    } finally {
      setSeeding(false);
      setIsSeedModalOpen(false);
    }
  };

  const statCards = [
    {
      label: 'Projects',
      value: projectsData.length,
      href: '/admin/dashboard/projects',
      icon: GlobeIcon,
    },
    {
      label: 'Work Experience',
      value: experienceData.length,
      href: '/admin/dashboard/experience',
      icon: BriefcaseIcon,
    },
    {
      label: 'Gallery Items',
      value: galleryData.length,
      href: '/admin/dashboard/gallery',
      icon: PaletteIcon,
    },
    {
      label: 'Skills',
      value: skillsData.length,
      href: '/admin/dashboard/skills',
      icon: ZapIcon,
    },
  ];

  const quickActions = [
    {
      title: 'Manage Projects',
      description: 'Add, reorder, or edit portfolio work.',
      href: '/admin/dashboard/projects',
    },
    {
      title: 'Manage Gallery',
      description: 'Upload and organize R2 visual showcases.',
      href: '/admin/dashboard/gallery',
    },
    {
      title: 'Work Experience',
      description: 'Update roles, timelines, and highlights.',
      href: '/admin/dashboard/experience',
    },
    {
      title: 'Skills Matrix',
      description: 'Update tools, domains, and proficiency.',
      href: '/admin/dashboard/skills',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-[#A3320F] dark:text-[#F4784E]">
            Workspace Overview
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141619] dark:text-[#F3F2EE] mt-1">
            Portfolio Content &amp; Traffic
          </h1>
          <p className="text-sm text-[#525A65] dark:text-[#9AA2AC] mt-1">
            Review visitor analytics and jump directly into content sections.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsSeedModalOpen(true)}
          disabled={seeding}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-md bg-[#FFFFFF] dark:bg-[#181B1F] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A] border border-[#141619]/15 dark:border-[#F3F2EE]/15 text-xs font-semibold text-[#141619] dark:text-[#F3F2EE] transition-colors shrink-0 disabled:opacity-50"
        >
          <DatabaseIcon className="w-4 h-4 text-[#B83B14] dark:text-[#E85D2F]" />
          <span>{seeding ? 'Syncing...' : 'Sync Default Seed'}</span>
        </button>
      </div>

      {seedResult && (
        <div
          role={seedResult.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center gap-2.5 p-3.5 rounded-md border text-sm font-medium ${
            seedResult.type === 'success'
              ? 'border-[#0F6E47]/30 bg-[#E6F4ED] dark:bg-[#064E3B]/30 text-[#0F6E47] dark:text-[#34D399]'
              : 'border-[#B91C1C]/30 bg-[#FEE2E2]/70 dark:bg-[#7F1D1D]/30 text-[#991B1B] dark:text-[#FCA5A5]'
          }`}
        >
          {seedResult.type === 'success' ? (
            <CheckCircleIcon className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangleIcon className="w-4 h-4 shrink-0" />
          )}
          <span>{seedResult.text}</span>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 hover:border-[#B83B14] dark:hover:border-[#E85D2F] p-5 transition-colors flex flex-col justify-between gap-4 min-h-[116px]"
            >
              <div className="flex items-center justify-between text-[#525A65] dark:text-[#9AA2AC]">
                <span className="text-xs font-mono uppercase tracking-wider">{card.label}</span>
                <Icon className="w-4 h-4 text-[#A3320F] dark:text-[#F4784E]" />
              </div>
              <div className="flex items-end justify-between">
                <span className="text-3xl font-bold tabular-nums text-[#141619] dark:text-[#F3F2EE]">
                  {card.value}
                </span>
                <ArrowUpRightIcon className="w-4 h-4 text-[#525A65] dark:text-[#9AA2AC] group-hover:text-[#B83B14] dark:group-hover:text-[#E85D2F] transition-colors" />
              </div>
            </Link>
          );
        })}
      </div>

      <AnalyticsChart />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <img
                src={profileData.avatarUrl}
                alt={profileData.name}
                className="w-14 h-14 rounded-full object-cover border border-[#141619]/15 dark:border-[#F3F2EE]/15 shrink-0"
              />
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#141619] dark:text-[#F3F2EE] truncate">
                  {profileData.name}
                </h2>
                <p className="text-xs font-mono text-[#A3320F] dark:text-[#F4784E] truncate mt-0.5">
                  {profileData.status}
                </p>
              </div>
            </div>
            <p className="text-sm text-[#373D45] dark:text-[#C7CCD1] leading-relaxed line-clamp-3">
              {profileData.bio}
            </p>
          </div>

          <Link
            href="/admin/dashboard/profile"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-md bg-[#B83B14] hover:bg-[#9D300F] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] text-[#FFFFFF] dark:text-[#111315] text-xs font-semibold transition-colors"
          >
            <span>Edit Profile &amp; Bio</span>
            <ArrowUpRightIcon className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="lg:col-span-2 rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-6">
          <h2 className="text-sm font-mono uppercase tracking-wider text-[#525A65] dark:text-[#9AA2AC] mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="group p-4 rounded-md bg-[#F6F4EF] dark:bg-[#20242A] border border-[#141619]/12 dark:border-[#F3F2EE]/12 hover:border-[#B83B14] dark:hover:border-[#E85D2F] transition-colors flex items-start justify-between gap-3 min-h-[76px]"
              >
                <div>
                  <p className="text-sm font-semibold text-[#141619] dark:text-[#F3F2EE]">
                    {action.title}
                  </p>
                  <p className="text-xs text-[#525A65] dark:text-[#9AA2AC] mt-1">
                    {action.description}
                  </p>
                </div>
                <ArrowUpRightIcon className="w-4 h-4 text-[#525A65] dark:text-[#9AA2AC] group-hover:text-[#B83B14] dark:group-hover:text-[#E85D2F] shrink-0 mt-0.5" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isSeedModalOpen}
        onClose={() => setIsSeedModalOpen(false)}
        onConfirm={handleSeedDatabase}
        title="Sync Default Seed Data?"
        description="This writes the default static portfolio records from data/portfolioData.ts into Cloudflare D1. Existing records with matching keys may be overwritten."
        confirmLabel="Sync Database"
        cancelLabel="Cancel"
        variant="warning"
        isLoading={seeding}
      />
    </div>
  );
}
