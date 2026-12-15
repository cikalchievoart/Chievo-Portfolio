"use client";

import React, { useState, useEffect } from "react";
import { projectsData } from "../data/portfolioData";
import { Project } from "../types/portfolio";
import ImageModal from "./ImageModal";

interface Category {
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

interface ProjectsProps {
  items?: Project[];
}

export default function Projects({ items }: ProjectsProps) {
  const rawList = items && items.length > 0 ? items : projectsData;
  const isGame = (p: Project) => {
    const title = (p.title || "").toLowerCase();
    const tags = (p.tags || []).map((t) => t.toLowerCase());
    return (
      title.startsWith("game") ||
      title.includes("vr") ||
      title.includes("simulator") ||
      tags.some(
        (t) =>
          t.includes("game") ||
          t.includes("virtual reality") ||
          t.includes("unity") ||
          t.includes("simulation")
      )
    );
  };

  const list = [...rawList].sort((a, b) => {
    const aGame = isGame(a);
    const bGame = isGame(b);
    if (aGame && !bGame) return -1;
    if (!aGame && bGame) return 1;
    return 0;
  });

  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [showAll, setShowAll] = useState<boolean>(false);
  const [sliderIndices, setSliderIndices] = useState<Record<string, number>>({});
  const [activeModalId, setActiveModalId] = useState<string | null>(null);
  const closeModalBtnRef = React.useRef<HTMLButtonElement | null>(null);

  const [imageModalState, setImageModalState] = useState<ImageModalState>({
    isOpen: false,
    images: [],
    index: 0,
    projectId: null,
  });

  useEffect(() => {
    if (!activeModalId) return;
    closeModalBtnRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveModalId(null);
        document.body.style.overflow = "auto";
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeModalId]);

  const categories: Category[] = [
    { id: "ALL", label: "All Projects", count: list.length },
    {
      id: "GAME",
      label: "VR & Games",
      count: list.filter(
        (p) =>
          p.tags?.includes("Game") ||
          p.tags?.includes("Virtual Reality") ||
          p.tags?.includes("Unity 3D")
      ).length,
    },
    {
      id: "IT",
      label: "IT & Software",
      count: list.filter(
        (p) =>
          p.tags?.includes("IT Software") ||
          p.tags?.includes("Infrastructure") ||
          p.tags?.includes("C#") ||
          p.tags?.includes("Website Application") ||
          p.tags?.includes("Mobile Application") ||
          p.tags?.includes("Computer & Network")
      ).length,
    },
    {
      id: "SIMULATOR",
      label: "Simulators & IoT",
      count: list.filter(
        (p) =>
          p.tags?.includes("Simulation") ||
          p.tags?.includes("Simulator") ||
          p.tags?.includes("Hardware") ||
          p.tags?.includes("Internet of Things")
      ).length,
    },
  ];

  const filteredProjects = list.filter((project) => {
    if (activeCategory === "ALL") return true;
    if (activeCategory === "GAME")
      return (
        project.tags?.includes("Game") ||
        project.tags?.includes("Virtual Reality") ||
        project.tags?.includes("Unity 3D")
      );
    if (activeCategory === "IT")
      return (
        project.tags?.includes("IT Software") ||
        project.tags?.includes("Infrastructure") ||
        project.tags?.includes("C#") ||
        project.tags?.includes("Website Application") ||
        project.tags?.includes("Mobile Application") ||
        project.tags?.includes("Computer & Network")
      );
    if (activeCategory === "SIMULATOR")
      return (
        project.tags?.includes("Simulation") ||
        project.tags?.includes("Simulator") ||
        project.tags?.includes("Hardware") ||
        project.tags?.includes("Internet of Things")
      );
    return true;
  });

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
      const projectsSection = document.getElementById("projects");
      if (projectsSection) {
        const yOffset = -84;
        const y = projectsSection.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: "smooth" });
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
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    setActiveModalId(null);
    document.body.style.overflow = "auto";
  };

  const activeProjectModal = list.find((p) => p.id === activeModalId);

  const renderMediaViewport = (project: Project) => {
    const currentIndex = getSliderIndex(project.id);
    const images = project.images && project.images.length > 0 ? project.images : ["/images/mahakarya1.png"];

    return (
      <div className="relative aspect-video rounded-md overflow-hidden bg-[#ECE8DF] dark:bg-[#20242A] border border-[#141619]/15 dark:border-[#F3F2EE]/15">
        <div
          className="flex h-full transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {images.map((imgSrc, imgIdx) => (
            <button
              key={imgIdx}
              type="button"
              onClick={() => openImageModal(project, imgIdx)}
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
              onClick={(e) => handlePrevSlide(e, project.id)}
              disabled={currentIndex === 0}
              aria-label={`Previous image for ${project.title}`}
              className="absolute left-2 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-md bg-[#141619]/85 hover:bg-[#141619] text-[#FFFFFF] flex items-center justify-center disabled:opacity-30 transition-opacity border border-white/20"
            >
              <i className="fas fa-chevron-left text-xs" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              onClick={(e) => handleNextSlide(e, project.id, images.length)}
              disabled={currentIndex === images.length - 1}
              aria-label={`Next image for ${project.title}`}
              className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-md bg-[#141619]/85 hover:bg-[#141619] text-[#FFFFFF] flex items-center justify-center disabled:opacity-30 transition-opacity border border-white/20"
            >
              <i className="fas fa-chevron-right text-xs" aria-hidden="true"></i>
            </button>
            <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-[#141619]/90 text-[#F6F4EF] text-xs font-mono pointer-events-none">
              {currentIndex + 1} / {images.length}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <section
      id="projects"
      className="py-20 sm:py-24 border-b border-[#141619]/12 dark:border-[#F3F2EE]/12"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#141619] dark:text-[#F3F2EE]">
              Selected Projects &amp; Systems
            </h2>
            <p className="text-sm sm:text-base text-[#373D45] dark:text-[#C7CCD1] mt-2 max-w-2xl">
              VR games, hardware simulators, web apps, and network setups, starting with Game and XR work.
            </p>
          </div>
          <div className="text-xs font-mono text-[#525A65] dark:text-[#9AA2AC]">
            Showing {filteredProjects.length} of {list.length} projects
          </div>
        </div>

        {/* Category Filter Tabs */}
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
                    ? "bg-[#141619] text-[#F6F4EF] border-[#141619] dark:bg-[#F3F2EE] dark:text-[#111315] dark:border-[#F3F2EE] font-semibold"
                    : "bg-[#FFFFFF] dark:bg-[#181B1F] text-[#373D45] dark:text-[#C7CCD1] border-[#78808A] dark:border-[#626A75] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A]"
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-xs font-mono px-1.5 py-0.5 rounded ${
                    isActive
                      ? "bg-[#FFFFFF]/20 text-[#FFFFFF] dark:bg-[#111315]/15 dark:text-[#111315]"
                      : "bg-[#ECE8DF] dark:bg-[#20242A] text-[#525A65] dark:text-[#9AA2AC]"
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Empty State (R-27) */}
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
              onClick={() => handleCategoryChange("ALL")}
              className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-md bg-[#B83B14] text-[#FFFFFF] dark:bg-[#E85D2F] dark:text-[#111315] text-sm font-semibold"
            >
              Show All Projects
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Lead Flagship Case Study (Horizontal Split) */}
            {featuredProject && (
              <article className="rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-5 sm:p-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-7">{renderMediaViewport(featuredProject)}</div>

                  <div className="lg:col-span-5 flex flex-col justify-between h-full">
                    <div>
                      <div className="flex items-center justify-between text-xs font-mono text-[#525A65] dark:text-[#9AA2AC] mb-2">
                        <span className="text-[#A3320F] dark:text-[#F4784E] font-semibold">
                          #01
                        </span>
                        <span>{featuredProject.tags[0] || "Engineering"}</span>
                      </div>

                      <h3 className="font-display text-2xl font-bold text-[#141619] dark:text-[#F3F2EE] mb-3">
                        {featuredProject.title}
                      </h3>

                      <p className="text-sm text-[#373D45] dark:text-[#C7CCD1] leading-relaxed mb-4">
                        {featuredProject.fullDescription}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mb-6">
                        {featuredProject.tags.map((tag, tagIdx) => (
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
                      {featuredProject.linkUrl ? (
                        <a
                          href={featuredProject.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-md bg-[#B83B14] hover:bg-[#9D300F] text-[#FFFFFF] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] dark:text-[#111315] text-sm font-semibold transition-colors"
                        >
                          <span>Open Project</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openModal(featuredProject.id)}
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-md bg-[#B83B14] hover:bg-[#9D300F] text-[#FFFFFF] dark:bg-[#E85D2F] dark:hover:bg-[#F4784E] dark:text-[#111315] text-sm font-semibold transition-colors"
                        >
                          <i className="fas fa-play text-xs" aria-hidden="true"></i>
                          <span>Watch Documentation</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            )}

            {/* Catalog 2-Column Grid */}
            {remainingProjects.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {remainingProjects.map((project, idx) => (
                  <article
                    key={`${activeCategory}-${project.id}`}
                    className="rounded-lg bg-[#FFFFFF] dark:bg-[#181B1F] border border-[#141619]/15 dark:border-[#F3F2EE]/15 p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs font-mono text-[#525A65] dark:text-[#9AA2AC] mb-3">
                        <span className="text-[#A3320F] dark:text-[#F4784E] font-semibold">
                          #{String(idx + 2).padStart(2, "0")}
                        </span>
                        <span className="truncate max-w-[180px]">
                          {project.tags[0] || "Engineering"}
                        </span>
                      </div>

                      <div className="mb-4">{renderMediaViewport(project)}</div>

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
                          <span aria-hidden="true">↗</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openModal(project.id)}
                          className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-md bg-[#ECE8DF] hover:bg-[#E2DDD2] dark:bg-[#20242A] dark:hover:bg-[#272C33] text-[#141619] dark:text-[#F3F2EE] border border-[#78808A] dark:border-[#626A75] text-sm font-semibold transition-colors"
                        >
                          <i className="fas fa-play text-xs text-[#A3320F] dark:text-[#F4784E]" aria-hidden="true"></i>
                          <span>Watch Documentation</span>
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Pagination Toggle */}
        {hasMore && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={toggleShowAll}
              className="inline-flex items-center gap-2.5 min-h-[44px] px-6 rounded-md text-sm font-semibold text-[#141619] dark:text-[#F3F2EE] bg-[#FFFFFF] dark:bg-[#181B1F] hover:bg-[#ECE8DF] dark:hover:bg-[#20242A] border border-[#78808A] dark:border-[#626A75] transition-colors cursor-pointer"
            >
              <span>
                {showAll ? "Show Fewer Projects" : `Show All ${filteredProjects.length} Projects`}
              </span>
              <i
                className={`fa-solid fa-chevron-down text-xs transition-transform duration-200 ${
                  showAll ? "rotate-180" : "rotate-0"
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        )}
      </div>

      {/* Video / Documentation Modal */}
      {activeProjectModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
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
                  {activeProjectModal.title}
                </h3>
              </div>
              <button
                ref={closeModalBtnRef}
                type="button"
                onClick={closeModal}
                className="min-w-[44px] min-h-[44px] rounded-md bg-[#ECE8DF] hover:bg-[#E2DDD2] dark:bg-[#20242A] dark:hover:bg-[#272C33] text-[#141619] dark:text-[#F3F2EE] border border-[#78808A] dark:border-[#626A75] flex items-center justify-center transition-colors shrink-0"
                aria-label="Close documentation modal"
              >
                <i className="fas fa-times text-sm" aria-hidden="true"></i>
              </button>
            </div>

            <div className="aspect-video w-full rounded-md overflow-hidden bg-black mb-4 border border-[#141619]/15 dark:border-[#F3F2EE]/15">
              {(activeProjectModal.modalType === "youtube" || !activeProjectModal.modalType) &&
                activeProjectModal.embedUrl && (
                  <iframe
                    className="w-full h-full"
                    src={activeProjectModal.embedUrl}
                    title={activeProjectModal.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                )}
              {activeProjectModal.modalType === "gdrive" && activeProjectModal.embedUrl && (
                <iframe
                  className="w-full h-full"
                  src={activeProjectModal.embedUrl}
                  title={activeProjectModal.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
              {(activeProjectModal.modalType === "customText" || !activeProjectModal.embedUrl) && (
                <div className="flex items-center justify-center h-full p-6 bg-[#ECE8DF] dark:bg-[#20242A] text-[#373D45] dark:text-[#C7CCD1] font-mono text-center text-sm">
                  {activeProjectModal.customText || "No video recording is available for this project yet."}
                </div>
              )}
            </div>

            <p className="text-sm text-[#373D45] dark:text-[#C7CCD1] leading-relaxed mb-4">
              {activeProjectModal.fullDescription}
            </p>

            <div className="flex flex-wrap gap-1.5">
              {activeProjectModal.tags.map((tag, i) => (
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
      )}

      {/* Fullscreen Image Lightbox Modal */}
      <ImageModal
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
