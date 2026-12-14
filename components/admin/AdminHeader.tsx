'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ThemeToggle from '@/components/ThemeToggle';

export default function AdminHeader() {
  const router = useRouter();
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString('en-US', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = () => {
    document.cookie = 'jwt_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    router.push('/admin/login');
  };

  return (
    <header className="h-16 bg-white/80 dark:bg-[#07090e]/90 backdrop-blur-2xl border-b border-slate-200 dark:border-white/[0.08] px-6 flex items-center justify-between sticky top-0 z-40 transition-colors duration-300">
      {/* Left HUD Information */}
      <div className="flex items-center gap-4">
        {time && (
          <div className="hidden md:flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <span>WIB:</span>
            <span className="text-cyan-600 dark:text-cyan-400 font-semibold">{time}</span>
          </div>
        )}
      </div>

      {/* Right Controls: Theme Switcher, API Contract & Profile */}
      <div className="flex items-center gap-3">
        {/* Landing Page Theme Switcher */}
        <ThemeToggle />

        <Link
          href="/api-doc"
          className="hidden sm:flex px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.03] hover:bg-slate-200 dark:hover:bg-white/[0.07] border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all items-center gap-1.5"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400"></span>
          <span>API Contract</span>
        </Link>

        {/* User Session Chip & Logout */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-white/[0.08]">
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06]">
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center text-[10px] font-bold text-white font-mono shadow-sm">
              CA
            </div>
            <span className="text-xs font-mono text-slate-700 dark:text-slate-300 hidden sm:inline font-medium">
              Cikal Chievo
            </span>
          </div>

          <button
            onClick={handleLogout}
            title="Log out of CMS"
            className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/20 transition-all text-xs font-mono flex items-center gap-1"
          >
            <svg width={14} height={14} className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" x2="9" y1="12" y2="12" />
            </svg>
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
