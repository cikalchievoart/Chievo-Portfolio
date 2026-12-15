'use client';

import React from 'react';
import { Alert } from '@mantine/core';
import { AlertTriangleIcon, CheckCircleIcon } from './AppIcons';

export interface AppStatusBannerProps {
  type: 'success' | 'error';
  text: string;
}

export default function AppStatusBanner({ type, text }: AppStatusBannerProps) {
  const isError = type === 'error';

  return (
    <Alert
      role={isError ? 'alert' : 'status'}
      variant="light"
      color={isError ? 'red' : 'teal'}
      radius="md"
      icon={
        isError ? (
          <AlertTriangleIcon className="w-4 h-4 shrink-0" />
        ) : (
          <CheckCircleIcon className="w-4 h-4 shrink-0" />
        )
      }
      className={
        isError
          ? 'border border-[#B91C1C]/30 bg-[#FEE2E2]/70 dark:bg-[#7F1D1D]/30 text-[#991B1B] dark:text-[#FCA5A5]'
          : 'border border-[#0F6E47]/30 bg-[#E6F4ED] dark:bg-[#064E3B]/30 text-[#0F6E47] dark:text-[#34D399]'
      }
    >
      <span className="text-sm font-medium">{text}</span>
    </Alert>
  );
}
