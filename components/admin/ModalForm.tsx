'use client';

import React, { useEffect } from 'react';
import { XIcon } from '@/components/ui/icons';

interface ModalFormProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export default function ModalForm({ isOpen, onClose, title, subtitle, children }: ModalFormProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 dark:bg-black/80 backdrop-blur-md animate-fadeIn">
      {/* Outer Double-Bezel Modal Container */}
      <div className="relative w-full max-w-xl p-1.5 rounded-2xl bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.1] shadow-2xl dark:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,255,255,0.08)] transform transition-all duration-300 animate-scaleUp">
        <div className="bg-slate-50 dark:bg-[#0c1017] rounded-xl p-6 space-y-5 border border-slate-200/60 dark:border-transparent">
          {/* Modal Header */}
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">{title}</h3>
              {subtitle && <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-slate-200/60 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-300/60 dark:border-white/[0.06] flex items-center justify-center transition-all"
            >
              <XIcon className="w-4 h-4" />
            </button>
          </div>

          {/* Form Body with Smooth Inset Scrollbar */}
          <div className="max-h-[72vh] overflow-y-auto pr-1 space-y-4">{children}</div>
        </div>
      </div>
    </div>
  );
}
