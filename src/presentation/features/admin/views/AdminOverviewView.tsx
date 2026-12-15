'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Button, Paper, SimpleGrid } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import type { Category } from '@domain/entities/Category';
import type { Project } from '@domain/entities/Project';
import type { Experience } from '@domain/entities/Experience';
import type { GalleryItem } from '@domain/entities/GalleryItem';
import type { Skill } from '@domain/entities/Skill';
import type { Profile } from '@domain/entities/Profile';
import AdminAnalyticsChart from '@presentation/features/admin/components/AdminAnalyticsChart';
import AppConfirmDialog from '@presentation/shared/ui/AppConfirmDialog';
import AppStatusBanner from '@presentation/shared/ui/AppStatusBanner';
import { adminApiService } from '@presentation/features/admin/services/adminApiService';
import { formatMediaUrl } from '@presentation/shared/lib/mediaUrlUtil';
import {
  DatabaseIcon,
  GlobeIcon,
  BriefcaseIcon,
  PaletteIcon,
  ZapIcon,
  TagIcon,
  ArrowUpRightIcon,
  CheckCircleIcon,
  AlertTriangleIcon,
} from '@presentation/shared/ui/AppIcons';

interface OverviewCounts {
  categories: number;
  projects: number;
  experience: number;
  gallery: number;
  skills: number;
}

export default function AdminOverviewView() {
  const [counts, setCounts] = useState<OverviewCounts>({
    categories: 0,
    projects: 0,
    experience: 0,
    gallery: 0,
    skills: 0,
  });
  const [profile, setProfile] = useState<Profile>({
    name: 'Cikal Chievo Arment',
    bio: 'Loading profile summary...',
    avatarUrl: '/images/profil.jpg',
    headlineRoles: [],
    location: '',
    status: 'Portfolio CMS',
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [isSeedModalOpen, setIsSeedModalOpen] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoadingStats(true);
    const [catRes, projRes, expRes, galRes, skillRes, profRes] = await Promise.all([
      adminApiService.list<Category>('/api/categories'),
      adminApiService.list<Project>('/api/projects'),
      adminApiService.list<Experience>('/api/experience'),
      adminApiService.list<GalleryItem>('/api/gallery'),
      adminApiService.list<Skill>('/api/skills'),
      adminApiService.get<Profile>('/api/profile'),
    ]);

    setCounts({
      categories: catRes.success && Array.isArray(catRes.data) ? catRes.data.length : 0,
      projects: projRes.success && Array.isArray(projRes.data) ? projRes.data.length : 0,
      experience: expRes.success && Array.isArray(expRes.data) ? expRes.data.length : 0,
      gallery: galRes.success && Array.isArray(galRes.data) ? galRes.data.length : 0,
      skills: skillRes.success && Array.isArray(skillRes.data) ? skillRes.data.length : 0,
    });

    if (profRes.success && profRes.data) {
      setProfile(profRes.data);
    }
    setLoadingStats(false);
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setSeedResult(null);

    const res = await adminApiService.seedDatabase();
    if (res.success) {
      const msg = 'Database synchronized with default portfolio data (including master categories).';
      setSeedResult({ type: 'success', text: msg });
      notifications.show({
        title: 'Seed Synchronized',
        message: msg,
        color: 'teal',
        icon: <CheckCircleIcon className="w-4 h-4" />,
      });
      await loadOverview();
    } else {
      const errMsg = res.error || 'Failed to sync database.';
      setSeedResult({ type: 'error', text: errMsg });
      notifications.show({
        title: 'Sync Failed',
        message: errMsg,
        color: 'red',
        icon: <AlertTriangleIcon className="w-4 h-4" />,
      });
    }

    setSeeding(false);
    setIsSeedModalOpen(false);
  };

  const statCards = [
    {
      label: 'Categories',
      value: counts.categories,
      href: '/admin/dashboard/categories',
      icon: TagIcon,
    },
    {
      label: 'Projects',
      value: counts.projects,
      href: '/admin/dashboard/projects',
      icon: GlobeIcon,
    },
    {
      label: 'Experience',
      value: counts.experience,
      href: '/admin/dashboard/experience',
      icon: BriefcaseIcon,
    },
    {
      label: 'Gallery',
      value: counts.gallery,
      href: '/admin/dashboard/gallery',
      icon: PaletteIcon,
    },
    {
      label: 'Skills',
      value: counts.skills,
      href: '/admin/dashboard/skills',
      icon: ZapIcon,
    },
  ];

  const quickActions = [
    {
      title: 'Master Categories',
      description: 'Manage dynamic categories across all 4 sections.',
      href: '/admin/dashboard/categories',
    },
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

        <Button
          type="button"
          variant="default"
          onClick={() => setIsSeedModalOpen(true)}
          loading={seeding}
          leftSection={<DatabaseIcon className="w-4 h-4 text-[#B83B14] dark:text-[#E85D2F]" />}
          styles={{ root: { minHeight: 44 } }}
          className="bg-[#FFFFFF] dark:bg-[#181B1F] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A] border-[#141619]/15 dark:border-[#F3F2EE]/15 text-xs font-semibold text-[#141619] dark:text-[#F3F2EE] shrink-0"
        >
          {seeding ? 'Syncing...' : 'Sync Default Seed'}
        </Button>
      </div>

      {seedResult && <AppStatusBanner type={seedResult.type} text={seedResult.text} />}

      <SimpleGrid cols={{ base: 2, sm: 3, lg: 5 }} spacing="md">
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
                  {loadingStats ? '—' : card.value}
                </span>
                <ArrowUpRightIcon className="w-4 h-4 text-[#525A65] dark:text-[#9AA2AC] group-hover:text-[#B83B14] dark:group-hover:text-[#E85D2F] transition-colors" />
              </div>
            </Link>
          );
        })}
      </SimpleGrid>

      <AdminAnalyticsChart />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Paper
          withBorder
          radius="md"
          className="bg-[#FFFFFF] dark:bg-[#181B1F] border-[#141619]/15 dark:border-[#F3F2EE]/15 p-6 flex flex-col justify-between gap-5"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <img
                src={formatMediaUrl(profile.avatarUrl)}
                alt={profile.name}
                className="w-14 h-14 rounded-full object-cover border border-[#141619]/15 dark:border-[#F3F2EE]/15 shrink-0"
              />
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#141619] dark:text-[#F3F2EE] truncate">
                  {profile.name}
                </h2>
                <p className="text-xs font-mono text-[#A3320F] dark:text-[#F4784E] truncate mt-0.5">
                  {profile.status}
                </p>
              </div>
            </div>
            <p className="text-sm text-[#373D45] dark:text-[#C7CCD1] leading-relaxed line-clamp-3">
              {profile.bio}
            </p>
          </div>

          <Link
            href="/admin/dashboard/profile"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-md bg-[#B83B14] hover:bg-[#9D300F] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] text-[#FFFFFF] dark:text-[#111315] text-xs font-semibold transition-colors"
          >
            <span>Edit Profile &amp; Bio</span>
            <ArrowUpRightIcon className="w-3.5 h-3.5" />
          </Link>
        </Paper>

        <Paper
          withBorder
          radius="md"
          className="lg:col-span-2 bg-[#FFFFFF] dark:bg-[#181B1F] border-[#141619]/15 dark:border-[#F3F2EE]/15 p-6"
        >
          <h2 className="text-sm font-mono uppercase tracking-wider text-[#525A65] dark:text-[#9AA2AC] mb-4">
            Quick Actions
          </h2>
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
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
          </SimpleGrid>
        </Paper>
      </div>

      <AppConfirmDialog
        isOpen={isSeedModalOpen}
        onClose={() => setIsSeedModalOpen(false)}
        onConfirm={handleSeedDatabase}
        title="Sync Default Seed Data?"
        description="This writes the default portfolio seed records into Cloudflare D1. Existing records with matching keys may be overwritten."
        confirmLabel="Sync Database"
        cancelLabel="Cancel"
        variant="warning"
        isLoading={seeding}
      />
    </div>
  );
}
