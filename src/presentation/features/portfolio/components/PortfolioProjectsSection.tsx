'use client';

import React, { useState } from 'react';
import { PiCaretDown } from 'react-icons/pi';
import type { Category as MasterCategory } from '@domain/entities/Category';
import type { Project } from '@domain/entities/Project';
import { ProjectOrderingDomainService } from '@domain/services/ProjectOrderingDomainService';
import PortfolioImageModal from './PortfolioImageModal';
import PortfolioProjectCard from './PortfolioProjectCard';
import PortfolioProjectModal from './PortfolioProjectModal';

interface FilterTab {
  id: string;
  label: string;
  count: number;
}

interface ImageModalState {
  isOpen: boolean;
  images: string[];
  index: number;
  projectId: string | null;
}

interface PortfolioProjectsSectionProps {
  items: Project[];
  categories?: MasterCategory[];
}

const FALLBACK_PROJECT_CATEGORIES = ['VR & Games', 'IT & Software', 'Simulators & IoT'];

function matchesProjectCategory(project: Project, categoryName: string): boolean {
  if (project.category && project.category.toLowerCase() === categoryName.toLowerCase()) {
    return true;
  }

  const lower = categoryName.toLowerCase();
  if (lower.includes('vr') || lower.includes('game')) {
    return Boolean(
      project.tags?.includes('Game') ||
        project.tags?.includes('Virtual Reality') ||
        project.tags?.includes('Unity 3D')
    );
  }
  if (lower.includes('it') || lower.includes('software')) {
    return Boolean(
      project.tags?.includes('IT Software') ||
        project.tags?.includes('Infrastructure') ||
        project.tags?.includes('C#') ||
        project.tags?.includes('Website Application') ||
        project.tags?.includes('Mobile Application') ||
        project.tags?.includes('Computer & Network')
    );
  }
  if (lower.includes('sim') || lower.includes('iot')) {
    return Boolean(
      project.tags?.includes('Simulation') ||
        project.tags?.includes('Simulator') ||
        project.tags?.includes('Hardware') ||
        project.tags?.includes('Internet of Things')
    );
  }
  if (lower.includes('multimedia') || lower.includes('video')) {
    return Boolean(project.tags?.includes('Video Editing') || project.tags?.includes('Videography'));
  }

  return Boolean(project.tags?.some((tag) => tag.toLowerCase() === lower));
}

export default function PortfolioProjectsSection({
  items,
  categories: masterCategories = [],
}: PortfolioProjectsSectionProps) {
  const list = ProjectOrderingDomainService.sort(items);

  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [showAll, setShowAll] = useState<boolean>(false);
  const [sliderIndices, setSliderIndices] = useState<Record<string, number>>({});
  const [activeModalId, setActiveModalId] = useState<string | null>(null);

  const [imageModalState, setImageModalState] = useState<ImageModalState>({
    isOpen: false,
    images: [],
    index: 0,
    projectId: null,
  });

  const projectCategoryNames =
    masterCategories.length > 0
      ? masterCategories.map((c) => c.name)
      : FALLBACK_PROJECT_CATEGORIES;

  const categories: FilterTab[] = [
    { id: 'ALL', label: 'All Projects', count: list.length },
    ...projectCategoryNames.map((name) => ({
      id: name,
      label: name,
      count: list.filter((p) => matchesProjectCategory(p, name)).length,
    })),
  ];

  const filteredProjects =
    activeCategory === 'ALL'
      ? list
      : list.filter((project) => matchesProjectCategory(project, activeCategory));

  const limit = 5;
  const hasMore = filteredProjects.length > limit;
  const displayedProjects =
    showAll || !hasMore ? filteredProjects : filteredProjects.slice(0, limit);

  const featuredProject = displayedProjects[0];
  const remainingProjects = displayedProjects.slice(1);

  const handleCategoryChange = (id: string) => {
    setActiveCategory(id);
    setShowAll(false);
  };

  const toggleShowAll = () => {
    if (showAll) {
      const projectsSection = document.getElementById('projects');
      if (projectsSection) {
        const yOffset = -84;
        const y = projectsSection.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }
    setShowAll((prev) => !prev);
  };

  const getSliderIndex = (id: string): number => sliderIndices[id] || 0;

  const handlePrevSlide = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const current = getSliderIndex(id);
    if (current > 0) {
      setSliderIndices((prev) => ({ ...prev, [id]: current - 1 }));
    }
  };

  const handleNextSlide = (e: React.MouseEvent, id: string, totalImages: number) => {
    e.stopPropagation();
    const current = getSliderIndex(id);
    if (current < totalImages - 1) {
      setSliderIndices((prev) => ({ ...prev, [id]: current + 1 }));
    }
  };

  const openImageModal = (project: Project, index: number) => {
    setImageModalState({
      isOpen: true,
      images: project.images,
      index,
      projectId: project.id,
    });
  };

  const closeImageModal = () => {
    setImageModalState((prev) => ({ ...prev, isOpen: false }));
  };

  const prevImageModal = () => {
    if (imageModalState.index > 0) {
      const newIndex = imageModalState.index - 1;
      setImageModalState((prev) => ({ ...prev, index: newIndex }));
      if (imageModalState.projectId) {
        setSliderIndices((prev) => ({ ...prev, [imageModalState.projectId!]: newIndex }));
      }
    }
  };

  const nextImageModal = () => {
    if (imageModalState.index < imageModalState.images.length - 1) {
      const newIndex = imageModalState.index + 1;
      setImageModalState((prev) => ({ ...prev, index: newIndex }));
      if (imageModalState.projectId) {
        setSliderIndices((prev) => ({ ...prev, [imageModalState.projectId!]: newIndex }));
      }
    }
  };

  const openModal = (id: string) => {
    setActiveModalId(id);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setActiveModalId(null);
    document.body.style.overflow = 'auto';
  };

  const activeProjectModal = list.find((p) => p.id === activeModalId) || null;

  return (
    <section
      id="projects"
      className="py-20 sm:py-24 border-b border-[#141619]/12 dark:border-[#F3F2EE]/12"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141619] dark:text-[#F3F2EE]">
              Selected Projects &amp; Systems
            </h2>
            <p className="text-sm sm:text-base text-[#373D45] dark:text-[#C7CCD1] mt-2 max-w-2xl">
              Software development across web apps, mobile apps, Unity games, hardware simulators,
              and IT network setups.
            </p>
          </div>
          <div className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
            Showing {filteredProjects.length} of {list.length} projects
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Filter projects by domain"
          className="flex flex-wrap gap-2 mb-10"
        >
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleCategoryChange(cat.id)}
                className={`min-h-[44px] px-4 rounded-md text-xs sm:text-sm font-medium transition-colors flex items-center gap-2 border ${
                  isActive
                    ? 'bg-[#141619] text-[#F6F4EF] border-[#141619] dark:bg-[#F3F2EE] dark:text-[#111315] dark:border-[#F3F2EE] font-semibold'
                    : 'bg-[#FFFFFF] dark:bg-[#181B1F] text-[#373D45] dark:text-[#C7CCD1] border-[#78808A] dark:border-[#626A75] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A]'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-xs font-mono px-1.5 py-0.5 rounded ${
                    isActive
                      ? 'bg-[#FFFFFF]/20 text-[#FFFFFF] dark:bg-[#111315]/15 dark:text-[#111315]'
                      : 'bg-[#ECE8DF] dark:bg-[#20242A] text-[#525A65] dark:text-[#9AA2AC]'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        {displayedProjects.length === 0 ? (
          <div className="p-8 rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 text-center space-y-4">
            <p className="text-base font-semibold text-[#141619] dark:text-[#F3F2EE]">
              No projects found under this filter.
            </p>
            <p className="text-sm text-[#525A65] dark:text-[#9AA2AC]">
              Reset the filter to view all {list.length} projects.
            </p>
            <button
              type="button"
              onClick={() => handleCategoryChange('ALL')}
              className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-md bg-[#B83B14] text-[#FFFFFF] dark:bg-[#E85D2F] dark:text-[#111315] text-sm font-semibold"
            >
              Show All Projects
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {featuredProject && (
              <PortfolioProjectCard
                project={featuredProject}
                indexLabel="#01"
                featured
                sliderIndex={getSliderIndex(featuredProject.id)}
                onPrevSlide={handlePrevSlide}
                onNextSlide={handleNextSlide}
                onOpenImageModal={openImageModal}
                onOpenDocModal={openModal}
              />
            )}

            {remainingProjects.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {remainingProjects.map((project, idx) => (
                  <PortfolioProjectCard
                    key={`${activeCategory}-${project.id}`}
                    project={project}
                    indexLabel={`#${String(idx + 2).padStart(2, '0')}`}
                    sliderIndex={getSliderIndex(project.id)}
                    onPrevSlide={handlePrevSlide}
                    onNextSlide={handleNextSlide}
                    onOpenImageModal={openImageModal}
                    onOpenDocModal={openModal}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {hasMore && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={toggleShowAll}
              className="inline-flex items-center gap-2.5 min-h-[44px] px-6 rounded-md text-sm font-semibold text-[#141619] dark:text-[#F3F2EE] bg-[#FFFFFF] dark:bg-[#181B1F] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A] border border-[#78808A] dark:border-[#626A75] transition-colors cursor-pointer"
            >
              <span>
                {showAll ? 'Show Fewer Projects' : `Show All ${filteredProjects.length} Projects`}
              </span>
              <PiCaretDown
                size={15}
                className={`transition-transform duration-200 ${
                  showAll ? 'rotate-180' : 'rotate-0'
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        )}
      </div>

      <PortfolioProjectModal project={activeProjectModal} onClose={closeModal} />

      <PortfolioImageModal
        isOpen={imageModalState.isOpen}
        onClose={closeImageModal}
        images={imageModalState.images}
        currentIndex={imageModalState.index}
        onPrev={prevImageModal}
        onNext={nextImageModal}
      />
    </section>
  );
}
