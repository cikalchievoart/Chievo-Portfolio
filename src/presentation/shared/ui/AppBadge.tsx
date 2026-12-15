import React from 'react';

export interface AppBadgeProps {
  children: React.ReactNode;
  variant?: 'neutral' | 'accent' | 'success' | 'danger';
  className?: string;
}

export default function AppBadge({
  children,
  variant = 'neutral',
  className = '',
}: AppBadgeProps) {
  const variants = {
    neutral:
      'bg-[#ECE8DF] dark:bg-[#20242A] text-[#373D45] dark:text-[#C7CCD1] border-[#141619]/12 dark:border-[#F3F2EE]/12',
    accent:
      'bg-[#ECE8DF] dark:bg-[#20242A] text-[#A3320F] dark:text-[#F4784E] border-[#B83B14]/20 dark:border-[#E85D2F]/20',
    success:
      'bg-[#E6F4ED] dark:bg-[#0F6E47]/25 text-[#0F6E47] dark:text-[#34D399] border-[#0F6E47]/25',
    danger:
      'bg-[#FEE2E2] dark:bg-[#7F1D1D]/40 text-[#991B1B] dark:text-[#FCA5A5] border-[#B91C1C]/25',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded border text-xs font-mono font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
