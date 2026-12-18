'use client';

import React, { useEffect, useRef, useState } from 'react';
import { PiArrowSquareOut, PiX } from 'react-icons/pi';
import type { Project } from '@domain/entities/Project';
import {
  getGoogleDriveViewUrl,
  normalizeEmbedUrl,
} from '@presentation/shared/lib/embedUrlUtil';

const GDRIVE_VIRTUAL_WIDTH = 960;
const GDRIVE_VIRTUAL_HEIGHT = 540;

interface PortfolioProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export default function PortfolioProjectModal({
  project,
  onClose,
}: PortfolioProjectModalProps) {
  const closeModalBtnRef = useRef<HTMLButtonElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);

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

  useEffect(() => {
    if (!project) return;
    const el = playerContainerRef.current;
    if (!el) return;

    const updateWidth = () => {
      setContainerWidth(el.clientWidth);
    };
    updateWidth();

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, [project]);

  if (!project) return null;

  const isGdrive =
    project.modalType === 'gdrive' ||
    Boolean(project.embedUrl && project.embedUrl.toLowerCase().includes('drive.google.com'));
  const normalizedEmbedUrl = normalizeEmbedUrl(project.embedUrl, project.modalType);
  const driveViewUrl = isGdrive ? getGoogleDriveViewUrl(normalizedEmbedUrl) : null;
  const shouldScaleGdrive =
    isGdrive && containerWidth > 0 && containerWidth < GDRIVE_VIRTUAL_WIDTH;
  const gdriveScale = shouldScaleGdrive ? containerWidth / GDRIVE_VIRTUAL_WIDTH : 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/20 dark:border-[#F3F2EE]/20 rounded-lg p-3.5 sm:p-6 shadow-2xl overflow-hidden max-h-[90dvh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-3 sm:pb-4 border-b border-[#141619]/12 dark:border-[#F3F2EE]/12 mb-3 sm:mb-4">
          <div>
            <span className="text-xs font-mono text-[#A3320F] dark:text-[#F4784E] font-semibold">
              Project Demo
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
            aria-label="Close project demo modal"
          >
            <PiX size={18} aria-hidden="true" />
          </button>
        </div>

        <div
          className="mx-auto w-full rounded-md overflow-hidden border border-[#141619]/15 dark:border-[#F3F2EE]/15 mb-4 bg-black"
          style={{
            maxWidth: `min(100%, max(260px, calc((90dvh - ${driveViewUrl ? 195 : 140}px) * 16 / 9)))`,
          }}
        >
          <div ref={playerContainerRef} className="relative aspect-video w-full overflow-hidden bg-black">
            {!isGdrive && (project.modalType === 'youtube' || !project.modalType) && normalizedEmbedUrl && (
              <iframe
                className="w-full h-full border-0"
                src={normalizedEmbedUrl}
                title={project.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            )}
            {isGdrive && normalizedEmbedUrl && (
              <iframe
                className={shouldScaleGdrive ? 'block border-0' : 'w-full h-full border-0'}
                style={
                  shouldScaleGdrive
                    ? {
                        width: `${GDRIVE_VIRTUAL_WIDTH}px`,
                        height: `${GDRIVE_VIRTUAL_HEIGHT}px`,
                        transform: `scale(${gdriveScale})`,
                        transformOrigin: 'top left',
                      }
                    : undefined
                }
                src={normalizedEmbedUrl}
                title={project.title}
                allow="autoplay; fullscreen; picture-in-picture"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            )}
            {(project.modalType === 'customText' || !normalizedEmbedUrl) && (
              <div className="flex items-center justify-center h-full p-6 bg-[#ECE8DF] dark:bg-[#20242A] text-[#373D45] dark:text-[#C7CCD1] font-mono text-center text-sm">
                {project.customText || "Demo video isn't up yet."}
              </div>
            )}
          </div>

          {driveViewUrl && (
            <div className="px-3 py-2 bg-[#F6F4EF] dark:bg-[#111315] border-t border-[#141619]/12 dark:border-[#F3F2EE]/12 flex items-center justify-between gap-3">
              <span className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
                Google Drive Player
              </span>
              <a
                href={driveViewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-md bg-[#FFFFFF] hover:bg-[#ECE8DF] dark:bg-[#181B1F] dark:hover:bg-[#20242A] text-[#141619] dark:text-[#F3F2EE] border border-[#78808A] dark:border-[#626A75] text-xs font-semibold transition-colors shrink-0"
              >
                <span>Open in Drive</span>
                <PiArrowSquareOut size={14} aria-hidden="true" />
              </a>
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
