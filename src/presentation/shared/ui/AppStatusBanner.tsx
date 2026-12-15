import React from 'react';
import { AlertTriangleIcon, CheckCircleIcon } from './AppIcons';

export interface AppStatusBannerProps {
  type: 'success' | 'error';
  text: string;
}

export default function AppStatusBanner({ type, text }: AppStatusBannerProps) {
  const isError = type === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-center gap-2.5 p-3.5 rounded-md border text-sm font-medium ${
        isError
          ? 'border-[#B91C1C]/30 bg-[#FEE2E2]/70 dark:bg-[#7F1D1D]/30 text-[#991B1B] dark:text-[#FCA5A5]'
          : 'border-[#0F6E47]/30 bg-[#E6F4ED] dark:bg-[#064E3B]/30 text-[#0F6E47] dark:text-[#34D399]'
      }`}
    >
      {isError ? (
        <AlertTriangleIcon className="w-4 h-4 shrink-0" />
      ) : (
        <CheckCircleIcon className="w-4 h-4 shrink-0" />
      )}
      <span>{text}</span>
    </div>
  );
}
