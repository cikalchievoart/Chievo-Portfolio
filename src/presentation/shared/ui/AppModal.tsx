'use client';

import React from 'react';
import { Modal } from '@mantine/core';

interface AppModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export default function AppModal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
}: AppModalProps) {
  return (
    <Modal
      opened={isOpen}
      onClose={onClose}
      size="lg"
      centered
      radius="md"
      padding="lg"
      overlayProps={{ backgroundOpacity: 0.6, blur: 4 }}
      closeButtonProps={{
        'aria-label': 'Close modal',
        style: { minWidth: 44, minHeight: 44 },
      }}
      classNames={{
        content:
          'bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/20 dark:border-[#F3F2EE]/20',
        header:
          'bg-[#FFFFFF] dark:bg-[#181B1F] border-b border-[#141619]/15 dark:border-[#F3F2EE]/15 pb-4 mb-4',
      }}
      title={
        <div className="min-w-0 pr-2">
          <div className="text-lg font-bold tracking-tight text-[#141619] dark:text-[#F3F2EE]">
            {title}
          </div>
          {subtitle && (
            <p className="text-xs font-normal text-[#525A65] dark:text-[#9AA2AC] mt-1">
              {subtitle}
            </p>
          )}
        </div>
      }
    >
      {children}
    </Modal>
  );
}
