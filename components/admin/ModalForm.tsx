'use client';

import React, { useEffect, useId, useRef } from 'react';
import { XIcon } from '@/components/ui/icons';

interface ModalFormProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export default function ModalForm({ isOpen, onClose, title, subtitle, children }: ModalFormProps) {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141619]/60 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 w-full max-w-2xl rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/20 dark:border-[#F3F2EE]/20 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-5 sm:p-6 border-b border-[#141619]/15 dark:border-[#F3F2EE]/15 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="text-lg font-bold tracking-tight text-[#141619] dark:text-[#F3F2EE]"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#525A65] dark:text-[#9AA2AC] mt-1">{subtitle}</p>
            )}
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md border border-[#141619]/15 dark:border-[#F3F2EE]/15 bg-[#F6F4EF] dark:bg-[#20242A] text-[#373D45] dark:text-[#C7CCD1] hover:text-[#141619] dark:hover:text-[#F3F2EE] hover:bg-[#ECE8DF] transition-colors shrink-0"
          >
            <XIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
