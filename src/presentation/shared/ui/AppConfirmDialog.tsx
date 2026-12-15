'use client';

import React from 'react';
import { Modal, Button, Group, Text } from '@mantine/core';
import { AlertTriangleIcon } from './AppIcons';

interface AppConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  itemName?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info';
  isLoading?: boolean;
}

export default function AppConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  itemName,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  isLoading = false,
}: AppConfirmDialogProps) {
  const variantStyles = {
    danger: {
      iconBox:
        'bg-[#FEE2E2] dark:bg-[#7F1D1D]/40 text-[#991B1B] dark:text-[#FCA5A5] border-[#B91C1C]/25',
      buttonColor: 'red',
      buttonClasses: 'bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF]',
    },
    warning: {
      iconBox:
        'bg-[#FEF3C7] dark:bg-[#78350F]/40 text-[#92400E] dark:text-[#FCD34D] border-[#92400E]/25',
      buttonColor: 'terracotta',
      buttonClasses:
        'bg-[#B83B14] hover:bg-[#9D300F] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] text-[#FFFFFF] dark:text-[#111315]',
    },
    info: {
      iconBox:
        'bg-[#ECE8DF] dark:bg-[#20242A] text-[#A3320F] dark:text-[#F4784E] border-[#141619]/15',
      buttonColor: 'terracotta',
      buttonClasses:
        'bg-[#B83B14] hover:bg-[#9D300F] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] text-[#FFFFFF] dark:text-[#111315]',
    },
  };

  const styles = variantStyles[variant];

  return (
    <Modal
      opened={isOpen}
      onClose={() => {
        if (!isLoading) onClose();
      }}
      closeOnClickOutside={!isLoading}
      closeOnEscape={!isLoading}
      centered
      size="md"
      radius="md"
      padding="lg"
      overlayProps={{ backgroundOpacity: 0.6, blur: 4 }}
      closeButtonProps={{
        disabled: isLoading,
        'aria-label': 'Close confirmation dialog',
        style: { minWidth: 44, minHeight: 44 },
      }}
      classNames={{
        content:
          'bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/20 dark:border-[#F3F2EE]/20',
        header: 'bg-[#FFFFFF] dark:bg-[#181B1F] pb-3',
      }}
      title={
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-md border flex items-center justify-center shrink-0 ${styles.iconBox}`}
          >
            <AlertTriangleIcon className="w-5 h-5" />
          </div>
          <span className="text-base font-bold tracking-tight text-[#141619] dark:text-[#F3F2EE]">
            {title}
          </span>
        </div>
      }
    >
      <div className="space-y-4">
        <Text size="sm" className="text-[#373D45] dark:text-[#C7CCD1] leading-relaxed">
          {description}
        </Text>

        {itemName && (
          <div className="px-3.5 py-2.5 rounded-md bg-[#F6F4EF] dark:bg-[#20242A] border border-[#141619]/12 dark:border-[#F3F2EE]/12">
            <p className="text-xs font-mono font-medium text-[#141619] dark:text-[#F3F2EE] truncate">
              {itemName}
            </p>
          </div>
        )}

        <Group
          justify="flex-end"
          gap="sm"
          className="pt-4 border-t border-[#141619]/12 dark:border-[#F3F2EE]/12"
        >
          <Button
            type="button"
            variant="default"
            onClick={onClose}
            disabled={isLoading}
            styles={{ root: { minHeight: 44 } }}
            className="border-[#141619]/15 dark:border-[#F3F2EE]/15 bg-[#F6F4EF] dark:bg-[#20242A] hover:bg-[#ECE8DF] text-[#373D45] dark:text-[#C7CCD1]"
          >
            {cancelLabel}
          </Button>

          <Button
            type="button"
            color={styles.buttonColor}
            onClick={onConfirm}
            loading={isLoading}
            styles={{ root: { minHeight: 44 } }}
            className={`font-semibold ${styles.buttonClasses}`}
          >
            {isLoading ? 'Processing...' : confirmLabel}
          </Button>
        </Group>
      </div>
    </Modal>
  );
}
