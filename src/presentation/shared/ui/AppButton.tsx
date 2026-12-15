'use client';

import React from 'react';
import { Button, type ButtonProps } from '@mantine/core';

export interface AppButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  loading?: boolean;
  leftSection?: React.ReactNode;
  rightSection?: React.ReactNode;
}

export default function AppButton({
  variant = 'primary',
  className = '',
  type = 'button',
  loading = false,
  leftSection,
  rightSection,
  children,
  ...props
}: AppButtonProps) {
  const variantMap: Record<NonNullable<AppButtonProps['variant']>, { mantineVariant: ButtonProps['variant']; color: string; classes: string }> = {
    primary: {
      mantineVariant: 'filled',
      color: 'terracotta',
      classes:
        'bg-[#B83B14] hover:bg-[#9D300F] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] text-[#FFFFFF] dark:text-[#111315] font-semibold',
    },
    secondary: {
      mantineVariant: 'default',
      color: 'gray',
      classes:
        'bg-[#F6F4EF] dark:bg-[#20242A] hover:bg-[#ECE8DF] dark:hover:bg-[#272C33] text-[#141619] dark:text-[#F3F2EE] border-[#141619]/15 dark:border-[#F3F2EE]/15 font-medium',
    },
    danger: {
      mantineVariant: 'light',
      color: 'red',
      classes:
        'bg-[#FEE2E2]/60 dark:bg-[#7F1D1D]/30 hover:bg-[#FEE2E2] dark:hover:bg-[#7F1D1D]/50 text-[#991B1B] dark:text-[#FCA5A5] border border-[#B91C1C]/25 dark:border-[#FCA5A5]/25 font-medium',
    },
    ghost: {
      mantineVariant: 'subtle',
      color: 'gray',
      classes:
        'hover:bg-[#ECE8DF] dark:hover:bg-[#20242A] text-[#373D45] dark:text-[#C7CCD1] font-medium',
    },
  };

  const config = variantMap[variant];

  return (
    <Button
      type={type}
      variant={config.mantineVariant}
      color={config.color}
      loading={loading}
      leftSection={leftSection}
      rightSection={rightSection}
      styles={{
        root: { minHeight: 44 },
      }}
      className={`${config.classes} ${className}`}
      {...props}
    >
      {children}
    </Button>
  );
}
