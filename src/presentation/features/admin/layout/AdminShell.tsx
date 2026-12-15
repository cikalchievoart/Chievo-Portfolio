'use client';

import React, { useState, useEffect } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';

interface AdminShellProps {
  children: React.ReactNode;
}

const SIDEBAR_COLLAPSED_STORAGE_KEY = 'chievo_admin_sidebar_collapsed';

export default function AdminShell({ children }: AdminShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY);
      if (saved === '1') {
        setIsSidebarCollapsed(true);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSidebarOpen) {
        setIsSidebarOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen]);

  const handleToggleCollapse = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return (
    <div className="h-[100dvh] overflow-hidden bg-[#F6F4EF] dark:bg-[#111315] text-[#141619] dark:text-[#F3F2EE] flex">
      <a
        href="#admin-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-md focus:bg-[#141619] focus:text-[#F6F4EF] dark:focus:bg-[#F3F2EE] dark:focus:text-[#111315] focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>

      <AdminSidebar
        isOpen={isSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        onClose={() => setIsSidebarOpen(false)}
        onToggleCollapse={handleToggleCollapse}
      />

      <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
        <AdminHeader
          isMenuOpen={isSidebarOpen}
          isCollapsed={isSidebarCollapsed}
          onMenuClick={() => setIsSidebarOpen((prev) => !prev)}
          onToggleCollapse={handleToggleCollapse}
        />
        <main
          id="admin-main-content"
          tabIndex={-1}
          className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 md:p-8 focus-visible:ring-2 focus-visible:ring-[#B83B14] dark:focus-visible:ring-[#E85D2F]"
        >
          <div className="max-w-6xl w-full mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
