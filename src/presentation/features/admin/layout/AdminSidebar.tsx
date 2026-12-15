'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ActionIcon, Badge, NavLink } from '@mantine/core';
import {
  DatabaseIcon,
  UserIcon,
  GlobeIcon,
  BriefcaseIcon,
  PaletteIcon,
  ZapIcon,
  CodeIcon,
  ArrowUpRightIcon,
  XIcon,
} from '@presentation/shared/ui/AppIcons';

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  { href: '/admin/dashboard', label: 'Overview', icon: DatabaseIcon },
  { href: '/admin/dashboard/profile', label: 'Profile & About', icon: UserIcon },
  { href: '/admin/dashboard/projects', label: 'Projects', icon: GlobeIcon, tag: 'D1' },
  { href: '/admin/dashboard/experience', label: 'Work Experience', icon: BriefcaseIcon },
  { href: '/admin/dashboard/gallery', label: 'Gallery', icon: PaletteIcon, tag: 'R2' },
  { href: '/admin/dashboard/skills', label: 'Skills', icon: ZapIcon },
];

export default function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) {
      closeButtonRef.current?.focus();
    }
  }, [isOpen]);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#141619]/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        id="admin-sidebar"
        aria-label="Admin navigation"
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#FFFFFF] dark:bg-[#181B1F] border-r border-[#141619]/15 dark:border-[#F3F2EE]/15 flex flex-col justify-between transition-transform duration-200 ease-out lg:static lg:translate-x-0 lg:shrink-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-16 px-4 flex items-center justify-between border-b border-[#141619]/12 dark:border-[#F3F2EE]/12">
            <Link
              href="/admin/dashboard"
              onClick={onClose}
              className="flex items-center gap-3 min-h-[44px] px-1 rounded-md focus-visible:ring-2 focus-visible:ring-[#B83B14] dark:focus-visible:ring-[#E85D2F]"
            >
              <img
                src="/images/profil.jpg"
                alt="Cikal Chievo Arment"
                className="w-9 h-9 rounded-full object-cover border border-[#141619]/15 dark:border-[#F3F2EE]/15 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold tracking-tight text-[#141619] dark:text-[#F3F2EE] truncate">
                  Cikal Chievo
                </p>
                <p className="text-[11px] font-mono text-[#A3320F] dark:text-[#F4784E] uppercase tracking-wider">
                  Portfolio Admin
                </p>
              </div>
            </Link>

            <ActionIcon
              ref={closeButtonRef}
              type="button"
              variant="subtle"
              color="gray"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="lg:hidden text-[#373D45] dark:text-[#C7CCD1] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A]"
              styles={{ root: { minWidth: 44, minHeight: 44 } }}
            >
              <XIcon className="w-5 h-5" />
            </ActionIcon>
          </div>

          <nav className="p-3 space-y-6" aria-label="Content sections">
            <div>
              <p className="px-3 mb-2 text-[11px] font-mono uppercase tracking-wider text-[#525A65] dark:text-[#9AA2AC]">
                Content
              </p>
              <div className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;

                  return (
                    <NavLink
                      key={item.href}
                      component={Link}
                      href={item.href}
                      onClick={onClose}
                      active={isActive}
                      aria-current={isActive ? 'page' : undefined}
                      label={item.label}
                      leftSection={
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive
                              ? 'text-[#F4784E] dark:text-[#B83B14]'
                              : 'text-[#525A65] dark:text-[#9AA2AC]'
                          }`}
                        />
                      }
                      rightSection={
                        item.tag ? (
                          <Badge
                            size="xs"
                            radius="sm"
                            variant="outline"
                            className={`font-mono text-[10px] ${
                              isActive
                                ? 'border-[#F6F4EF]/30 text-[#F6F4EF] dark:border-[#111315]/30 dark:text-[#111315]'
                                : 'border-[#141619]/15 dark:border-[#F3F2EE]/15 text-[#525A65] dark:text-[#9AA2AC]'
                            }`}
                          >
                            {item.tag}
                          </Badge>
                        ) : undefined
                      }
                      styles={{
                        root: {
                          minHeight: 44,
                          borderRadius: 'var(--mantine-radius-md)',
                        },
                      }}
                      className={
                        isActive
                          ? 'bg-[#141619] text-[#F6F4EF] dark:bg-[#F3F2EE] dark:text-[#111315] font-medium'
                          : 'text-[#373D45] dark:text-[#C7CCD1] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A] hover:text-[#141619] dark:hover:text-[#F3F2EE] font-medium'
                      }
                    />
                  );
                })}
              </div>
            </div>

            <div>
              <p className="px-3 mb-2 text-[11px] font-mono uppercase tracking-wider text-[#525A65] dark:text-[#9AA2AC]">
                Developer
              </p>
              <NavLink
                component={Link}
                href="/api-doc"
                onClick={onClose}
                active={pathname === '/api-doc'}
                label="API Docs"
                leftSection={
                  <CodeIcon className="w-4 h-4 shrink-0 text-[#525A65] dark:text-[#9AA2AC]" />
                }
                rightSection={
                  <ArrowUpRightIcon className="w-3.5 h-3.5 text-[#525A65] dark:text-[#9AA2AC]" />
                }
                styles={{
                  root: {
                    minHeight: 44,
                    borderRadius: 'var(--mantine-radius-md)',
                  },
                }}
                className={
                  pathname === '/api-doc'
                    ? 'bg-[#141619] text-[#F6F4EF] dark:bg-[#F3F2EE] dark:text-[#111315] font-medium'
                    : 'text-[#373D45] dark:text-[#C7CCD1] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A] hover:text-[#141619] dark:hover:text-[#F3F2EE] font-medium'
                }
              />
            </div>
          </nav>
        </div>

        <div className="p-4 border-t border-[#141619]/12 dark:border-[#F3F2EE]/12 space-y-2">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 w-full min-h-[44px] px-3 rounded-md bg-[#ECE8DF] dark:bg-[#20242A] hover:bg-[#141619] hover:text-[#F6F4EF] dark:hover:bg-[#F3F2EE] dark:hover:text-[#111315] text-[#141619] dark:text-[#F3F2EE] text-xs font-medium border border-[#141619]/12 dark:border-[#F3F2EE]/12 transition-colors"
          >
            <span>View Public Portfolio</span>
            <ArrowUpRightIcon className="w-3.5 h-3.5" />
          </Link>
        </div>
      </aside>
    </>
  );
}
