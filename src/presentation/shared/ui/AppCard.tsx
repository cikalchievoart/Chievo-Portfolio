'use client';

import React from 'react';
import { Paper } from '@mantine/core';

export interface AppCardProps {
  children: React.ReactNode;
  className?: string;
}

export default function AppCard({ children, className = '' }: AppCardProps) {
  return (
    <Paper
      withBorder
      radius="md"
      className={`bg-[#FFFFFF] dark:bg-[#181B1F] border-[#141619]/15 dark:border-[#F3F2EE]/15 ${className}`}
    >
      {children}
    </Paper>
  );
}
