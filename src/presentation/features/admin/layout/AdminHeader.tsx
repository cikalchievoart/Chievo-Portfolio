'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AppThemeToggle from '@presentation/shared/ui/AppThemeToggle';
import { ArrowRightIcon } from '@presentation/shared/ui/AppIcons';

interface AdminHeaderProps {
  onMenuClick: () => void;
  isMenuOpen: boolean;
}

export default function AdminHeader({ onMenuClick, isMenuOpen }: AdminHeaderProps) {
  const router = useRouter();
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Jakarta',
        }) + ' WIB'
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 15000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = () => {
    document.cookie = 'jwt_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    router.push('/admin/login');
  };

  return (
    <header className="h-16 sticky top-0 z-30 bg-[#FFFFFF] dark:bg-[#181B1F] border-b border-[#141619]/15 dark:border-[#F3F2EE]/15 px-4 sm:px-6 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-expanded={isMenuOpen}
          aria-controls="admin-sidebar"
          className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md border border-[#141619]/15 dark:border-[#F3F2EE]/15 bg-[#F6F4EF] dark:bg-[#20242A] text-[#141619] dark:text-[#F3F2EE] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A]/80 transition-colors"
        >
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="hidden sm:flex items-center gap-2.5 text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
          <span className="text-[#141619] dark:text-[#F3F2EE] font-medium">Admin Studio</span>
          {time && (
            <>
              <span aria-hidden="true">/</span>
              <span className="tabular-nums">{time}</span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <AppThemeToggle variant="segmented" />

        <Link
          href="/api-doc"
          className="hidden md:inline-flex items-center min-h-[44px] px-3 rounded-md border border-[#141619]/15 dark:border-[#F3F2EE]/15 bg-[#F6F4EF] dark:bg-[#20242A] text-xs font-medium text-[#373D45] dark:text-[#C7CCD1] hover:text-[#141619] dark:hover:text-[#F3F2EE] hover:bg-[#ECE8DF] transition-colors"
        >
          API Docs
        </Link>

        <div className="hidden xl:flex items-center gap-2 pl-2 border-l border-[#141619]/12 dark:border-[#F3F2EE]/12">
          <div className="text-right leading-tight">
            <p className="text-xs font-semibold text-[#141619] dark:text-[#F3F2EE]">Cikal Chievo</p>
            <p className="text-[11px] font-mono text-[#525A65] dark:text-[#9AA2AC]">Administrator</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-md border border-[#B91C1C]/25 dark:border-[#FCA5A5]/25 bg-[#FEE2E2]/60 dark:bg-[#7F1D1D]/30 hover:bg-[#FEE2E2] dark:hover:bg-[#7F1D1D]/50 text-[#991B1B] dark:text-[#FCA5A5] text-xs font-semibold transition-colors"
        >
          <span>Logout</span>
          <ArrowRightIcon className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
}
