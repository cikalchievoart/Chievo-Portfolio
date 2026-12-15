'use client';

import React, { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { PiSun, PiDesktop, PiMoon } from 'react-icons/pi';

interface AppThemeToggleProps {
  variant?: 'segmented' | 'dropdown' | 'expanded';
  className?: string;
}

export default function AppThemeToggle({
  variant = 'segmented',
  className = '',
}: AppThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className={`inline-flex items-center gap-1 p-1 rounded-md bg-[#ECE8DF] dark:bg-[#20242A] border border-[#78808A]/60 dark:border-[#626A75]/60 ${className}`}
        aria-hidden="true"
      >
        <div className="w-11 h-11 rounded" />
        <div className="w-11 h-11 rounded" />
        <div className="w-11 h-11 rounded" />
      </div>
    );
  }

  const themes = [
    { id: 'light', label: 'Light', Icon: PiSun },
    { id: 'system', label: 'System', Icon: PiDesktop },
    { id: 'dark', label: 'Dark', Icon: PiMoon },
  ] as const;

  if (variant === 'expanded') {
    return (
      <div className={`flex flex-col gap-2 ${className}`}>
        <span className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">Theme</span>
        <div
          role="radiogroup"
          aria-label="Theme selection"
          className="grid grid-cols-3 gap-1.5 p-1 rounded-md bg-[#ECE8DF] dark:bg-[#20242A] border border-[#78808A] dark:border-[#626A75]"
        >
          {themes.map((t) => {
            const isActive = theme === t.id;
            const Icon = t.Icon;
            return (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                type="button"
                role="radio"
                aria-checked={isActive}
                className={`flex items-center justify-center gap-1.5 min-h-[44px] px-2.5 rounded text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[#FFFFFF] dark:bg-[#111315] text-[#141619] dark:text-[#F3F2EE] border border-[#78808A] dark:border-[#626A75] font-semibold'
                    : 'text-[#373D45] dark:text-[#C7CCD1] hover:bg-[#E2DDD2] dark:hover:bg-[#272C33]'
                }`}
                title={`Switch to ${t.label} theme`}
              >
                <Icon size={14} aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label="Theme selection"
      className={`inline-flex items-center gap-0.5 p-0.5 rounded-md bg-[#ECE8DF] dark:bg-[#20242A] border border-[#78808A] dark:border-[#626A75] ${className}`}
    >
      {themes.map((t) => {
        const isActive = theme === t.id;
        const Icon = t.Icon;
        return (
          <button
            key={t.id}
            onClick={() => setTheme(t.id)}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={`${t.label} theme`}
            title={`${t.label} theme`}
            className={`relative flex items-center justify-center min-w-[44px] min-h-[44px] rounded text-xs transition-colors ${
              isActive
                ? 'bg-[#FFFFFF] dark:bg-[#111315] text-[#A3320F] dark:text-[#F4784E] border border-[#78808A]/70 dark:border-[#626A75]'
                : 'text-[#373D45] dark:text-[#C7CCD1] hover:text-[#141619] dark:hover:text-[#F3F2EE] hover:bg-[#E2DDD2] dark:hover:bg-[#272C33]'
            }`}
          >
            <Icon size={15} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
