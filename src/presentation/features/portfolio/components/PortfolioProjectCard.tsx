'use client';

import React from 'react';
import { PiCaretLeft, PiCaretRight, PiPlayFill } from 'react-icons/pi';
import type { Project } from '@domain/entities/Project';

interface PortfolioProjectCardProps {
  project: Project;
  indexLabel: string;
  featured?: boolean;
  sliderIndex: number;
  onPrevSlide: (e: React.MouseEvent, id: string) => void;
  onNextSlide: (e: React.MouseEvent, id: string, total: number) => void;
  onOpenImageModal: (project: Project, index: number) => void;
  onOpenDocModal: (id: string) => void;
}

export default function PortfolioProjectCard({
  project,
  indexLabel,
  featured = false,
  sliderIndex,
  onPrevSlide,
  onNextSlide,
  onOpenImageModal,
  onOpenDocModal,
}: PortfolioProjectCardProps) {
  const images =
    project.images && project.images.length > 0 ? project.images : ['/images/mahakarya1.png'];

  const viewport = (
    <div className="relative aspect-video rounded-md overflow-hidden bg-[#ECE8DF] dark:bg-[#20242A] border border-[#141619]/15 dark:border-[#F3F2EE]/15">
      <div
        className="flex h-full transition-transform duration-300 ease-out"
        style={{ transform: `translateX(-${sliderIndex * 100}%)` }}
      >
        {images.map((imgSrc, imgIdx) => (
          <button
            key={imgIdx}
            type="button"
            onClick={() => onOpenImageModal(project, imgIdx)}
            aria-label={`Open full preview of ${project.title}, image ${imgIdx + 1} of ${images.length}`}
            className="w-full h-full flex-shrink-0 block cursor-zoom-in p-0 border-0 bg-transparent"
          >
            <img
              src={imgSrc}
              alt={`${project.title} screenshot ${imgIdx + 1}`}
              width={1280}
              height={720}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </button>
        ))}
      </div>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => onPrevSlide(e, project.id)}
            disabled={sliderIndex === 0}
            aria-label={`Previous image for ${project.title}`}
            className="absolute left-2 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-md bg-[#141619]/85 hover:bg-[#141619] text-[#FFFFFF] flex items-center justify-center disabled:opacity-30 transition-opacity border border-white/20"
          >
            <PiCaretLeft size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={(e) => onNextSlide(e, project.id, images.length)}
            disabled={sliderIndex === images.length - 1}
            aria-label={`Next image for ${project.title}`}
            className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-md bg-[#141619]/85 hover:bg-[#141619] text-[#FFFFFF] flex items-center justify-center disabled:opacity-30 transition-opacity border border-white/20"
          >
            <PiCaretRight size={16} aria-hidden="true" />
          </button>
          <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-[#141619]/90 text-[#F6F4EF] text-xs font-mono pointer-events-none">
            {sliderIndex + 1} / {images.length}
          </div>
        </>
      )}
    </div>
  );

  if (featured) {
    return (
      <article className="rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-5 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7">{viewport}</div>

          <div className="lg:col-span-5 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center justify-between text-xs font-mono text-[#525A65] dark:text-[#9AA2AC] mb-2">
                <span className="text-[#A3320F] dark:text-[#F4784E] font-semibold">
                  {indexLabel}
                </span>
                <span>{project.tags[0] || 'Engineering'}</span>
              </div>

              <h3 className="font-display text-2xl font-bold text-[#141619] dark:text-[#F3F2EE] mb-3">
                {project.title}
              </h3>

              <p className="text-sm text-[#373D45] dark:text-[#C7CCD1] leading-relaxed mb-4">
                {project.fullDescription}
              </p>

              <div className="flex flex-wrap gap-1.5 mb-6">
                {project.tags.map((tag, tagIdx) => (
                  <span
                    key={tagIdx}
                    className="px-2 py-0.5 rounded bg-[#ECE8DF] dark:bg-[#20242A] text-xs font-mono text-[#373D45] dark:text-[#C7CCD1]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#141619]/12 dark:border-[#F3F2EE]/12">
              {project.linkUrl ? (
                <a
                  href={project.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-md bg-[#B83B14] hover:bg-[#9D300F] text-[#FFFFFF] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] dark:text-[#111315] text-sm font-semibold transition-colors"
                >
                  <span>Open Project</span>
                  <span aria-hidden="true">&#8599;</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenDocModal(project.id)}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-md bg-[#B83B14] hover:bg-[#9D300F] text-[#FFFFFF] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] dark:text-[#111315] text-sm font-semibold transition-colors"
                >
                  <PiPlayFill size={13} aria-hidden="true" />
                  <span>Watch Documentation</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between text-xs font-mono text-[#525A65] dark:text-[#9AA2AC] mb-3">
          <span className="text-[#A3320F] dark:text-[#F4784E] font-semibold">{indexLabel}</span>
          <span className="truncate max-w-[180px]">{project.tags[0] || 'Engineering'}</span>
        </div>

        <div className="mb-4">{viewport}</div>

        <h3 className="font-display text-lg font-bold text-[#141619] dark:text-[#F3F2EE] mb-2">
          {project.title}
        </h3>
        <p className="text-sm text-[#373D45] dark:text-[#C7CCD1] line-clamp-3 leading-relaxed mb-4">
          {project.fullDescription}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-5">
          {project.tags.slice(0, 4).map((tag, tagIdx) => (
            <span
              key={tagIdx}
              className="px-2 py-0.5 rounded bg-[#ECE8DF] dark:bg-[#20242A] text-xs font-mono text-[#373D45] dark:text-[#C7CCD1]"
            >
              {tag}
            </span>
          ))}
          {project.tags.length > 4 && (
            <span className="px-1.5 py-0.5 rounded text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
              +{project.tags.length - 4}
            </span>
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-[#141619]/12 dark:border-[#F3F2EE]/12">
        {project.linkUrl ? (
          <a
            href={project.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-md bg-[#ECE8DF] hover:bg-[#E2DDD2] dark:bg-[#20242A] dark:hover:bg-[#272C33] text-[#141619] dark:text-[#F3F2EE] border border-[#78808A] dark:border-[#626A75] text-sm font-semibold transition-colors"
          >
            <span>Open Project</span>
            <span aria-hidden="true">&#8599;</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => onOpenDocModal(project.id)}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-md bg-[#ECE8DF] hover:bg-[#E2DDD2] dark:bg-[#20242A] dark:hover:bg-[#272C33] text-[#141619] dark:text-[#F3F2EE] border border-[#78808A] dark:border-[#626A75] text-sm font-semibold transition-colors"
          >
            <PiPlayFill
              size={13}
              className="text-[#A3320F] dark:text-[#F4784E]"
              aria-hidden="true"
            />
            <span>Watch Documentation</span>
          </button>
        )}
      </div>
    </article>
  );
}
