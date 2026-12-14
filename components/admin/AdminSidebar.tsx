'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  GlobeIcon,
  ArrowUpRightIcon,
  UserIcon,
  CodeIcon,
  BriefcaseIcon,
  PaletteIcon,
  ZapIcon,
} from '@/components/ui/icons';

interface NavItem {
  label: string;
  href: string;
  badge?: string;
  icon: (props: { active: boolean }) => React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Overview',
    href: '/admin/dashboard',
    icon: ({ active }) => (
      <svg width={16} height={16} className={`w-4 h-4 shrink-0 transition-colors ${active ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-500 dark:text-slate-400'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="7" height="9" x="3" y="3" rx="1" />
        <rect width="7" height="5" x="14" y="3" rx="1" />
        <rect width="7" height="9" x="14" y="12" rx="1" />
        <rect width="7" height="5" x="3" y="16" rx="1" />
      </svg>
    ),
  },
  {
    label: 'Profile & About',
    href: '/admin/dashboard/profile',
    icon: ({ active }) => (
      <UserIcon size={16} className={`w-4 h-4 shrink-0 transition-colors ${active ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-500 dark:text-slate-400'}`} />
    ),
  },
  {
    label: 'Projects Matrix',
    href: '/admin/dashboard/projects',
    badge: 'D1',
    icon: ({ active }) => (
      <CodeIcon size={16} className={`w-4 h-4 shrink-0 transition-colors ${active ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-500 dark:text-slate-400'}`} />
    ),
  },
  {
    label: 'Work Experience',
    href: '/admin/dashboard/experience',
    icon: ({ active }) => (
      <BriefcaseIcon size={16} className={`w-4 h-4 shrink-0 transition-colors ${active ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-500 dark:text-slate-400'}`} />
    ),
  },
  {
    label: 'Gallery Showcase',
    href: '/admin/dashboard/gallery',
    badge: 'R2',
    icon: ({ active }) => (
      <PaletteIcon size={16} className={`w-4 h-4 shrink-0 transition-colors ${active ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-500 dark:text-slate-400'}`} />
    ),
  },
  {
    label: 'Skills Matrix',
    href: '/admin/dashboard/skills',
    icon: ({ active }) => (
      <ZapIcon size={16} className={`w-4 h-4 shrink-0 transition-colors ${active ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-500 dark:text-slate-400'}`} />
    ),
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white dark:bg-[#07090e] border-r border-slate-200 dark:border-white/[0.08] min-h-screen p-4 flex flex-col justify-between select-none relative z-30 transition-colors duration-300">
      <div className="space-y-6">
        {/* Brand Header with Double-Bezel Accent */}
        <div className="p-1.5 rounded-2xl bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] shadow-[inset_0_1px_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
          <div className="px-3 py-2.5 rounded-xl bg-white dark:bg-[#0c1017] flex items-center justify-between border border-slate-200/60 dark:border-transparent">
            <div className="flex items-center gap-3">
              <div className="relative w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-500/20 to-indigo-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-600 dark:text-cyan-400 font-mono font-bold text-xs">
                <span>CP</span>
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-cyan-400 animate-ping opacity-75"></span>
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-cyan-400"></span>
              </div>
              <div>
                <h2 className="text-xs font-bold text-slate-900 dark:text-white tracking-wide">CHIEVO CMS</h2>
                <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400">Edge Studio Control</p>
              </div>
            </div>
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/10">
              v1.4.0
            </span>
          </div>
        </div>

        {/* Navigation Menu */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-mono uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500 font-semibold mb-2">
            Workspace Core
          </p>
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group relative flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-mono font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-white border border-cyan-500/30 dark:border-cyan-500/25 shadow-[0_0_15px_rgba(0,240,255,0.08)]'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {item.icon({ active: isActive })}
                    <span className="tracking-tight">{item.label}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {item.badge && (
                      <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded border ${
                        isActive
                          ? 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border-cyan-500/30'
                          : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-white/10'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 dark:bg-cyan-400 shadow-[0_0_6px_#00f0ff]"></span>
                    )}
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* API & Developer Links */}
        <div className="space-y-1 pt-2">
          <p className="px-3 text-[10px] font-mono uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500 font-semibold mb-2">
            Developer Engine
          </p>
          <Link
            href="/api-doc"
            className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-mono text-slate-600 dark:text-slate-400 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-500/5 border border-transparent hover:border-amber-500/20 transition-all"
          >
            <div className="flex items-center gap-2.5">
              <svg width={16} height={16} className="w-4 h-4 shrink-0 text-amber-500 dark:text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
                <path d="M6 6h10" />
                <path d="M6 10h10" />
              </svg>
              <span>Swagger API Docs</span>
            </div>
            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20">
              OpenAPI
            </span>
          </Link>
        </div>
      </div>

      {/* Footer Return & Cloudflare Status */}
      <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-white/[0.08]">
        <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-mono text-slate-600 dark:text-slate-400 font-medium">Edge Nodes</span>
          </div>
          <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400">Online</span>
        </div>

        <Link
          href="/"
          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-mono text-slate-600 dark:text-slate-400 hover:text-cyan-700 dark:hover:text-cyan-400 hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-all group"
        >
          <span className="flex items-center gap-2">
            <GlobeIcon size={14} className="w-3.5 h-3.5 shrink-0" />
            <span>View Live Website</span>
          </span>
          <ArrowUpRightIcon size={14} className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </div>
    </aside>
  );
}
