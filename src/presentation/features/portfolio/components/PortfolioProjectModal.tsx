'use client';

import React, { useEffect } from 'react';
import { PiX } from 'react-icons/pi';
import type { Project } from '@domain/entities/Project';

interface PortfolioProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export default function PortfolioProjectModal({
  project,
  onClose,
}: PortfolioProjectModalProps) {
  const closeModalBtnRef = React.useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!project) return;
    closeModalBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/20 dark:border-[#F3F2EE]/20 rounded-lg p-5 sm:p-6 shadow-2xl overflow-hidden max-h-[90dvh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#141619]/12 dark:border-[#F3F2EE]/12 mb-4">
          <div>
            <span className="text-xs font-mono text-[#A3320F] dark:text-[#F4784E] font-semibold">
              Project Documentation
            </span>
            <h3
              id="project-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-[#141619] dark:text-[#F3F2EE] mt-0.5"
            >
              {project.title}
            </h3>
          </div>
          <button
            ref={closeModalBtnRef}
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-md bg-[#ECE8DF] hover:bg-[#E2DDD2] dark:bg-[#20242A] dark:hover:bg-[#272C33] text-[#141619] dark:text-[#F3F2EE] border border-[#78808A] dark:border-[#626A75] flex items-center justify-center transition-colors shrink-0"
            aria-label="Close documentation modal"
          >
            <PiX size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="aspect-video w-full rounded-md overflow-hidden bg-black mb-4 border border-[#141619]/15 dark:border-[#F3F2EE]/15">
          {(project.modalType === 'youtube' || !project.modalType) && project.embedUrl && (
            <iframe
              className="w-full h-full"
              src={project.embedUrl}
              title={project.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          )}
          {project.modalType === 'gdrive' && project.embedUrl && (
            <iframe
              className="w-full h-full"
              src={project.embedUrl}
              title={project.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )}
          {(project.modalType === 'customText' || !project.embedUrl) && (
            <div className="flex items-center justify-center h-full p-6 bg-[#ECE8DF] dark:bg-[#20242A] text-[#373D45] dark:text-[#C7CCD1] font-mono text-center text-sm">
              {project.customText || 'No video recording is available for this project yet.'}
            </div>
          )}
        </div>

        <p className="text-sm text-[#373D45] dark:text-[#C7CCD1] leading-relaxed mb-4">
          {project.fullDescription}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {project.tags.map((tag, i) => (
            <span
              key={i}
              className="px-2.5 py-1 rounded bg-[#ECE8DF] dark:bg-[#20242A] text-xs font-mono text-[#373D45] dark:text-[#C7CCD1]"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
